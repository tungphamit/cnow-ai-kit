---
name: devops-incident-runbook
description: "Sổ tay phản ứng nhanh sự cố production Cnow: HTTP 500, RabbitMQ DLQ/Poison Pill, kẹt Redis Lock, MongoDB slow query/COLLSCAN và rollback khẩn cấp."
upstream_source: "SRE Incident Response & Runbook Packs"
version: "2.0.0"
role: "devops"
---

# DevOps/SRE Production Incident Runbook (Cnow)

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Nguyên tắc Triage 5 phút (Stabilize First, Root Cause Second)
1. **Xác định phạm vi ảnh hưởng**: Brand nào (`Pico` / `Nguyễn Kim` / `Admin`), microservice nào, bắt đầu từ thời điểm deploy nào.
2. **Kiểm tra 4 điểm nóng hạ tầng Cnow**:
   - **MongoDB**: Kiểm tra `currentOp` / slow query (> 500ms) xem có `COLLSCAN` do unanchored RegExp hoặc thiếu index mới không.
   - **RabbitMQ**: Kiểm tra queue backlog tăng vọt hoặc message rơi vào DLQ (Poison Pill / non-recoverable error gây vòng lặp retry).
   - **Redis**: Kiểm tra memory usage, connection pool hoặc key lock bị kẹt thiếu TTL (`lock:*`).
   - **Application ErrorLog**: Tra cứu collection `errorLog` (tự ghi bởi `RequestLoggerMiddleware` cho mọi HTTP 500) theo `traceId` / endpoint.
3. **Quyết định Rollback**: Nếu lỗi nghiêm trọng trên luồng thanh toán/đặt hàng/tồn kho không thể hotfix trong 10 phút → thực hiện rollback về image/tag ổn định trước đó.
4. **Post-Mortem & Harness² Reflection**: Sau khi khắc phục, ghi nhận bài học (`cue / lesson / evidence`) vào `.agents/library/` và mở PR đóng góp lên `cnow-ai-kit`.
