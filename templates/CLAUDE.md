# CLAUDE.md — Claude Code Thin Adapter

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Global Adapter)_

- **Ngôn ngữ phản hồi**: Tiếng Việt (ngắn gọn, súc tích, tập trung kỹ thuật).
- **Giao diện hỏi đáp**: Ưu tiên gọi tool `AskUserQuestion` (kèm lựa chọn `(Recommended)` đầu tiên) khi phỏng vấn ngược hoặc xin quyền quét workspace lần đầu.
- **Kỷ luật cốt lõi**: Không tự suy diễn khi thiếu thông tin; kiểm tra `.agents/workspace/workspace-profile.md` trước khi thao tác; không tự ý `git commit`/`push`; chạy build/test thật trước khi báo hoàn thành.

## Nguồn Sự Thật Duy Nhất (Canonical SSOT)
- Hợp đồng vận hành tổng thể: [AGENTS.md](file://{{WORKSPACE_ROOT}}/AGENTS.md)
- Hồ sơ dự án (quét tự động): [.agents/workspace/workspace-profile.md](file://{{WORKSPACE_ROOT}}/.agents/workspace/workspace-profile.md)
- Quy tắc kỹ thuật & Kiến trúc: [.agents/rules/engineering-rules.md](file://{{WORKSPACE_ROOT}}/.agents/rules/engineering-rules.md), [.agents/rules/architecture-reliability.md](file://{{WORKSPACE_ROOT}}/.agents/rules/architecture-reliability.md)
- Quy trình Git & Review: [.agents/rules/git-workflow.md](file://{{WORKSPACE_ROOT}}/.agents/rules/git-workflow.md), [.agents/rules/code-review.md](file://{{WORKSPACE_ROOT}}/.agents/rules/code-review.md)
- Anti-patterns & Skills: [.agents/artifacts/anti-patterns.md](file://{{WORKSPACE_ROOT}}/.agents/artifacts/anti-patterns.md), [.agents/skills/README.md](file://{{WORKSPACE_ROOT}}/.agents/skills/README.md)
