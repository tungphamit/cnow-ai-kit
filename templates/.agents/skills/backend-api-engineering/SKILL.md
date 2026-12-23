---
name: backend-api-engineering
description: "Cẩm nang kỹ thuật thiết kế & triển khai Backend API, Microservices, Queue Consumer, Concurrency, Distributed Lock và Bảo mật (Project-Agnostic)."
---

# Backend API & Microservices Engineering (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Backend Engineering Patterns)_

Đọc `.agents/workspace/workspace-profile.md` trước để nắm đúng ngôn ngữ, framework, ORM/ODM, message broker và lệnh build/test của dự án hiện tại.

## 1. Hợp Đồng API, Phân Quyền & Định Tuyến
- **Contract First & Tương thích ngược**: Khi sửa DTO/Schema/Event dùng chung, mở rộng theo hướng tương thích ngược (dual-field fallback khi đọc, mirror trường cũ khi ghi nếu còn client legacy) trước khi cập nhật producer/consumer/client.
- **Route Ordering**: Trong HTTP Controller/Router, luôn đăng ký route tĩnh (`/export`, `/stream-export`, `/stats`, `/summary`) **trước** route động (`/:id`) để tránh `:id` nuốt mất request.
- **Validation & Parsing**: Validate đầy đủ input DTO/query; kiểm tra định dạng ID hợp lệ trước khi query DB (chặn `CastError` 500); parse boolean query string tường minh (`value === true || value === 'true'`, cấm `Boolean('false')`).
- **RBAC & Auth Guards**: Mọi endpoint nội bộ/quản trị bắt buộc có guard xác thực + kiểm tra quyền; endpoint public chỉ trả trường tối thiểu, ẩn toàn bộ cấu hình nội bộ/bí mật.
- **DI & Module Wiring**: Khai báo dependency/module tường minh, tránh lệ thuộc `@Optional()` khiến service bị `undefined` âm thầm lúc runtime.

## 2. Concurrency, Atomic Updates & Chống TOCTOU
- **Bộ đếm, Số dư & Tồn kho**:
  - Tuyệt đối không dùng read-modify-write rời rạc khi cộng/trừ số lượng bán, tồn kho hay công nợ.
  - Dùng toán tử nguyên tử ở tầng DB (conditional update, pipeline `$max: [0, { $subtract: [...] }]` chống âm, `arrayFilters` cho mảng con, hoặc transaction/optimistic lock).
  - Trong vòng lặp batch phân bổ tài nguyên (tồn kho/quota), duy trì bản đồ tồn ảo trong RAM và trừ ngay sau từng đơn trước khi flush DB; loại trừ kho cách ly/hỏng khỏi tập khả bán.
- **Khóa Trạng Thái Không Thể Đảo Ngược (TOCTOU Guard)**:
  - Kết hợp kiểm tra sớm (*Early Guard*) + điều kiện lọc nguyên tử ngay trong lệnh cập nhật DB (`findOneAndUpdate({ id, ...UNLOCKED_FILTER })` / `UPDATE ... WHERE status = ...`) để chặn 2 request đồng thời vượt qua nhau.
- **Distributed Lock & Idempotency**:
  - Bọc tác vụ nhạy cảm trong Redis lock `SET NX PX` có TTL và **luôn giải phóng trong `finally`** (gia hạn TTL theo heartbeat cho job dài).
  - Bảo vệ trạng thái trung gian: không xóa hoặc ghi đè bản ghi đang ở trạng thái `IN_PROGRESS` / `PROCESSING`.

## 3. Hàng Đợi (Queue/Broker), Tác Vụ Nền & Broadcast Cache
- **Cấm `.forEach(async ...)`**: Mọi consumer và batch loop bắt buộc dùng `for ... of` kèm `await` (hoặc chunk `Promise.allSettled`) nằm trong `try/catch` để không bỏ qua `await` và không nuốt lỗi.
- **Circuit Breaker & DLQ**: Phân biệt lỗi tạm thời (mạng/timeout $\rightarrow$ retry exponential backoff) và lỗi không thể phục hồi (sai dữ liệu/thiếu mapping $\rightarrow$ đánh dấu thất bại / đẩy DLQ, dừng retry vĩnh viễn).
- **Phát Event Sau Commit**: Luôn `await` ghi DB hoàn tất xong mới phát event/topic ra broker để consumer đọc đúng dữ liệu đã lưu; rà soát tất cả consumer lắng nghe topic trước khi tái sử dụng topic để tránh tác dụng phụ chéo domain.
- **Broadcast Cache Invalidation Đa Pod**: Khi nhiều pod cần nhận cùng một thông điệp xóa cache RAM (như xoay khóa, đổi cấu hình), bắt buộc dùng **Pub/Sub hoặc ephemeral auto-delete queue riêng theo từng pod**, cấm dùng chung 1 durable queue cố định.
- **Async Backfill Chống 504**: Không quét đồng bộ hàng chục nghìn bản ghi trong 1 HTTP `POST`; tách endpoint `POST` validate + acquire lock rồi chạy nền trả `{ status: 'running', jobId }` ngay, kèm `GET .../status`, keyset cursor `(createdAt, id)` và batch `$in` diệt N+1.
