# Danh Mục Anti-Patterns Kỹ Thuật Phổ Quát (Global Engineering Anti-Patterns)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Technical Anti-Patterns Catalog)_

Danh mục các bẫy kỹ thuật phổ biến cần chủ động tránh khi thiết kế, lập trình và review mã nguồn trên mọi dự án. Các lỗi đặc thù phát sinh riêng trong từng dự án sẽ được tích lũy vào `.agents/library/<domain>/` qua `/learn`.

---

## Nhóm A — Kiến Trúc & Concurrency
1. **Ghi DB chéo domain (Cross-Domain Write)**: Service A mutate trực tiếp bảng/collection của domain B thay vì đi qua API/Event của domain chủ quản $\rightarrow$ phá vỡ bất biến, bỏ qua validation/audit log.
2. **Tự ý chẻ nhỏ God Object ngoài yêu cầu**: Tách file/class đang ổn định sang nhiều sub-service phụ không có nhu cầu tái sử dụng $\rightarrow$ phình PR, vỡ DI/unit test và gây xung đột merge.
3. **`.forEach(async ...)` trong Consumer / Batch**: Bỏ qua `await`, làm `try/catch` không bắt được exception và ACK sớm message lỗi $\rightarrow$ luôn dùng `for ... of` + `await` hoặc batch `Promise.allSettled`.
4. **Read-Modify-Write không nguyên tử trên bộ đếm / số dư / tồn kho**: Đọc giá trị $\rightarrow$ trừ trong RAM $\rightarrow$ ghi đè cả bản ghi/mảng dễ gây race condition, âm bộ đếm hoặc overselling $\rightarrow$ dùng atomic DB update / conditional filter / transaction / in-memory batch deduction kèm distributed lock.
5. **Distributed Lock không release trong `finally` hoặc thiếu TTL**: Exception giữa chừng làm kẹt khóa vĩnh viễn; hoặc không gia hạn TTL cho tác vụ dài khiến 2 worker chạy đè nhau.
6. **Xóa/ghi đè bản ghi đang `IN_PROGRESS` / `PROCESSING`**: Tạo race condition mất dấu log và xử lý đúp.
7. **Dùng chung 1 durable queue cố định cho broadcast cache invalidation đa pod**: Broker chia tải round-robin khiến chỉ 1 pod xóa cache, các pod còn lại giữ dữ liệu cũ $\rightarrow$ dùng Pub/Sub hoặc ephemeral auto-delete queue theo từng pod.
8. **Retry vô hạn lỗi không thể phục hồi (Poison Pill)**: Dữ liệu sai cấu trúc hoặc thiếu mapping bị retry liên tục làm bão hòa hàng đợi $\rightarrow$ phân loại transient vs non-recoverable + Circuit Breaker + DLQ.

## Nhóm B — Cơ Sở Dữ Liệu & Hiệu Năng
9. **N+1 Query trong vòng lặp**: Gọi `findOne`/`SELECT` cho từng phần tử thay vì gom 1 truy vấn `$in`/batch Map.
10. **Full Scan do unanchored RegExp (`.*term.*`) hoặc thiếu compound index**: Gây `COLLSCAN`/CPU 100% khi bảng tăng trưởng $\rightarrow$ dùng prefix regex `^term`, text index hoặc search engine.
11. **Load full ORM/ODM Document cho truy vấn chỉ đọc**: Tốn RAM/CPU hydrate các phương thức thừa $\rightarrow$ dùng `.lean()` / projection / `select` chỉ lấy trường cần thiết.
12. **Lệch kiểu dữ liệu truy vấn (Timestamp `Number` vs `Date`, `ObjectId`/`UUID` vs `string`)**: Trả rỗng âm thầm hoặc gây `CastError` HTTP 500.
13. **Quét đồng bộ hàng chục nghìn bản ghi trong 1 HTTP `POST`**: Gây 504 Gateway Timeout $\rightarrow$ tách async background job + keyset cursor `(createdAt, id)` + polling status.

## Nhóm C — Bảo Mật, API & Tích Hợp
14. **Thiếu Auth/RBAC Guard trên endpoint quản trị hoặc lộ thông tin nhạy cảm trong log**: Luôn kiểm tra guard, redact token/password/PII trước khi ghi log hoặc hiển thị debug.
15. **Verify chữ ký Webhook trên JSON đã parse lại thay vì `rawBody`**: Sai lệch byte/whitespace làm hỏng xác thực HMAC/RSA.
16. **Khai báo route động `/:id` trước route tĩnh (`/export`, `/stats`)**: Route `:id` nuốt mất request route tĩnh và gây lỗi `400`/`500`.
17. **Ép kiểu boolean query string ngây thơ (`Boolean('false') === true`)**: Luôn parse tường minh `'true'`/`'false'`.
18. **Chạy auto-retry cho giao dịch `REFUND` / trừ tiền không có idempotency key**: Nguy cơ hoàn tiền hoặc trừ tiền nhiều lần.

## Nhóm D — Frontend, CDN & Quy Trình
19. **Gắn `Set-Cookie` trên response SSR public cho khách vãng lai, hoặc preload ảnh popup cướp LCP / `<Dialog>` gây CLS**: Làm CDN `BYPASS` 100% HTML cache, kéo tụt Core Web Vitals; đồng thời cắt gọt hydration payload quá lớn và cấm hàm getter tạo mảng/object mới mỗi chu kỳ render gây vòng lặp vô hạn.
20. **Tự đoán mặc định khi thiếu thông tin, bỏ qua kiểm chứng thật, hoặc nhiễm commit ngoại lai khi merge/squash**: Bắt buộc phỏng vấn ngược khi còn quyết định mở, chạy build/lint/test thật trước khi báo xong, và kiểm toán nhánh sạch trước khi mở PR/MR.
