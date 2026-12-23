---
name: grill-me
description: "Phiên phỏng vấn ngược bắt buộc (relentless design-tree interview) bằng popup tương tác kết hợp đọc workspace-profile và Harness² Library để chốt rõ phương án và kế hoạch triển khai đầy đủ."
---

# Grill Me — Phỏng Vấn Ngược Bắt Buộc (Interactive Popup + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Mandatory Grilling)_

Đọc và tuân thủ `.agents/skills/grilling/SKILL.md`:

1. **Tra cứu sự thật trước khi hỏi (`Zero Fact Questions`)**:
   - Kiểm tra `.agents/workspace/workspace-profile.md` (nếu chưa có, chạy `.agents/skills/workspace-onboarding/SKILL.md` xin quyền quét trước).
   - Đọc `.agents/library/<domain>/INDEX.md` và `.agents/artifacts/anti-patterns.md` để nắm sẵn các bài học đã biết.
   - Khi cần xác minh sâu trên nhiều module/repo, gọi subagent trong **fresh context window** thay vì hỏi người dùng.
2. **Phỏng vấn ngược qua Popup Tương Tác (`ask_question` / `AskUserQuestion`)**:
   - Chỉ hỏi các **quyết định còn mở** (phạm vi, hành vi lỗi biên, tương thích ngược, dữ liệu cũ, phân quyền, fallback, đánh đổi kiến trúc).
   - Luôn đưa phương án `(Recommended)` đầu tiên; lặp lại từng vòng cho đến khi **frontier rỗng**.
3. **Chốt Phương án & Kế hoạch triển khai đầy đủ (`<HARD-GATE>`)**:
   - Tóm tắt bảng quyết định đã chốt & phương án kiến trúc (*Design It Twice* nếu có nhiều phương án) để người dùng xác nhận.
   - Chuyển sang `.agents/skills/write-plan/SKILL.md` để lập kế hoạch triển khai đầy đủ và xin duyệt trước khi viết code.
