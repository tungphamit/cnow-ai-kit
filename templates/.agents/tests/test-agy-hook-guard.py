#!/usr/bin/env python3
"""Unit tests (TDD) cho Stateful Git-Context Hook Guard (.agents/scripts/agy-hook-guard.py)."""

from __future__ import annotations

import json
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "agy-hook-guard.py"


def run_hook(command_line: str, mode: str = "pre-tool", cwd: str | None = None) -> dict:
    payload = {
        "toolCall": {
            "name": "run_command",
            "args": {"CommandLine": command_line},
        }
    }
    proc = subprocess.run(
        ["python3", str(SCRIPT), mode],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        cwd=cwd,
        check=True,
    )
    out = proc.stdout.strip()
    return json.loads(out) if out else {}


class AgyHookGuardTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name) / "mock-repo"
        self.repo.mkdir(parents=True)
        self._git("init", "-b", "pico")
        self._git("config", "user.email", "dev@cnow.vn")
        self._git("config", "user.name", "Dev")
        (self.repo / "README.md").write_text("init\n", encoding="utf-8")
        self._git("add", "README.md")
        self._git("commit", "-m", "chore: initial commit")
        self._git("branch", "dev")
        self._git("branch", "uat")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def _git(self, *args: str) -> None:
        subprocess.run(
            ["git", "-C", str(self.repo), *args],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    def test_blocks_force_push_to_production_branches(self) -> None:
        for branch in ("pico", "nk", "main"):
            res = run_hook(f"git push --force origin {branch}")
            self.assertEqual(res.get("decision"), "deny")

    def test_allows_force_with_lease_on_feature_branch(self) -> None:
        res = run_hook("git push --force-with-lease origin feat/tungpt/IO-5006")
        self.assertEqual(res.get("decision"), "allow")

    def test_blocks_merging_or_pulling_dev_uat_into_feature_branch(self) -> None:
        self._git("checkout", "-b", "feat/tungpt/IO-5006", "pico")
        forbidden_cmds = [
            f"cd {self.repo} && git merge dev",
            f"cd {self.repo} && git merge origin/uat",
            f"git -C {self.repo} pull origin dev",
            f"cd {self.repo} && git rebase origin/dev",
        ]
        for cmd in forbidden_cmds:
            with self.subTest(cmd=cmd):
                res = run_hook(cmd)
                self.assertEqual(res.get("decision"), "deny", f"Expected deny for: {cmd}")

    def test_blocks_merging_dev_uat_into_production_branch(self) -> None:
        self._git("checkout", "pico")
        res = run_hook(f"cd {self.repo} && git merge origin/dev")
        self.assertEqual(res.get("decision"), "deny")

    def test_allows_merging_feature_and_pulling_env_when_on_dev_uat_or_bridge_branch(self) -> None:
        # 1. Đứng trên nhánh dev: được phép pull origin dev và merge feat/*
        self._git("checkout", "dev")
        self.assertEqual(
            run_hook(f"cd {self.repo} && git pull origin dev").get("decision"),
            "allow",
        )
        self.assertEqual(
            run_hook(f"cd {self.repo} && git merge feat/tungpt/IO-5006").get("decision"),
            "allow",
        )

        # 2. Đứng trên nhánh trung gian merge/*: được phép merge origin/uat hoặc feat/*
        self._git("checkout", "-b", "merge/tungpt/IO-5006-uat", "uat")
        self.assertEqual(
            run_hook(f"cd {self.repo} && git merge origin/uat").get("decision"),
            "allow",
        )
        self.assertEqual(
            run_hook(f"cd {self.repo} && git merge feat/tungpt/IO-5006").get("decision"),
            "allow",
        )

    def test_allows_rebasing_or_merging_production_into_feature_branch(self) -> None:
        self._git("checkout", "-b", "feat/tungpt/IO-5006", "pico")
        self.assertEqual(
            run_hook(f"cd {self.repo} && git rebase origin/pico").get("decision"),
            "allow",
        )
        self.assertEqual(
            run_hook(f"cd {self.repo} && git merge origin/nk").get("decision"),
            "allow",
        )

    def test_blocks_creating_feature_or_fix_branch_from_dev_or_uat(self) -> None:
        forbidden_create_cmds = [
            f"cd {self.repo} && git checkout -b feat/tungpt/IO-5006 origin/dev",
            f"cd {self.repo} && git checkout -B fix/tungpt/IO-5006 uat",
            f"git -C {self.repo} switch -c feat/tungpt/IO-5006 origin/uat",
            f"cd {self.repo} && git worktree add .worktrees/IO-5006 -b feat/tungpt/IO-5006 origin/dev",
            f"cd {self.repo} && git branch epic/IO-5006 dev",
        ]
        for cmd in forbidden_create_cmds:
            with self.subTest(cmd=cmd):
                res = run_hook(cmd)
                self.assertEqual(res.get("decision"), "deny", f"Expected deny for: {cmd}")

    def test_allows_creating_feature_from_production_and_bridge_branch_from_dev_uat(self) -> None:
        allowed_create_cmds = [
            f"cd {self.repo} && git checkout -b feat/tungpt/IO-5006 origin/pico",
            f"cd {self.repo} && git checkout -B fix/tungpt/IO-5006 origin/nk",
            f"cd {self.repo} && git worktree add .worktrees/IO-5006 -b feat/tungpt/IO-5006 origin/main",
            f"cd {self.repo} && git checkout -b merge/tungpt/IO-5006-dev origin/dev",
            f"cd {self.repo} && git worktree add .worktrees/IO-5006-merge -b merge/tungpt/IO-5006-uat origin/uat",
        ]
        for cmd in allowed_create_cmds:
            with self.subTest(cmd=cmd):
                res = run_hook(cmd)
                self.assertEqual(res.get("decision"), "allow", f"Expected allow for: {cmd}")

    def test_claude_pre_tool_mode_outputs_block_decision(self) -> None:
        self._git("checkout", "-b", "feat/tungpt/IO-5006", "pico")
        res = run_hook(f"cd {self.repo} && git merge origin/dev", mode="claude-pre-tool")
        self.assertEqual(res.get("decision"), "block")

    def test_blocks_implicit_feature_branch_creation_while_standing_on_dev(self) -> None:
        self._git("checkout", "dev")
        res = run_hook(f"cd {self.repo} && git checkout -b feat/tungpt/IO-5006")
        self.assertEqual(res.get("decision"), "deny")

    def test_allows_chained_checkout_dev_then_pull_origin_dev(self) -> None:
        # Dù trên đĩa đang ở pico, mệnh đề trước chuyển sang dev nên lệnh pull origin dev sau đó hợp lệ
        self._git("checkout", "pico")
        res = run_hook(f"cd {self.repo} && git checkout dev && git pull origin dev")
        self.assertEqual(res.get("decision"), "allow")


if __name__ == "__main__":
    unittest.main()
