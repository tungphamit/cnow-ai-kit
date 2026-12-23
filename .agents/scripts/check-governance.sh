#!/usr/bin/env bash
# Governance self-check cho Pico — vận hành hoá .agents/rules/cnow-governance-ssot.md
# Phát hiện drift giữa canonical và vendor adapter. Exit code != 0 nếu có lỗi.
# Dùng: bash .agents/scripts/check-governance.sh   (chạy từ root workspace Pico)

set -uo pipefail

SCRIPT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ROOT="${PICO_ROOT:-${WORKSPACE_ROOT:-$SCRIPT_ROOT}}"
cd "$ROOT" || { echo "Không vào được $ROOT"; exit 2; }

FAIL=0
pass() { printf "  \033[32m✓\033[0m %s\n" "$1"; }
warn() { printf "  \033[33m⚠\033[0m %s\n" "$1"; }
err()  { printf "  \033[31m✗\033[0m %s\n" "$1"; FAIL=1; }

VENDOR_FILES=(CLAUDE.md GEMINI.md CURSOR.md)
THIN_MAX=40   # adapter mỏng: cảnh báo nếu vượt quá 40 dòng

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

echo "== 2. Vendor files không sao chép rule body / số liệu hardcode =="
FORBIDDEN='origin: true|@Restrict\(\[Perm|setIfNotExists|[0-9]+ anti-patterns'
for f in "${VENDOR_FILES[@]}"; do
  [ -f "$f" ] || continue
  hits=$(rg -n "$FORBIDDEN" "$f" 2>/dev/null)
  if [ -n "$hits" ]; then
    err "$f chứa nội dung canonical (di chuyển về .agents/rules/):"
    echo "$hits" | sed 's/^/      /'
  else
    pass "$f sạch"
  fi
done

echo "== 3. Mọi rule có version header hoặc trigger =="
for f in .agents/rules/*.md; do
  if rg -q "trigger: always_on|_Last updated:|Last updated:" "$f"; then
    pass "$(basename "$f")"
  else
    err "$(basename "$f") thiếu version header / trigger"
  fi
done

echo "== 4. Link trong AGENTS.md Mandatory Reading Order tồn tại =="
rg -o '\.agents/[a-zA-Z0-9_./-]+\.md' AGENTS.md 2>/dev/null | sort -u | while read -r p; do
  if [ -f "$p" ]; then pass "$p"; else err "AGENTS.md trỏ tới file không tồn tại: $p"; fi
done

echo "== 5. Mọi SKILL.md có name + description hợp lệ YAML =="
for f in .agents/skills/*/SKILL.md; do
  skill_name="$(dirname "$f" | sed 's#.*/##')"
  if rg -q '^name:' "$f" && rg -q '^description:' "$f"; then
    desc_line=$(rg '^description:\s*(.*)$' -r '$1' "$f" | head -n 1)
    if [[ ! "$desc_line" =~ ^\".*\"$ ]] && [[ ! "$desc_line" =~ ^\'.*\'$ ]] && [[ "$desc_line" == *": "* ]]; then
      err "$skill_name có dấu ': ' không bọc ngoặc kép trong description YAML (gây lỗi Antigravity skip skill)"
    else
      pass "$skill_name"
    fi
  else
    err "$skill_name thiếu name/description trong frontmatter"
  fi
done

echo "== 6. Mọi Agent trong .agents/agents/*.md có name + description =="
for f in .agents/agents/*.md; do
  agent_name="$(basename "$f" .md)"
  if rg -q '^name:' "$f" && rg -q '^description:' "$f"; then
    pass "$agent_name"
  else
    err "$agent_name thiếu name/description trong frontmatter"
  fi
done

echo "== 7. Không còn placeholder /Users/tungpham/cnow-ai-kit chưa render & đường dẫn cũ /pico =="
stale_paths=$(rg -l '\{\{WORKSPACE_ROOT\}\}' AGENTS.md GEMINI.md CLAUDE.md CURSOR.md .agents/rules/ .agents/skills/README.md 2>/dev/null || true)
if [ -n "$stale_paths" ]; then
  err "Phát hiện placeholder /Users/tungpham/cnow-ai-kit chưa được render tại: $stale_paths"
else
  pass "100% đường dẫn chuẩn hóa theo workspace hiện tại"
fi

echo "== 8. Kiểm toán bề mặt c1..c8 & Experience Library theo chuẩn Google Research Harness² =="
if python3 .agents/scripts/check-harness2-surface.py; then
  pass "Harness² c1..c8 surface & 6-domain Experience Library đạt chuẩn"
else
  err "Harness² surface check thất bại"
fi

echo ""
if [ "$FAIL" -eq 0 ]; then
  printf "\033[32mGOVERNANCE OK\033[0m — không phát hiện drift trong Cnow.\n"
else
  printf "\033[31mGOVERNANCE FAIL\033[0m — sửa các mục ✗ ở trên.\n"
fi
exit "$FAIL"
