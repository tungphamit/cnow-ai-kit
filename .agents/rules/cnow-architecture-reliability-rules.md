---
trigger: always_on
---

# Quy tắc Kiến trúc Dịch vụ & Độ tin cậy Cnow (Cnow Architecture & Reliability Rules)

_Last updated: 2026-11-14 (v5 — Bãi Bỏ Xử Lý God Object & Chuẩn Hóa Nguyên Tắc Minimal File Footprint)_

## 10A. Ràng buộc Kiến trúc Dịch vụ (Service Architecture Constraints)

- **Nguyên tắc Tối Thiểu Phạm Vi File Thay Đổi (Minimal File Footprint & No Unsolicited God-Object Splitting)**:
  - Đã bãi bỏ giới hạn cứng `Service <= 800 dòng` và `constructor <= 10 dependencies`. **CẤM tự ý tách nhỏ các class/service/component hiện hữu** sang hàng loạt sub-services/helpers chỉ để giảm độ dài file (dễ làm phình PR, gãy NestJS DI providers, vỡ positional args trong unit test và gây xung đột diện rộng khi đồng bộ nhánh `pico`/`nk` ↔ `dev`/`uat`).
  - Luôn sửa gọn trực tiếp (surgical edit) ngay trong file/service hiện hữu của module; chỉ trích xuất pure helper dùng chung khi logic thực sự tái sử dụng từ `>= 2` nơi độc lập hoặc khi người dùng yêu cầu tái cấu trúc tường minh.
- **Chuẩn hóa Ranh giới DB Chéo Dịch vụ (Cross-Service Database Policy)**:
  - 🛑 **CẤM TUYỆT ĐỐI GHI CHÉO DOMAIN (Zero Cross-Domain Write)**: Một service `ecom-*` TUYỆT ĐỐI KHÔNG ĐƯỢC gọi bất kỳ phương thức sửa đổi dữ liệu nào (`save`, `create`, `updateOne`, `updateMany`, `deleteOne`, `findByIdAndUpdate`, `$set`, `$inc`) trên Repository/Model của domain khác. Mọi nhu cầu thay đổi dữ liệu BẮT BUỘC phải gửi Message/Event qua RabbitMQ hoặc gọi REST API của service sở hữu domain để service đó tự thẩm định và thực thi.
  - 🛡️ **CHO PHÉP ĐỌC CHÉO CHUYỂN TIẾP CÓ KIỂM SOÁT (Controlled Cross-Domain Read)**: Trong giai đoạn chuyển tiếp, cho phép một service đọc dữ liệu từ Repository của domain khác (ví dụ: `ecom-finance` đọc thông tin đơn hàng từ `OrderRepository`), nhưng BẮT BUỘC tuân thủ **4 Hàng Rào An Toàn**:
    1. *Bắt buộc `.lean()` 100%*: Cấm load full Mongoose Document để tránh phình bộ nhớ RAM.
    2. *Bắt buộc `select` giới hạn trường*: Chỉ lấy đúng các trường dữ liệu tối thiểu phục vụ tính toán/hiển thị, cấm query lấy toàn bộ document lớn.
    3. *Bắt buộc đọc Fallback đa phiên bản*: Đọc dự phòng theo chuẩn (`(item as any).erpSku || (item as any).sku`) để chống vỡ khi domain chủ quản thay đổi schema.
    4. *Gắn cờ kiểm soát `@transitional-read-only`*: Mọi hàm đọc chéo phải có comment rõ ràng để ngăn chặn việc gọi lệnh mutate sau này và lập kế hoạch decouple sang Message Payload Enrichment hoặc API REST.
- **Chống trùng lặp injection (Duplicate injection guard)**: Không bao giờ inject cùng một repository hai lần với các tên alias khác nhau.
- **Hạn mức kiểu `any` (any type budget)**: Mỗi repo không được vượt quá 10 lần sử dụng `any`. Code mới không được giới thiệu kiểu `any` — hãy sử dụng interface/DTO phù hợp.

