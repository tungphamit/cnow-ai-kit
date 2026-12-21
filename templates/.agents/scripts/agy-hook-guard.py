#!/usr/bin/env python3
"""Cnow Antigravity & Harness² Native Lifecycle Hook Guard (c8 Runtime Adapter).

Đọc payload JSON từ stdin (hoặc biến môi trường TOOL_INPUT của Claude/Harness²):
- Mode 'pre-tool' (Antigravity): trả {"decision": "deny"|"allow", "reason": "..."}.
- Mode 'claude-pre-tool' (Harness² / Claude Code Bash hook): trả {"decision": "block", "reason": "..."} khi chặn, hoặc {} khi cho phép.
- Mode 'post-tool': Tự động chạy `check-governance.sh` khi sửa đổi các file quản trị `.agents/`.

Ba hàng rào bảo vệ Git (Stateful Git-Context Guardrails):
1. Chặn tuyệt đối `git push --force` / `-f` lên nhánh production (`pico`, `nk`, `main`).
2. Chặn kéo `dev`/`uat` (`git merge|pull|rebase`) khi nhánh hiện tại KHÔNG phải `dev`, `uat`, hoặc nhánh trung gian `merge/*` (chống ô nhiễm nhánh `feat/*`, `fix/*`, `epic/*`, `pico`, `nk`, `main`).
3. Chặn khởi tạo nhánh `feat/*`, `fix/*`, `epic/*` xuất phát từ `dev` hoặc `uat` (cả tường minh lẫn ngầm định khi đang đứng trên `dev`/`uat`).
"""

from __future__ import annotations

import json
import os
import re
import shlex
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

FORCE_PUSH_PROD_RE = re.compile(
    r"\bgit\b[^\n;|&]*\bpush\b[^\n;|&]*(?:(?<!-)--force(?!-with-lease)|(?<!\S)-f(?!\S))[^\n;|&]*\b(?:pico|nk|main)\b"
    r"|\bgit\b[^\n;|&]*\bpush\b[^\n;|&]*\b(?:pico|nk|main)\b[^\n;|&]*(?:(?<!-)--force(?!-with-lease)|(?<!\S)-f(?!\S))",
    re.IGNORECASE,
)

GOVERNANCE_PATH_RE = re.compile(
    r"(?:^|/)(?:\.agents/(?:rules|skills|agents|harness\.yaml)|AGENTS\.md|GEMINI\.md|CLAUDE\.md|CURSOR\.md)$"
)

SHELL_SPLIT_RE = re.compile(r"\s*(?:&&|\|\||;|\n)\s*")
ENV_REF_TOKEN_RE = re.compile(
    r"^(?:\+?(?:refs/(?:heads|remotes/origin)/|origin/)?(?:dev|uat))$",
    re.IGNORECASE,
)
CLEAN_BRANCH_PREFIXES = ("feat/", "fix/", "epic/")


def _is_allowed_env_target_branch(branch: str | None) -> bool:
    """Chỉ cho phép nhận lịch sử từ dev/uat khi đang đứng ở dev, uat hoặc nhánh trung gian merge/*."""
    if not branch:
        return False
    normalized = branch.strip()
    return normalized in ("dev", "uat") or normalized.startswith("merge/")


def _is_clean_feature_branch_name(name: str) -> bool:
    return any(name.startswith(prefix) for prefix in CLEAN_BRANCH_PREFIXES)


def _read_git_head_branch(repo_dir: Path) -> str | None:
    try:
        proc = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--abbrev-ref", "HEAD"],
            capture_output=True,
            text=True,
            timeout=2,
            check=False,
        )
        if proc.returncode == 0:
            branch = proc.stdout.strip()
            return branch if branch else None
    except (OSError, subprocess.SubprocessError):
        return None
    return None


def _safe_shlex_split(segment: str) -> list[str]:
    try:
        return shlex.split(segment)
    except ValueError:
        return segment.split()


def _extract_git_invocation(tokens: list[str], cwd: Path) -> tuple[Path, list[str]] | None:
    """Trích xuất (thư mục repo hiệu lực, danh sách đối số sau `git`) từ một mệnh đề shell."""
    # Bỏ qua biến môi trường đầu câu dạng KEY=VAL
    idx = 0
    while idx < len(tokens) and "=" in tokens[idx] and not tokens[idx].startswith("-"):
        idx += 1
    if idx >= len(tokens) or tokens[idx] != "git":
        return None

    repo_dir = cwd
    idx += 1
    git_args: list[str] = []
    while idx < len(tokens):
        tok = tokens[idx]
        if tok == "-C" and idx + 1 < len(tokens):
            candidate = Path(tokens[idx + 1]).expanduser()
            repo_dir = candidate if candidate.is_absolute() else (repo_dir / candidate)
            idx += 2
            continue
        if tok.startswith("-C") and len(tok) > 2:
            candidate = Path(tok[2:]).expanduser()
            repo_dir = candidate if candidate.is_absolute() else (repo_dir / candidate)
            idx += 1
            continue
        git_args.append(tok)
        idx += 1

    return repo_dir, git_args


