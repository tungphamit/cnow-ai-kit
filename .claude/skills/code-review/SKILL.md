---
name: code-review
description: "Tự động đánh giá chất lượng mã nguồn thay đổi theo 5 chiều Cnow kết hợp kiểm toán bề mặt c1..c8 và Experience Library của Harness² trước khi commit."
---

# Tự Động Đánh Giá Chất Lượng Mã Nguồn (Code Review 5 Chiều + Harness²)

_Last updated: 2026-11-14 (v3 — Chuẩn Hóa Cổng Clean Code Comment Hygiene Chống Comment Rác & Nhãn Tạm Thời)_

Invoke the `.agents/skills/code-review-assistant/SKILL.md` skill and follow it exactly as presented to you:

1. **Trích xuất Diff & Xác định Miền Nghiệp vụ**: Chạy `git diff` / `git diff --cached` và đối chiếu với `.agents/library/<domain>/INDEX.md` của domain liên quan.
2. **Rà soát 5 Chiều Kỹ thuật Bắt buộc của Cnow**:
   - **Bảo mật**: `AdminAuthGuard` + `@Feature` + `@Restrict([Perm.*])`, HMAC Webhook, S3 Presigned URL, DTO `class-validator`.
   - **Hiệu năng**: 100% `.lean()` cho truy vấn đọc, anchored regex `^` chống `COLLSCAN`, chống N+1 query.
   - **Độ tin cậy**: Consumer `try/catch` + DLQ, `autoAck: true`, Redis lock giải phóng trong `finally`, Zero Cross-Domain Write.
   - **TypeScript**: Cấm kiểu `any`, dùng optional chaining `?.`, BSON `Number` cho timestamp.
   - **Quy chuẩn**: `kebab-case`, Minimal File Footprint (hạn chế đẻ file thừa, không tự ý tách file), **Clean Code Comment Hygiene** (mặc định không comment nếu code tự mô tả; chỉ comment Tiếng Việt giải thích bất biến/bẫy hạ tầng có giá trị dài hạn, xóa sạch comment diễn giải code, lặp JSDoc, nhãn `Q2`/`G1`/Jira rời và comment phân đoạn UI/test), Commit Tiếng Anh.
3. **Kiểm toán Bề mặt Harness² (`c1..c8` Surface Audit)**:
   - Nếu diff có chạm vào `AGENTS.md`, `.agents/*`, hoặc `docs/`, bắt buộc chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh` (đảm bảo `always_on_chars <= 24,000`).
4. **Xuất Báo cáo & Phản tư**: Ghi nhận kết quả review vào `walkthrough.md` hoặc câu trả lời bàn giao; nếu phát hiện bẫy lỗi mới, đề xuất lưu vào `.agents/library/<domain>/`.
