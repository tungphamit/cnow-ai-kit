# CLAUDE.md — Claude Code Adapter (Cnow AI Kit v2.0.0)

<cnow_context>
  <language>Tiếng Việt (súc tích, kỹ thuật, có file:// links)</language>
  <active_roles>developer</active_roles>
  <model_preset>auto (inherit)</model_preset>
  <handoff_artifacts>Developer: IO-XXXX-handoff.md</handoff_artifacts>
</cnow_context>

<canonical_ssot>
- Core Contract: [AGENTS.md](file:///Users/tungpham/cnow-ai-kit/AGENTS.md)
- Governance SSOT: [cnow-governance-ssot.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-governance-ssot.md)
- Engineering Rules: [cnow-engineering-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-engineering-rules.md)
- Architecture & Reliability: [cnow-architecture-reliability-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-architecture-reliability-rules.md)
- Git Workflow (pico/nk/main): [cnow-git-workflow-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-git-workflow-rules.md)
- Anti-patterns: [cnow-antifacts.md](file:///Users/tungpham/cnow-ai-kit/.agents/artifacts/cnow-antifacts.md)
- Skills Catalog: [skills/README.md](file:///Users/tungpham/cnow-ai-kit/.agents/skills/README.md)
</canonical_ssot>

<execution_rules>
1. Tuân thủ Spec-Driven Development ([cnow-spec-driven-development.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-spec-driven-development.md)): Spec trước khi code (trừ Small Fix Fast-Path).
2. Nạp skill trong `.claude/skills/` trước khi thực thi; gọi subagent chuyên trách trong `.claude/agents/` theo đúng vai trò.
3. Không tự ý commit/push; chạy build/test xác thực và xuất Artifact chuẩn Jira `IO-XXXX` trong `docs/specs/IO-XXXX/`.
</execution_rules>
