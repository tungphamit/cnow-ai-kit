---
name: qc-api-contract-audit
description: "Kiểm toán hợp đồng API, DTO validation, phân quyền RBAC, kiểu thời gian BSON Number và chữ ký Webhook HMAC trên microservices Cnow."
upstream_source: "anthropics/skills + Cnow Backend Contract Standards"
version: "2.0.0"
role: "qc"
---

# QC API Contract & Security Audit (Cnow)

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Danh mục kiểm tra hợp đồng API
1. **HTTP Status & Error Shape**: Thiếu field bắt buộc phải trả `400 Bad Request` kèm thông báo rõ ràng; thiếu token trả `401`; thiếu quyền `@Restrict` trả `403`; không tồn tại trả `404` (không để lọt `500 Internal Server Error`).
2. **BSON Timestamp Consistency**: Kiểm tra filter `createdAtFrom` / `createdAtTo` nhận Unix timestamp ms (`Number`) và trả kết quả khớp chính xác biên thời gian.
3. **Pagination vs Global Statistic**: Kiểm tra API danh sách phân trang (`page`/`limit`) tách biệt với API thống kê tổng cục (`/statistic`), đổi trang không làm sai tổng KPI.
4. **Webhook & Idempotency**: Gửi lại cùng 1 webhook payload 2 lần (kiểm tra idempotency không tạo trùng giao dịch/đơn) và gửi sai chữ ký HMAC (phải từ chối ngay `401`/`403`).
5. **Backward Compatibility**: Kiểm tra response với dữ liệu cũ thiếu field mới không bị `null` crash hoặc sai kiểu dữ liệu.
