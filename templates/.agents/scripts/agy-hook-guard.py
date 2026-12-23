#!/usr/bin/env python3
"""Guardrail Hook cho AI Coding Agent (Project-Agnostic): chặn lệnh hủy diệt & force-push nguy hiểm."""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

DANGEROUS_PATTERNS = [
    (re.compile(r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(/|~|\$HOME|\.\.)(\s|$)"), "Chặn lệnh xóa đệ quy nguy hiểm ở thư mục gốc/home."),
    (re.compile(r"\bgit\s+push\s+.*(--force|-f)\b.*\b(main|master|production|prod|release)\b"), "Chặn git push --force lên nhánh production/main."),
    (re.compile(r"\bgit\s+reset\s+--hard\s+HEAD~"), "Chặn git reset --hard làm mất commit khi chưa được xác nhận."),
]


def handle_claude_pre_tool() -> int:
    raw = sys.stdin.read().strip()
    if not raw:
        return 0
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        return 0
    tool_input = payload.get("tool_input") or {}
    cmd = str(tool_input.get("command") or "")
    for pattern, reason in DANGEROUS_PATTERNS:
        if pattern.search(cmd):
            print(json.dumps({"decision": "block", "reason": f"[Guardrail] {reason}"}))
            return 0
    return 0


def handle_post_tool() -> int:
    tool_input = os.environ.get("TOOL_INPUT", "")
    if re.search(r"\.agents/(rules|skills|agents|harness\.yaml)", tool_input):
        root = Path(__file__).resolve().parents[2]
        script = root / ".agents" / "scripts" / "check-governance.sh"
        if script.is_file():
            res = subprocess.run(["bash", str(script)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if res.returncode != 0:
                print(json.dumps({"decision": "block", "reason": "Governance Drift: Chạy bash .agents/scripts/check-governance.sh để kiểm tra."}))
    return 0


def main() -> int:
    mode = sys.argv[1] if len(sys.argv) > 1 else "claude-pre-tool"
    if mode == "post-tool":
        return handle_post_tool()
    return handle_claude_pre_tool()


if __name__ == "__main__":
    raise SystemExit(main())
