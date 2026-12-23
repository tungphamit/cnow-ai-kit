#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AGENT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ROOT_DIR="$(cd "$AGENT_DIR/.." && pwd)"

PASS_COUNT=0
FAIL_COUNT=0

pass() {
  echo "  [PASS] $1"
  PASS_COUNT=$((PASS_COUNT + 1))
}

fail() {
  echo "  [FAIL] $1"
  FAIL_COUNT=$((FAIL_COUNT + 1))
}

require_file() {
  local path="$1"
  if [ -f "$path" ]; then
    pass "File exists: $path"
  else
    fail "Missing file: $path"
  fi
}

echo "========================================"
echo " Global Antigravity Profile Checks (v3.0)"
echo "========================================"
echo ""

echo "Checking required core files..."

required_files=(
  "$AGENT_DIR/AGENTS.md"
  "$AGENT_DIR/harness.yaml"
  "$AGENT_DIR/hooks/hooks.json"
  "$AGENT_DIR/library/README.md"
  "$AGENT_DIR/scripts/check-harness2-surface.py"
  "$AGENT_DIR/scripts/check-governance.sh"
  "$AGENT_DIR/scripts/agy-hook-guard.py"
  "$AGENT_DIR/agents/systems-architect.md"
  "$AGENT_DIR/agents/backend-engineer.md"
  "$AGENT_DIR/agents/frontend-engineer.md"
  "$AGENT_DIR/agents/integration-specialist.md"
  "$AGENT_DIR/agents/qa-debugger.md"
  "$AGENT_DIR/agents/code-reviewer.md"
  "$AGENT_DIR/agents/ba-business-analyst.md"
  "$AGENT_DIR/agents/uiux-design-specialist.md"
  "$AGENT_DIR/agents/devops-sre-engineer.md"
  "$SCRIPT_DIR/check-antigravity-profile.sh"
  "$SCRIPT_DIR/run-tests.sh"
)

for file in "${required_files[@]}"; do
  require_file "$file"
done

echo ""
echo "Checking installed skills frontmatter..."

SKILL_COUNT=0
for skill_dir in "$AGENT_DIR/skills"/*/; do
  [ -d "$skill_dir" ] || continue
  skill="$(basename "$skill_dir")"
  file="$skill_dir/SKILL.md"
  SKILL_COUNT=$((SKILL_COUNT + 1))

  require_file "$file"

  if [ -f "$file" ]; then
    if rg -q '^---$' "$file"; then
      pass "$skill has frontmatter delimiters"
    else
      fail "$skill missing frontmatter delimiters"
    fi

    if rg -q '^name:\s*[^[:space:]].*$' "$file"; then
      pass "$skill has name field"
    else
      fail "$skill missing name field"
    fi

    if rg -q '^description:\s*[^[:space:]].*$' "$file"; then
      pass "$skill has description field"
    else
      fail "$skill missing description field"
    fi
  fi
done

if [ "$SKILL_COUNT" -gt 0 ]; then
  pass "Detected $SKILL_COUNT installed skills"
else
  fail "No skills installed in $AGENT_DIR/skills"
fi

echo ""
echo "Checking AGENTS mapping contract..."

mapping_checks=(
  'Task.*task_boundary'
  'browser_subagent'
  'Skill.*view_file'
  'TodoWrite.*docs/plans/task\.md'
  'run_command'
  'grep_search'
  'find_by_name'
  'mcp_\*'
)

for pattern in "${mapping_checks[@]}"; do
  if rg -q "$pattern" "$AGENT_DIR/AGENTS.md"; then
    pass "AGENTS includes mapping: $pattern"
  else
    fail "AGENTS missing mapping: $pattern"
  fi
done

echo ""
echo "========================================"
echo " Summary"
echo "========================================"
echo "  Passed: $PASS_COUNT"
echo "  Failed: $FAIL_COUNT"
echo ""

if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "STATUS: FAILED"
  exit 1
fi

echo "STATUS: PASSED"
