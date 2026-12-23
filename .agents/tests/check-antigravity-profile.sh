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

require_absent() {
  local path="$1"
  if [ ! -e "$path" ]; then
    pass "File absent (as expected): $path"
  else
    fail "File should be absent: $path"
  fi
}

echo "========================================"
echo " Antigravity Profile Checks"
echo "========================================"
echo ""

echo "Checking required files..."

required_files=(
  "$AGENT_DIR/AGENTS.md"
  "$AGENT_DIR/INSTALL.md"
  "$AGENT_DIR/task.md"
  "$AGENT_DIR/harness.yaml"
  "$AGENT_DIR/hooks/hooks.json"
  "$AGENT_DIR/library/README.md"
  "$AGENT_DIR/scripts/check-harness2-surface.py"
  "$AGENT_DIR/agents/code-reviewer.md"
  "$AGENT_DIR/agents/cnow-architect.md"
  "$AGENT_DIR/agents/backend-microservice-engineer.md"
  "$AGENT_DIR/agents/admin-portal-engineer.md"
  "$AGENT_DIR/agents/storefront-web-engineer.md"
  "$AGENT_DIR/agents/domain-integration-specialist.md"
  "$AGENT_DIR/agents/qa-verification-debugger.md"
  "$SCRIPT_DIR/check-antigravity-profile.sh"
  "$SCRIPT_DIR/run-tests.sh"
)

for file in "${required_files[@]}"; do
  require_file "$file"
done

if [ -f "$ROOT_DIR/docs/plans/task.md" ]; then
  if rg -q '^\|' "$ROOT_DIR/docs/plans/task.md"; then
    pass "Live tracker has valid Markdown table format: $ROOT_DIR/docs/plans/task.md"
  else
    fail "Live tracker missing Markdown table rows: $ROOT_DIR/docs/plans/task.md"
  fi
else
  pass "Live tracker not initialized yet (optional at rest): $ROOT_DIR/docs/plans/task.md"
fi

required_skills=(
  "angular-admin-portal"
  "aws-s3-secure-storage"
  "brainstorm"
  "brainstorming"
  "code-review"
  "code-review-assistant"
  "codebase-design-review"
  "crm-domain-implementation"
  "dashboard-analytics-delivery"
  "debug"
  "domain-model"
  "execute-plan"
  "finish-branch"
  "git-branch-squash"
  "harness2"
  "invoice-vat-engineering"
  "learn"
  "marketplace-lazada-shopee-tiktok"
  "mongodb-indexing-optimization"
  "nestjs-microservice-delivery"
  "nextjs-web-application"
  "payment-gateway-finance"
  "cnow-multi-repo"
  "single-flow-task-execution"
  "squash-branch"
  "systematic-debugging"
  "tdd"
  "test-driven-development"
  "ui-ux-pro-max"
  "using-superpowers"
  "verify"
  "wms-logistics-engineering"
  "worktree"
  "write-plan"
  "writing-skills"
)

for skill in "${required_skills[@]}"; do
  require_file "$AGENT_DIR/skills/$skill/SKILL.md"
done

# Verify prompt template files for single-flow-task-execution
require_file "$AGENT_DIR/skills/single-flow-task-execution/implementer-prompt.md"
require_file "$AGENT_DIR/skills/single-flow-task-execution/spec-reviewer-prompt.md"
require_file "$AGENT_DIR/skills/single-flow-task-execution/code-quality-reviewer-prompt.md"

echo ""
echo "Checking frontmatter..."

for skill in "${required_skills[@]}"; do
  file="$AGENT_DIR/skills/$skill/SKILL.md"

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
done

echo ""
echo "Checking for unsupported legacy instructions..."

legacy_patterns=(
  'Skill tool'
  'Task tool with'
  'Task\("'
  'Dispatch implementer subagent'
  'Dispatch code-reviewer subagent'
  'Create TodoWrite'
  'Mark task complete in TodoWrite'
  'Use TodoWrite'
  'superpowers:'
)

for pattern in "${legacy_patterns[@]}"; do
  if rg -q "$pattern" "$AGENT_DIR/skills"; then
    fail "Legacy pattern found in skills: $pattern"
  else
    pass "Legacy pattern absent: $pattern"
  fi
done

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
