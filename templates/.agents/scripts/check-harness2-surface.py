#!/usr/bin/env python3
"""Kiểm toán bề mặt c1..c8 & Experience Library theo chuẩn Google Research Harness² cho Cnow.

Chạy độc lập hoặc được gọi tự động từ `.agents/scripts/check-governance.sh`.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AGENTS_DIR = ROOT / ".agents"
HARNESS_YAML = AGENTS_DIR / "harness.yaml"
HOOKS_JSON = AGENTS_DIR / "hooks" / "hooks.json"
LIBRARY_DIR = AGENTS_DIR / "library"

VALID_HOOK_EVENTS = frozenset(
    {
        "PreToolUse",
        "PostToolUse",
        "PermissionRequest",
        "PreCompact",
        "PostCompact",
        "SessionStart",
        "SubagentStart",
        "SubagentStop",
        "UserPromptSubmit",
        "Stop",
    }
)

EXPECTED_DOMAINS = (
    "finance-payment",
    "marketplace",
    "inventory-wms",
    "cart-checkout",
    "admin-portal",
    "git-governance",
)

EXPECTED_C1_C8_PATHS = {
    "c1 (system_prompt)": ROOT / "AGENTS.md",
    "c2 (context_policy)": AGENTS_DIR / "rules" / "cnow-governance-ssot.md",
    "c3 (long_term_memory)": AGENTS_DIR / "rules",
    "c4 (tool_guidance)": AGENTS_DIR / "AGENTS.md",
    "c5 (sub_agents_dir)": AGENTS_DIR / "agents",
    "c6a (guardrails)": AGENTS_DIR / "rules" / "code-review.md",
    "c6b (skills_dir)": AGENTS_DIR / "skills",
    "c7 (scripts_dir)": AGENTS_DIR / "scripts",
    "c8 (hooks_file)": HOOKS_JSON,
}

ALWAYS_ON_MAX_CHARS = 24_000


def _pass(msg: str) -> None:
    print(f"  \033[32m✓\033[0m {msg}")


def _err(msg: str, errors: list[str]) -> None:
    print(f"  \033[31m✗\033[0m {msg}")
    errors.append(msg)


def check_c1_c8_surface(errors: list[str]) -> None:
    print("== [Harness² c1..c8] 1. Kiểm tra Manifest .agents/harness.yaml & 8 thành phần cốt lõi ==")
    if not HARNESS_YAML.is_file():
        _err("Thiếu file manifest .agents/harness.yaml", errors)
        return
    _pass("Tồn tại manifest .agents/harness.yaml")

    for label, path in EXPECTED_C1_C8_PATHS.items():
        if path.exists():
            _pass(f"{label}: {path.relative_to(ROOT)}")
        else:
            _err(f"Thiếu thành phần {label}: {path.relative_to(ROOT)}", errors)


def check_hooks_schema(errors: list[str]) -> None:
    print("== [Harness² c8] 2. Kiểm tra schema Tool-Loop Hooks (.agents/hooks/hooks.json) ==")
    if not HOOKS_JSON.is_file():
        _err("Thiếu file .agents/hooks/hooks.json", errors)
        return
    try:
        doc = json.loads(HOOKS_JSON.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        _err(f".agents/hooks/hooks.json lỗi cú pháp JSON: {exc}", errors)
        return

    hooks = doc.get("hooks") if isinstance(doc, dict) else None
    if not isinstance(hooks, dict) or not hooks:
        _err('.agents/hooks/hooks.json phải có cấu trúc {"hooks": {"<Event>": [...]}}', errors)
        return

    for event, entries in hooks.items():
        if event not in VALID_HOOK_EVENTS:
            _err(f"Hook event không hợp lệ: {event!r}", errors)
            continue
        if not isinstance(entries, list) or not entries:
            _err(f"hooks.{event} phải là một danh sách không rỗng", errors)
            continue
        for idx, entry in enumerate(entries):
            inner = entry.get("hooks") if isinstance(entry, dict) else None
            if not isinstance(inner, list) or not inner:
                _err(f"hooks.{event}[{idx}] thiếu danh sách 'hooks'", errors)
                continue
            for h_idx, h in enumerate(inner):
                if (
                    not isinstance(h, dict)
                    or h.get("type") != "command"
                    or not str(h.get("command", "")).strip()
                ):
                    _err(
                        f"hooks.{event}[{idx}].hooks[{h_idx}] phải có type='command' và command không rỗng",
                        errors,
                    )
    if not errors:
        _pass(f"Schema .agents/hooks/hooks.json hợp lệ ({len(hooks)} lifecycle events)")


def check_script_references(errors: list[str]) -> None:
    print("== [Harness² c7] 3. Kiểm tra toàn vẹn tham chiếu Script trong AGENTS.md, Rules & Skills ==")
    pattern = re.compile(r"(?:\.agents/(?:scripts|tests)/[A-Za-z0-9_.\-]+\.(?:sh|py))")
    scan_files = [
        ROOT / "AGENTS.md",
        *sorted((AGENTS_DIR / "rules").glob("*.md")),
        *sorted((AGENTS_DIR / "skills").glob("*/SKILL.md")),
    ]
    referenced: set[str] = set()
    for f in scan_files:
        if not f.is_file():
            continue
        text = f.read_text(encoding="utf-8", errors="replace")
        for match in pattern.findall(text):
            referenced.add(match)

    for rel in sorted(referenced):
        target = ROOT / rel
        if target.is_file():
            _pass(f"Script tham chiếu tồn tại: {rel}")
        else:
            _err(f"Script được tham chiếu nhưng không tồn tại trên đĩa: {rel}", errors)


def check_skill_triggers(errors: list[str]) -> None:
    print("== [Harness² c6] 4. Kiểm tra đăng ký & Trigger của toàn bộ Skills trong .agents/skills/ ==")
    catalog_text = (AGENTS_DIR / "skills" / "README.md").read_text(encoding="utf-8", errors="replace")
    agents_text = (ROOT / "AGENTS.md").read_text(encoding="utf-8", errors="replace")
    combined = catalog_text + "\n" + agents_text

    skill_dirs = sorted(
        p.parent.name for p in (AGENTS_DIR / "skills").glob("*/SKILL.md") if p.is_file()
    )
    untriggered = [name for name in skill_dirs if name not in combined]
    if untriggered:
        _err(f"Phát hiện skill chưa được khai báo trigger trong README.md/AGENTS.md: {untriggered}", errors)
    else:
        _pass(f"100% ({len(skill_dirs)}/{len(skill_dirs)}) Skills có mặt trong bảng điều phối")


def check_experience_library(errors: list[str]) -> None:
    print("== [Harness² Library R] 5. Kiểm tra Thư viện Kinh nghiệm Đệ quy (.agents/library/) ==")
    if not LIBRARY_DIR.is_dir():
        _err("Thiếu thư mục .agents/library/", errors)
        return

    for domain in EXPECTED_DOMAINS:
        d_dir = LIBRARY_DIR / domain
        index_md = d_dir / "INDEX.md"
        if not index_md.is_file():
            _err(f"Domain '{domain}' thiếu file INDEX.md", errors)
            continue
        exp_files = list((d_dir / "harnesses").glob("*/EXPERIENCE.md"))
        if not exp_files:
            _err(f"Domain '{domain}' chưa có bản ghi EXPERIENCE.md nào", errors)
            continue
        index_text = index_md.read_text(encoding="utf-8", errors="replace")
        for exp in exp_files:
            content = exp.read_text(encoding="utf-8", errors="replace")
            missing_fields = [
                field
                for field in ("- **cue**:", "- **lesson**:", "- **evidence**:")
                if field not in content
            ]
            harness_subdir = exp.parent / "harness"
            entry_token = f"harnesses/{exp.parent.name}/"
            if missing_fields:
                _err(f"{exp.relative_to(ROOT)} thiếu trường bắt buộc: {missing_fields}", errors)
            elif not harness_subdir.is_dir():
                _err(f"{exp.relative_to(ROOT)} thiếu thư mục snapshot harness/", errors)
            elif entry_token not in index_text:
                _err(f"Domain '{domain}' có bài học mồ côi chưa đăng ký trong INDEX.md: {entry_token}", errors)
            else:
                _pass(f"Domain '{domain}' ({exp.parent.name}): INDEX.md + EXPERIENCE.md + harness/ hợp lệ")


def check_always_on_budget(errors: list[str]) -> None:
    print("== [Harness² Context Budget] 6. Kiểm tra Ngân sách Ngữ cảnh Always-On ==")
    always_on_files = [ROOT / "AGENTS.md", AGENTS_DIR / "AGENTS.md"]
    total_chars = sum(
        f.read_text(encoding="utf-8", errors="replace").__len__()
        for f in always_on_files
        if f.is_file()
    )
    if total_chars > ALWAYS_ON_MAX_CHARS:
        _err(
            f"Dung lượng Always-On ({total_chars} chars) vượt ngưỡng {ALWAYS_ON_MAX_CHARS} chars",
            errors,
        )
    else:
        _pass(
            f"Dung lượng Always-On đạt chuẩn: {total_chars}/{ALWAYS_ON_MAX_CHARS} chars "
            f"({round(total_chars * 100 / ALWAYS_ON_MAX_CHARS, 1)}%)"
        )


def main() -> int:
    errors: list[str] = []
    check_c1_c8_surface(errors)
    check_hooks_schema(errors)
    check_script_references(errors)
    check_skill_triggers(errors)
    check_experience_library(errors)
    check_always_on_budget(errors)

    if errors:
        print(f"\n\033[31mHARNESS² SURFACE CHECK FAILED ({len(errors)} lỗi)\033[0m")
        return 1
    print("\n\033[32mHARNESS² SURFACE CHECK OK\033[0m — Cấu trúc c1..c8 & Experience Library đạt chuẩn.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