## 10B. Ràng buộc Độ tin cậy & Cơ sở dữ liệu (Reliability & Database Constraints)

- **Mongoose 7 `.lean()` bắt buộc**: Bắt buộc sử dụng `.lean()` cho 100% các truy vấn chỉ đọc (`find`, `findOne`, `findById`), bao gồm cả các phương thức phân trang trong `base.repository.ts`.
- **Cơ chế bảo vệ tính nhất quán ở cấp ứng dụng (Khi dùng Standalone Node)**:
  - Đối với các đột biến dữ liệu trên nhiều document (đơn hàng, tồn kho, công nợ, hóa đơn, thanh toán) trên hạ tầng Standalone Node:
    - Phải thực hiện ghi/cập nhật trên document chính (primary document) trước, sau đó mới ghi các document phụ liên quan.
    - Bao bọc toàn bộ khối thực thi trong `try/catch`. Nếu bất kỳ thao tác ghi phụ nào thất bại, log lỗi chi tiết kèm ID document để đối soát hoặc kích hoạt logic bù trừ tự động (compensation logic).
- **`Promise.allSettled`**: Sử dụng `Promise.allSettled` cho các hoạt động song song mà ở đó các lỗi riêng lẻ không được làm hủy bỏ toàn bộ batch. Chỉ giữ lại `Promise.all` khi TẤT CẢ các tác vụ bắt buộc phải thành công.
- **Bảo vệ Trạng thái Trung gian (INPROGRESS State Guard)**: Tuyệt đối KHÔNG `deleteOne` hoặc ghi đè đối với các bản ghi đang ở trạng thái trung gian (`INPROGRESS` / `PROCESSING` / `SENDING`) để tránh race condition làm mất dấu log (Tránh Anti-pattern #34).
- **Xử lý lỗi Consumer & Quy chuẩn ACK (RabbitMQ Reliability)**:
  - Mọi phương thức `execute()` của consumer BẮT BUỘC phải được bao bọc trong `try/catch`. Khi xảy ra lỗi: log lỗi, gửi tới DLQ hoặc retry queue, không bao giờ nuốt lỗi một cách im lặng.
  - **Mặc định sử dụng `autoAck: true` (Closure-Scoped ACK)**: Channel ack được gọi an toàn trong closure của từng message ngay khi `execute()` thành công (~100ms), 100% thread-safe. CẤM lưu `AckHandler` trên singleton instance.
  - **Cơ chế Tự Ngắt Retry (Circuit Breaker Pattern)**: Phân loại Transient error (mạng chập chờn $\rightarrow$ retry có exponential backoff) và Non-recoverable error (dữ liệu sai cấu trúc, thiếu mapping SKU $\rightarrow$ cập nhật `status: FAILED` và dừng retry vĩnh viễn để tránh bão hòa hàng đợi).
- **Tính trật tự/độc lập của thanh toán & Hóa đơn (Idempotency)**: Tất cả các hoạt động thanh toán, hoàn tiền, phát hành hóa đơn và đồng bộ đơn sàn BẮT BUỘC phải đi kèm một `idempotencyKey`.
- **Structured Logger**: Chỉ sử dụng structured logger, không dùng `console.log` trong các dịch vụ thanh toán/hóa đơn. Che giấu các trường nhạy cảm (token, secret key, thẻ ngân hàng).
- **Không dùng `setTimeout` để chờ dữ liệu trong consumer**: Sử dụng retry with backoff hoặc đảm bảo message payload đã có đủ dữ liệu.

## 10C. Quy Chuẩn Xử Lý Thống Kê & Nhất Quán Kiểu Dữ Liệu BSON

- **Tách biệt hoàn toàn API Thống Kê (Global Statistic) & API Phân Trang (Per-page Paginate)**:
  - Tách thành 2 endpoint: `GET /admin/api/<resource>` (bảng phân trang) và `GET /admin/api/<resource>/statistic` (tổng hợp KPI toàn cục, xóa bỏ `page`/`limit`).
- **Nhất quán Kiểu dữ liệu BSON trong MongoDB (BSON Type Consistency)**:
  - Toàn bộ model kế thừa `BaseModel` lưu trữ trường thời gian (`createdAt`, `updatedAt`, `syncedAt`) dưới dạng **`Number` (Unix timestamp ms)**.
  - Lọc thời gian bắt buộc so sánh kiểu `Number`: `createdAt: { $gte: Number(query.createdAtFrom), $lte: Number(query.createdAtTo) }`. CẤM bọc `new Date()` trong `$match`.
  - Bắt buộc dùng `$and: [{ $or: [...] }, { $or: [...] }]` khi kết hợp nhiều `$or` trong Mongoose để tránh bị ghi đè key trong MongoDB query object.

## 10D. Ràng Buộc Kho Cách Ly, Bảo Vệ Gán Kho Thủ Công & Chống Bán Vượt Tồn

- **Phân lập Kho Cách Ly Khỏi Tập Tồn Khả Bán**: Kho `HOLD`, `DAMAGED`, `RETURN_INSPECTION`, `DISPLAY` bắt buộc có `isHold: true` hoặc `canSaleQuantity = 0`. Loại trừ khỏi `realInventoryMap` cho đơn bán lẻ.
- **Bảo Vệ Gán Kho Thủ Công (Manual Protection)**: Khi đơn có `isManualWarehouseAssigned === true` hoặc `warehouseAssignedBy` là tài khoản con người, CẤM tự động ghi đè kho khác.
- **Trừ Tồn Ảo Bộ Nhớ Chống Bán Vượt Tồn (In-Memory Deduction)**: Trong batch gán kho, bắt buộc duy trì `realInventoryMap` trong RAM và gọi `deductInventory()` ngay sau mỗi đơn trước khi flush DB.
- **Khóa Idempotency Phân Tán**: Bọc trong Redis lock `lock:order-assignment:${orderId}` (TTL 30s) với `finally { releaseLock() }`.

## 10E. Quy Chuẩn Version Engine & Lưu Vết Lịch Sử Chứng Từ

Toàn bộ quy chuẩn về Unified Version Engine, Replay Engine và Mongoose Subscribers được quản trị tập trung tại [cnow-version-engine-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-version-engine-rules.md) bao gồm:
- **Subscriber Dedup & Collapse**: Cơ chế chống trùng lặp và gộp cập nhật liên tiếp trong vòng 1000ms (Anti-pattern #31), so sánh mảng `JSON.stringify` (Anti-pattern #30).
- **Static Storage AsyncLocalStorage**: Cấm dùng instance property làm mất context audit (Anti-pattern #41).
- **Inherited Required Guard**: Tắt bắt buộc (`required: false`) cho toàn bộ trường con trên Version Schema kế thừa (Anti-pattern #48).
- **Zero Fail-Open Lock**: Cấm fail-open khi acquire Redis lock cho tác vụ versioning (Anti-pattern #43).
- **Bảo Vệ Vết Kiểm Toán Pháp Lý**: Tự động bypass coalescing khi thay đổi trường nhạy cảm tài chính/kho vận (Anti-pattern #40, #47).
- **Replay Engine & BSON Optimization**: Lọc bắt buộc vi sai `DELTA` (Anti-pattern #42), xóa trường an toàn bằng toán tử `delete` (Anti-pattern #44), đóng gói chi tiết trong `snapshot` (Anti-pattern #46).

## 12. Các Pattern & Quy ước Cốt lõi (Core Patterns & Conventions)

- **Quy ước Thư mục & Đặt tên**: BẮT BUỘC sử dụng `kebab-case` cho tất cả các tên thư mục và tên file (ví dụ: `shopee-order.service.ts`, `warehouse-balance.repository.ts`, `invoice-cqt.service.ts`).
- **Ghi log lỗi hệ thống (System Error Logging)**:
  - Lỗi HTTP 500 được tự động bắt bởi `RequestLoggerMiddleware` và lưu trữ trong collection `errorLog` thông qua `ErrorLogRepository`.
  - Lập trình viên không cần log thủ công các HTTP Exception trong controller.
