---
trigger: model_decision
description: "Ràng buộc kiến trúc, chống N+1/full-scan, atomic counter, distributed lock, queue/webhook reliability và Zero Cross-Domain Write."
paths:
  - "**/*.{ts,js,py,go,rs,java,kt,cs,php,sql}"
  - "**/docker*"
  - "**/*.{yaml,yml}"
---

# Quy Tắc Kiến Trúc & Độ Tin Cậy (Architecture & Reliability Rules)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Architecture & Concurrency Standards)_

## 1. Ranh Giới Kiến Trúc & Minimal File Footprint
- **Không tự ý tách nhỏ God Object ngoài yêu cầu**: Sửa gọn trực tiếp trong service/module hiện hữu để tránh phình diff, vỡ Dependency Injection, vỡ unit test và xung đột merge; chỉ tái cấu trúc khi người dùng yêu cầu rõ hoặc logic lặp $\ge 2$ nơi độc lập.
- **Zero Cross-Domain Write**: Trong kiến trúc modular/microservices, một service/domain không ghi trực tiếp vào bảng/collection thuộc quyền sở hữu của domain khác; mọi đột biến chéo domain phải đi qua API, event hoặc message queue của domain chủ quản. Nếu có đọc chéo chuyển tiếp, phải giới hạn trường (projection), đọc nhẹ (read-only/lean) và fallback an toàn khi schema thay đổi.

## 2. Hiệu Năng Cơ Sở Dữ Liệu & Bộ Nhớ
- **Đọc nhẹ & tránh N+1**: Truy vấn chỉ đọc luôn dùng chế độ nhẹ (`.lean()` với Mongoose, projection/select tối thiểu, không load full entity graph); gom truy vấn theo lô (`$in`/batch lookup) thay vì query trong vòng lặp.
- **Chống Full Scan (`COLLSCAN` / Seq Scan)**: Tránh regex không neo đầu (`.*pattern.*`) trên bảng lớn; ưu tiên prefix index, full-text index hoặc search engine; phân trang sâu dùng keyset cursor `(createdAt, id)` thay vì `OFFSET` lớn.
- **Nhất quán kiểu dữ liệu**: So sánh thời gian, ID và tiền tệ đúng kiểu dữ liệu lưu trong DB (tránh trộn Unix timestamp số vs `Date` object hoặc `string` vs `ObjectId`/`UUID`).
- **Tác vụ lớn chạy nền**: Không chạy vòng lặp quét hàng chục nghìn bản ghi đồng bộ trong một HTTP request (gây 504 Timeout); tách sang job nền bất đồng bộ có trạng thái tiến độ và khóa chống chạy đúp.

## 3. Concurrency, Idempotency & Hàng Đợi (Queue / Async)
- **Cấm `.forEach(async ...)`**: Trong mọi vòng lặp xử lý bất đồng bộ (đặc biệt message consumer), bắt buộc dùng `for ... of` kèm `await` (hoặc batch concurrency có kiểm soát với `Promise.allSettled`) để không bỏ qua `await` và không nuốt lỗi ngoài `try/catch`.
- **Atomic Updates & Chống TOCTOU**:
  - Đột biến số dư, tồn kho, bộ đếm bán hàng phải dùng toán tử nguyên tử ở tầng DB (atomic conditional update / pipeline clamp `>= 0` / optimistic locking / DB transaction) thay vì read-modify-write rời rạc.
  - Khi cần khóa trạng thái không thể đảo ngược, kết hợp kiểm tra sớm + điều kiện lọc nguyên tử trong chính lệnh cập nhật DB.
- **Distributed Lock & Idempotency**:
  - Mọi thao tác thanh toán, hoàn tiền, trừ tồn, phát hành chứng từ bắt buộc có `idempotencyKey`.
  - Khi dùng khóa phân tán (Redis `SET NX PX` có TTL), luôn giải phóng khóa trong khối `finally` (và gia hạn TTL theo heartbeat cho job dài). Không xóa/ghi đè bản ghi đang ở trạng thái `IN_PROGRESS` / `PROCESSING`.
- **Message Consumer & Broadcast Invalidation**:
  - Mọi consumer `execute()` bắt buộc bọc `try/catch`, phân biệt lỗi tạm thời (transient $\rightarrow$ retry có exponential backoff) và lỗi không thể phục hồi (non-recoverable $\rightarrow$ đánh dấu thất bại / đẩy DLQ, không retry vô hạn).
  - Với sự kiện vô hiệu hóa cache RAM trên nhiều replica/pod, dùng **ephemeral auto-delete queue / Pub-Sub theo từng pod** thay vì dùng chung 1 durable queue cố định.
- **Web Caching & CDN Safety**:
  - Không tự ý gắn `Set-Cookie` trên response trang public của khách vãng lai (làm CDN `BYPASS` cache); phân tách rõ `Cache-Control: public, s-maxage=...` cho trang public và `private, no-cache, no-store` cho request có session/auth hoặc route nhạy cảm.
