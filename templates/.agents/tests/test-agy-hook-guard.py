#!/usr/bin/env python3
"""Unit test cho .agents/scripts/agy-hook-guard.py (Project-Agnostic)."""

import json
import subprocess
import sys
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "agy-hook-guard.py"


class AgyHookGuardTests(unittest.TestCase):
    def _run_pre_tool(self, command: str) -> subprocess.CompletedProcess:
        payload = json.dumps({"tool_input": {"command": command}})
        return subprocess.run(
            [sys.executable, str(SCRIPT), "claude-pre-tool"],
            input=payload,
            text=True,
            capture_output=True,
        )

    def test_blocks_force_push_to_main(self):
        res = self._run_pre_tool("git push --force origin main")
        self.assertEqual(res.returncode, 0)
        self.assertEqual(json.loads(res.stdout)["decision"], "block")

    def test_blocks_destructive_rm_root(self):
        res = self._run_pre_tool("rm -rf /")
        self.assertEqual(res.returncode, 0)
        self.assertEqual(json.loads(res.stdout)["decision"], "block")

    def test_allows_safe_commands(self):
        res = self._run_pre_tool("git status -sb")
        self.assertEqual(res.returncode, 0)


if __name__ == "__main__":
    unittest.main()