def _parse_branch_creation_or_switch(
    subcmd: str, args: list[str]
) -> tuple[str | None, str | None, bool]:
    """Phân tích lệnh chuyển/tạo nhánh.

    Trả về (target_branch, explicit_base_ref, is_new_branch).
    """
    if subcmd in ("checkout", "switch"):
        for i, arg in enumerate(args):
            if arg in ("-b", "-B", "-c", "-C") and i + 1 < len(args):
                new_branch = args[i + 1]
                rest = [a for a in args[i + 2 :] if not a.startswith("-")]
                base_ref = rest[0] if rest else None
                return new_branch, base_ref, True
        positional = [a for a in args if not a.startswith("-") and a != "--"]
        if positional and "--" not in args[: args.index(positional[0])]:
            return positional[0], None, False

    if subcmd == "worktree" and args and args[0] == "add":
        wt_args = args[1:]
        for i, arg in enumerate(wt_args):
            if arg in ("-b", "-B") and i + 1 < len(wt_args):
                new_branch = wt_args[i + 1]
                remaining = [
                    wt_args[j]
                    for j in range(len(wt_args))
                    if j not in (i, i + 1) and not wt_args[j].startswith("-")
                ]
                # Trong `git worktree add <path> -b <branch> [<base>]` hoặc `add -b <branch> <path> [<base>]`,
                # đối số vị trí đầu tiên luôn là <path>, đối số thứ hai (nếu có) là <base>.
                base_ref = remaining[1] if len(remaining) >= 2 else None
                return new_branch, base_ref, True

    if subcmd == "branch":
        # Bỏ qua các cờ xoá/đổi tên/liệt kê
        if any(flag in args for flag in ("-d", "-D", "-m", "-M", "-a", "-r", "--list", "--show-current")):
            return None, None, False
        positional = [a for a in args if not a.startswith("-")]
        if positional:
            new_branch = positional[0]
            base_ref = positional[1] if len(positional) >= 2 else None
            return new_branch, base_ref, True

    return None, None, False


def _inspect_command_violations(cmd: str) -> str | None:
    """Trả về chuỗi lý do chặn nếu phát hiện vi phạm quy chuẩn nhánh sạch Cnow, ngược lại trả None."""
    if not cmd.strip():
        return None

    # Rule 1: Chặn tuyệt đối force-push lên nhánh production
    if FORCE_PUSH_PROD_RE.search(cmd):
        return "Cnow Guardrail: Cấm tuyệt đối force-push trực tiếp lên nhánh production (pico/nk/main)."

    cwd = Path.cwd()
    # Lưu nhánh dự kiến theo từng thư mục repo trong cùng một chuỗi lệnh ghép `&&` / `;`
    virtual_branches: dict[Path, str] = {}

    for segment in SHELL_SPLIT_RE.split(cmd):
        seg = segment.strip()
        if not seg:
            continue
        tokens = _safe_shlex_split(seg)
        if not tokens:
            continue

        # Cập nhật thư mục hiện tại khi gặp lệnh `cd <dir>`
        if tokens[0] == "cd" and len(tokens) >= 2:
            target = Path(tokens[1]).expanduser()
            cwd = (target if target.is_absolute() else (cwd / target)).resolve()
            continue

        git_call = _extract_git_invocation(tokens, cwd)
        if not git_call:
            continue

        repo_dir, git_args = git_call
        repo_key = repo_dir.resolve()
        if not git_args:
            continue

        subcmd = git_args[0]
        sub_args = git_args[1:]

        # Kiểm tra lệnh tạo/chuyển nhánh (Rule 3 + cập nhật virtual_branches)
        target_branch, base_ref, is_new = _parse_branch_creation_or_switch(subcmd, sub_args)
        if target_branch:
            effective_current = virtual_branches.get(repo_key) or _read_git_head_branch(repo_key)
            if is_new and _is_clean_feature_branch_name(target_branch):
                if base_ref and ENV_REF_TOKEN_RE.match(base_ref):
                    return (
                        f"Cnow Guardrail: Cấm tách nhánh chức năng '{target_branch}' từ '{base_ref}'. "
                        "Luôn tách nhánh feat/*/fix/*/epic/* từ nhánh production (origin/pico, origin/nk, origin/main); "
                        "nếu cần tạo nhánh trung gian giải quyết conflict cho dev/uat, dùng tiền tố 'merge/tungpt/<jira>-<env>'."
                    )
                if base_ref is None and effective_current in ("dev", "uat"):
                    return (
                        f"Cnow Guardrail: Repo đang đứng ở nhánh '{effective_current}', cấm tạo nhánh '{target_branch}' ngầm định từ {effective_current}. "
                        "Hãy chỉ định tường minh gốc production (vd: git checkout -b feat/tungpt/<jira> origin/pico)."
                    )
            # Ghi nhận nhánh hiệu lực cho các mệnh đề phía sau trong cùng chuỗi lệnh
            if subcmd != "branch":
                virtual_branches[repo_key] = target_branch
            continue

        # Rule 2: Kiểm tra lệnh merge / pull / rebase kéo lịch sử từ dev hoặc uat
        if subcmd in ("merge", "pull", "rebase"):
            if any(a in ("--abort", "--continue", "--quit") for a in sub_args):
                continue
            positional = [a for a in sub_args if not a.startswith("-")]
            references_env = False
            if subcmd == "pull":
                # `git pull origin dev` hoặc `git pull origin +refs/heads/dev:...`
                for arg in positional[1:] if len(positional) >= 2 else positional:
                    ref_part = arg.split(":")[0]
                    if ENV_REF_TOKEN_RE.match(ref_part):
                        references_env = True
                        break
            else:
                for arg in positional:
                    if ENV_REF_TOKEN_RE.match(arg):
                        references_env = True
                        break

            if references_env:
                effective_branch = virtual_branches.get(repo_key) or _read_git_head_branch(repo_key)
                if not _is_allowed_env_target_branch(effective_branch):
                    branch_label = effective_branch or "unknown"
                    return (
                        f"Cnow Guardrail: Cấm chạy 'git {subcmd}' kéo nhánh môi trường (dev/uat) vào nhánh hiện tại '{branch_label}' "
                        "để tránh làm ô nhiễm nhánh chức năng/production. Mọi thao tác gộp và xử lý conflict với dev/uat bắt buộc thực hiện "
                        "trên worktree của dev/uat hoặc nhánh trung gian 'merge/tungpt/<jira>-<env>' (và phải hỏi người dùng trước khi giải quyết conflict)."
                    )

    return None


