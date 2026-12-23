---
name: qc-api-contract-audit
role: qc
description: "Kiểm toán hợp đồng API, DTO Validation, HTTP Status Code, Phân quyền RBAC, Webhook HMAC và tính tương thích ngược (Project-Agnostic)."
---

# QC API Contract & Security Audit (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic API Contract Audit)_

- Đối chiếu request/response thực tế với spec & DTO: kiểm tra kiểu dữ liệu, trường bắt buộc/tùy chọn, tương thích ngược với client cũ.
- Kiểm thử bảo mật: endpoint quản trị trả `401`/`403` khi thiếu token/quyền; ID sai định dạng trả `400`/`404` (không `500`); query boolean `'false'` không bị hiểu thành `true`; webhook sai chữ ký HMAC bị từ chối.
- Kiểm tra tính bất biến dữ liệu khi gọi lặp (idempotency) và xác nhận response/log không lộ secret hoặc PII không cần thiết.
