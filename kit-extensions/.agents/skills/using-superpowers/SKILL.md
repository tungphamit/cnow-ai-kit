---
name: using-superpowers
description: "Dùng khi bắt đầu mọi hội thoại — thiết lập quy tắc nạp skill trước mọi hành động/câu hỏi, tuân thủ ưu tiên User Instructions (AGENTS.md/CLAUDE.md/GEMINI.md) trên Claude Code và Gemini Antigravity."
upstream_source: "obra/superpowers@v7.1.0 (522986d)"
version: "7.1.0-cnow"
---

# Using Superpowers (Cnow Edition — v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

> **SUBAGENT-STOP**: Nếu bạn đang chạy với vai trò subagent được giao một tác vụ cụ thể, bỏ qua skill này và tập trung hoàn thành tác vụ được giao.

## 1. Quy tắc Cốt lõi
- **Nạp skill liên quan TRƯỚC mọi hành động hoặc câu hỏi làm rõ**: Nếu có ít nhất 1% khả năng một skill trong `.agents/skills/` (hoặc `.claude/skills/`) áp dụng cho tác vụ hiện tại, bắt buộc đọc `SKILL.md` đó trước.
- **Thứ tự ưu tiên skill**:
  1. **Process Skills trước** (`brainstorming`, `systematic-debugging`, `tdd`, `worktree`) — định hình phương pháp.
  2. **Domain / Implementation Skills sau** (`nestjs-microservice-delivery`, `angular-admin-portal`, `nextjs-web-application`, `payment-gateway-finance`, `ba-prd-spec`, `qc-test-plan-matrix`, ...).
- **Trước khi vào Plan Mode**: Nếu chưa brainstorm, bắt buộc chạy `brainstorming` trước.

## 2. Thứ tự Ưu tiên & Thích ứng Nền tảng (v7.1.0)
- **User Instructions luôn cao nhất**: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agents/rules/cnow-*` và yêu cầu trực tiếp của người dùng luôn ưu tiên hơn mặc định của skill.
- **Tương thích song song**:
  - **Claude Code**: Đọc skill từ `.claude/skills/<name>/SKILL.md`, giữ `SKILL.md < 20,000 bytes` để không bị cắt sau compaction.
  - **Gemini Antigravity**: Đọc skill từ `.agents/skills/<name>/SKILL.md`, tuân thủ ngân sách Always-On Harness² ($\le 24,000$ chars).

## 3. Dấu hiệu Tự biện hộ (Red Flags — DỪNG NGAY)
- *"Đây chỉ là câu hỏi nhỏ / sửa nhanh 1 dòng"* → Vẫn kiểm tra skill phù hợp trước.
- *"Để tôi đọc code trước đã rồi mới xem skill"* → Skill chỉ dẫn **cách** đọc code và truy vết đúng.
- *"Tôi nhớ nội dung skill này rồi"* → Skill luôn được nâng cấp theo Experience Library; phải đọc bản hiện tại.
