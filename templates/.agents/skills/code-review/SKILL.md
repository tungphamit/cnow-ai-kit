---
name: code-review
description: "Tự động đánh giá chất lượng mã nguồn thay đổi theo 5 chiều Cnow kết hợp fresh-context review (mattpocock v1.3.2), superpowers v7.1.0 và kiểm toán bề mặt Harness²."
---

# Tự Động Đánh Giá Chất Lượng Mã Nguồn (Code Review 5 Chiều + Superpowers v7.1.0 + Harness²)

_Last updated: 2026-12-23 (v4 — Tích hợp `mattpocock/skills@v1.3.2` Fresh-Context Standards Subagent & phân loại Mechanical Check vs Judgement)_

Đọc và tuân thủ `.agents/skills/code-review-assistant/SKILL.md` trước khi đề xuất commit hoặc mở MR:

1. **Trích xuất Diff, Full Commit Context & Miền Nghiệp vụ**:
   - Lấy `git diff` / `git diff --cached` kèm **full commit messages** (không chỉ tiêu đề 1 dòng) và đối chiếu `.agents/library/<domain>/INDEX.md`.
   - Nếu giao review cho subagent (`code-reviewer`): bắt buộc khởi tạo trong **fresh context window** (không fork cuộc hội thoại đang code) và truyền trực tiếp tài liệu chuẩn của repo (`AGENTS.md`, `.agents/rules/code-review.md`, `.agents/rules/cnow-engineering-rules.md`).
   - Không lặp lại review trùng thừa sau mỗi task nếu task reviewer đã rà soát cả spec lẫn code quality; luôn giữ **final branch review** toàn cục trước khi bàn giao.
2. **Rà soát 5 Chiều Kỹ thuật Bắt buộc của Cnow**:
   - **Bảo mật**: `AdminAuthGuard` + `@Feature` + `@Restrict([Perm.*])`, HMAC Webhook, S3 Presigned URL, DTO `class-validator`, che dữ liệu nhạy cảm.
   - **Hiệu năng**: 100% `.lean()` cho truy vấn đọc, anchored regex `^` chống `COLLSCAN`, chống N+1 query.
   - **Độ tin cậy**: Consumer `try/catch` + DLQ, `autoAck: true`, cấm `.forEach(async ...)`, Redis lock giải phóng trong `finally`, Zero Cross-Domain Write.
   - **TypeScript**: Cấm kiểu `any`, optional chaining `?.`, BSON `Number` cho timestamp, route tĩnh đặt trước `:id`.
   - **Quy chuẩn**: `kebab-case`, Minimal File Footprint, **Clean Code Comment Hygiene** (mặc định không comment; chỉ comment Tiếng Việt nêu bất biến/bẫy hạ tầng dài hạn), Commit Tiếng Anh `<ID task> <type>: <description>`.
3. **Phân loại Phát hiện (`Mechanical` vs `Judgement`) & Kiểm toán Harness²**:
   - Nếu phát hiện lỗi cơ học có tính lặp lại (ví dụ quên lint, API bị cấm), đánh dấu để biến thành **kiểm tra tất định (`INV`: ESLint / `tsc` / script `c7`)** thay vì chỉ thêm chữ vào tài liệu review.
   - Nếu diff chạm `AGENTS.md`, `.agents/*`, hoặc `docs/`, bắt buộc chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh`.
4. **Xuất Báo cáo & Deferred Findings**:
   - Ghi nhận kết quả review + mọi *deferred findings* (điểm tạm gác lại kèm rủi ro tồn dư) để đưa vào báo cáo bàn giao / mô tả MR; nếu phát hiện bẫy lỗi mới, đề xuất chạy `.agents/skills/learn/SKILL.md`.
