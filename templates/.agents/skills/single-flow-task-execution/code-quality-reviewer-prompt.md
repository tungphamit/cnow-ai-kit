# Code Quality Reviewer Prompt Template

Use this template when running a code quality review step in single-flow mode.

**Purpose:** Verify implementation is well-built (clean, tested, maintainable)

**Only proceed after spec compliance review passes.**

```
task_boundary:
  Use checklist and template at .agents/skills/code-review-assistant/SKILL.md (or invoke subagent `code-reviewer` defined at .agents/agents/code-reviewer.md)

  WHAT_WAS_IMPLEMENTED: [from implementer's report]
  PLAN_OR_REQUIREMENTS: Task N from [plan-file]
  BASE_SHA: [commit before task]
  HEAD_SHA: [current commit / working tree diff]
  DESCRIPTION: [task summary]
```

**Code reviewer returns:** 5-Dimension Audit (Security, Performance, Reliability, Type Safety, Cnow Conventions), Issues (Critical/Important/Minor), and Build Verification Assessment
