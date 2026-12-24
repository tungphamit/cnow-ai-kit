---
name: code-review
description: "Kiểm toán mã nguồn 5 chiều (Bảo mật, Hiệu năng, Độ tin cậy, Type-safety, Clean Code), điều phối fresh-context reviewer và xử lý phản biện."
---

# Code Review 360° (5-Dimension & Fresh-Context)

Kích hoạt trước khi commit/bàn giao thay đổi hoặc khi tiếp nhận nhận xét code review.

## 1. Quy Tắc Fresh-Context Review
- Với thay đổi lớn hoặc trọng yếu ($\ge 2$ repo, $\ge 5$ file, $\ge 150$ dòng diff, hoặc chạm Auth/RBAC, Thanh toán/Tài chính, Tồn kho, Đơn hàng, Queue Consumer, Core Schema/DTO): **bắt buộc** gọi subagent `code-reviewer` trong fresh context (chỉ cấp `git diff` + plan + rules).

## 2. Checklist 5 Chiều Bắt Buộc
1. **Bảo mật**: Auth/RBAC guard, validate DTO, không lộ secret/PII, HMAC timing-safe, chống injection/XSS/CSRF.
2. **Hiệu năng**: Tránh N+1, full scan (unanchored regex), projection/read-light, giới hạn pagination & payload.
3. **Độ tin cậy**: Idempotency, atomic counter, distributed lock release trong `finally`, cấm `.forEach(async ...)`, tương thích ngược DTO.
4. **Type-safety**: Không thêm `any` mới, strict null checks, đúng kiểu ID/timestamp.
5. **Clean Code & Minimal Footprint**: Chỉ sửa trong phạm vi yêu cầu, không tự ý tách nhỏ file ngoài scope, phân loại lỗi **Mechanical Check** vs **Judgement**.

## 3. Red Flags — Chống Review Hình Thức (Anti-Rationalization)
| Lý do AI hay tự viện cớ | Thực tế bắt buộc |
| :--- | :--- |
| *"Mình vừa tự viết code này nên biết chắc đúng"* | Tác giả luôn có điểm mù ngữ cảnh; thay đổi lớn **phải** qua fresh-context `code-reviewer`. |
| *"Góp ý của reviewer chắc đúng, sửa luôn không cần kiểm tra"* | Không đồng ý hình thức; phải đọc code gốc xác minh góp ý đúng ngữ cảnh trước khi sửa. |
| *"Chỉ là lỗi nhỏ, sửa xong không cần chạy lại test"* | Mọi chỉnh sửa sau review đều phải chạy lại build/lint/test xác thực. |