def _extract_command_from_payload(payload: dict) -> str:
    # Chuẩn Antigravity Native Hook
    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}
    if args.get("CommandLine"):
        return str(args["CommandLine"])

    # Chuẩn Claude Code / Harness² PreToolUse stdin JSON
    tool_input = payload.get("tool_input") or {}
    if isinstance(tool_input, dict) and tool_input.get("command"):
        return str(tool_input["command"])

    # Fallback biến môi trường TOOL_INPUT
    raw_env = os.environ.get("TOOL_INPUT", "").strip()
    if raw_env:
        try:
            parsed = json.loads(raw_env)
            if isinstance(parsed, dict) and parsed.get("command"):
                return str(parsed["command"])
        except json.JSONDecodeError:
            return raw_env

    return ""


def handle_pre_tool(payload: dict, claude_format: bool = False) -> dict:
    cmd = _extract_command_from_payload(payload)
    violation = _inspect_command_violations(cmd)
    if violation:
        return {
            "decision": "block" if claude_format else "deny",
            "reason": violation,
        }
    return {} if claude_format else {"decision": "allow"}


def handle_post_tool(payload: dict) -> dict:
    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}
    target_path = str(args.get("Path") or "")

    if not target_path:
        tool_input = payload.get("tool_input") or {}
        if isinstance(tool_input, dict):
            target_path = str(tool_input.get("file_path") or tool_input.get("path") or "")

    # Khi chỉnh sửa các file quản trị SSOT, chạy kiểm toán ngầm để đảm bảo không drift
    if target_path and GOVERNANCE_PATH_RE.search(target_path):
        check_script = ROOT / ".agents" / "scripts" / "check-governance.sh"
        if check_script.is_file():
            subprocess.run(
                ["bash", str(check_script)],
                cwd=str(ROOT),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=15,
                check=False,
            )

    return {}


def main() -> int:
    mode = sys.argv[1] if len(sys.argv) > 1 else "pre-tool"
    raw = sys.stdin.read().strip()
    try:
        payload = json.loads(raw) if raw else {}
    except json.JSONDecodeError:
        payload = {}

    if mode == "post-tool":
        result = handle_post_tool(payload)
    elif mode == "claude-pre-tool":
        result = handle_pre_tool(payload, claude_format=True)
    else:
        result = handle_pre_tool(payload, claude_format=False)

    if result or mode != "claude-pre-tool":
        sys.stdout.write(json.dumps(result, ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
