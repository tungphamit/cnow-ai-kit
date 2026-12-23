---
name: test-driven-development
description: "Master Skill Kiểm Thử Mã Nguồn: kỷ luật TDD Red-Green-Refactor kết hợp Ma trận Lỗi Biên & Tranh Chấp (Unhappy Path, Concurrency, Auth/RBAC, Webhook HMAC, Poison Pill)."
---

# Master Skill Kiểm Thử & Giả Lập Lỗi Biên (TDD + Unhappy Path Matrix)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic TDD & Edge-Case Simulation)_

## 1. Luật Sắt Của TDD (The Iron Law)
- Không viết mã sản phẩm trước khi có ít nhất một bài kiểm thử thất bại (**RED**) chứng minh hành vi cần xây dựng hoặc lỗi cần sửa.
- Chạy test để **thực sự thấy nó đỏ đúng lý do**, viết lượng code tối thiểu để chuyển **GREEN**, sau đó mới dọn dẹp theo chuẩn DRY.

## 2. Ma Trận Unhappy Path & Edge Cases Phổ Quát
Khi chạm critical paths, luôn bổ sung các kịch bản lỗi biên tương ứng:
- **Concurrency & Idempotency**: 2 request đồng thời cùng gọi tạo thanh toán / trừ tồn / chuyển trạng thái; gửi trùng webhook/IPN 2 lần; exception giữa chừng phải giải phóng distributed lock trong `finally`.
- **Boundary & Validation**: ID sai định dạng (không được gây `CastError` 500), số tiền/số lượng `<= 0` hoặc `NaN`, chuỗi rỗng / `null` / ký tự đặc biệt regex, query boolean `'false'`.
- **Auth & Security**: Thiếu token (`401`), thiếu quyền RBAC (`403`), truy cập tài nguyên khác tenant/pháp nhân (`403`/`404`), sai chữ ký HMAC webhook (`401`/`400`).
- **Async Consumer / Poison Pill**: Message thiếu trường bắt buộc $\rightarrow$ không retry vô hạn, chuyển DLQ/FAILED an toàn; lỗi mạng tạm thời $\rightarrow$ retry có backoff.
