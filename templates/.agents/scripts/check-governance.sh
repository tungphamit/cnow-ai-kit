#!/usr/bin/env bash
# Governance self-check (Project-Agnostic) — kiểm tra SSOT & Harness² Surface c1..c8.
# Dùng: bash .agents/scripts/check-governance.sh

set -uo pipefail

SCRIPT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ROOT="${WORKSPACE_ROOT:-$SCRIPT_ROOT}"
cd "$ROOT" || { echo "Không vào được $ROOT"; exit 2; }

FAIL=0
pass() { printf "  \033[32m✓\033[0m %s\n" "$1"; }
warn() { printf "  \033[33m⚠\033[0m %s\n" "$1"; }
err()  { printf "  \033[31m✗\033[0m %s\n" "$1"; FAIL=1; }

VENDOR_FILES=(CLAUDE.md GEMINI.md CURSOR.md)
THIN_MAX=40

echo "== 1. Vendor files là adapter mỏng =="
for f in "${VENDOR_FILES[@]}"; do
  [ -f "$f" ] || { warn "$f không tồn tại"; continue; }
  lines=$(wc -l < "$f" | tr -d ' ')
  if [ "$lines" -gt "$THIN_MAX" ]; then
    err "$f = $lines dòng (> $THIN_MAX) — có thể đang chứa nội dung rule"
  else
    pass "$f = $lines dòng"
  fi
done

echo "== 2. Không còn placeholder {{WORKSPACE_ROOT}} chưa render =="
if grep -rn '{{WORKSPACE_ROOT}}' AGENTS.md CLAUDE.md GEMINI.md CURSOR.md .agents/rules/ .agents/harness.yaml 2>/dev/null | head -n 5 | grep -q .; then
  err "Phát hiện placeholder {{WORKSPACE_ROOT}} chưa được render"
else
  pass "100% đường dẫn đã được render chuẩn theo workspace hiện tại"
fi

echo "== 3. Mọi rule có version header hoặc trigger =="
for f in .agents/rules/*.md; do
  [ -f "$f" ] || continue
  if grep -Eq "trigger: always_on|_Last updated:|Last updated:" "$f"; then
    pass "$(basename "$f")"
  else
    err "$(basename "$f") thiếu version header / trigger"
  fi
done

echo "== 4. Link trong AGENTS.md tồn tại =="
grep -Eo '\.agents/[a-zA-Z0-9_./-]+\.md' AGENTS.md 2>/dev/null | sort -u | while read -r p; do
  if [ "$p" = ".agents/workspace/workspace-profile.md" ]; then
    if [ -f "$p" ]; then pass "$p"; else warn "$p chưa tạo (chạy scan ở lần đầu)"; fi
  elif [ -f "$p" ]; then
    pass "$p"
  else
    err "AGENTS.md trỏ tới file không tồn tại: $p"
  fi
done

echo "== 5. Mọi SKILL.md có name + description YAML hợp lệ =="
for f in .agents/skills/*/SKILL.md; do
  [ -f "$f" ] || continue
  skill_name="$(dirname "$f" | sed 's#.*/##')"
  if grep -q '^name:' "$f" && grep -q '^description:' "$f"; then
    pass "$skill_name"
  else
    err "$skill_name thiếu name/description trong frontmatter"
  fi
done

echo "== 6. Mọi Agent trong .agents/agents/*.md có name + description =="
for f in .agents/agents/*.md; do
  [ -f "$f" ] || continue
  agent_name="$(basename "$f" .md)"
  if grep -q '^name:' "$f" && grep -q '^description:' "$f"; then
    pass "$agent_name"
  else
    err "$agent_name thiếu name/description trong frontmatter"
  fi
done

echo "== 7. Kiểm toán bề mặt c1..c8 & Experience Library Harness² =="
if python3 .agents/scripts/check-harness2-surface.py; then
  pass "Harness² c1..c8 surface đạt chuẩn"
else
  err "Harness² surface check thất bại"
fi

echo ""
if [ "$FAIL" -eq 0 ]; then
  printf "\033[32mGOVERNANCE OK\033[0m — không phát hiện drift trong workspace.\n"
else
  printf "\033[31mGOVERNANCE FAIL\033[0m — sửa các mục ✗ ở trên.\n"
fi
exit "$FAIL"
