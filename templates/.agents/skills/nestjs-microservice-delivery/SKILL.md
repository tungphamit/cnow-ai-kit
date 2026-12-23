---
name: nestjs-microservice-delivery
description: "Cẩm nang toàn diện phát triển 11 backend microservices NestJS 9 trong Cnow (core, ecom-auth, ecom-iam, ecom-catalog, ecom-ecommerce, ecom-finance, ecom-inventory, ecom-invoice, ecom-market, ecom-marketing, ecom-statistic, ecom-worker), bao gồm kiến trúc module, Zero Cross-Domain Write, ranh giới DB, RBAC guards, Mongoose 7 repository, RabbitMQ message broker reliability, Redis distributed locks, và Security Hardening."
---

# Phát Triển Backend Microservices NestJS Toàn Diện (NestJS 9 & Mongoose 7 - Cnow)

_Last updated: 2026-12-21 (v11 — Chuẩn Hóa `product-cat-bus` 3 Cấp, Async Backfill Chống 504, Guard Khóa Phạm Vi & Tương Thích TS/Jest)_

Cẩm nang này là nguồn sự thật kỹ thuật toàn diện cho việc thiết kế, xây dựng và tối ưu hóa 11 dịch vụ microservices backend trong hệ sinh thái Cnow (`ecom-auth`, `ecom-iam`, `ecom-catalog`, `ecom-ecommerce`, `ecom-finance`, `ecom-inventory`, `ecom-invoice`, `ecom-market`, `ecom-marketing`, `ecom-statistic`, `ecom-worker`).

---

## 1. Stack Công Nghệ & Ràng Buộc Kiến Trúc (Architecture Constraints)

- **Công nghệ nền tảng**: NestJS `^9.4.0`, Mongoose `7.1.0`, TypeScript `^5.0.4`, RabbitMQ (`amqplib ^0.10.3`), Bull `^4.10.4`-`^4.11.3`, Redis, Node >= 18.
- **Đóng gói tĩnh `@internal/core` trong Docker Image**: Mọi microservice đóng gói tĩnh `node_modules/@internal/core` vào `./dist` khi build image; vì vậy mọi thay đổi runtime logic/helper/DTO trong `core` **bắt buộc rebuild & redeploy đồng bộ** toàn bộ microservices tiêu thụ liên quan (Anti-pattern #84).
- **Ràng buộc cấu trúc mã nguồn (Minimal File Footprint)**:
  - **Không tự ý phân rã God Object**: Đã bãi bỏ giới hạn cứng `Service <= 800 dòng` và `constructor <= 10 dependencies`. Sửa gọn trực tiếp ngay trong service hiện hữu của module, chỉ tách pure helper khi logic tái sử dụng từ `>= 2` nơi độc lập để hạn chế phình số file MR và giảm xung đột merge.
  - Không trùng lặp injection cùng một repository dưới các tên alias khác nhau.
  - Hạn mức `any`: Code mới cấm đưa `any` vào.

### 1.1. Bảo Toàn Bố Cục Phân Tầng Sẵn Có Của Host Microservice (Host-Repo Layout Mirroring — Anti-pattern #78)
- Trước khi tạo mới module, sub-service, consumer hoặc helper trong bất kỳ repo `ecom-*` nào, **BẮT BUỘC** khảo sát cấu trúc hiện hữu của các module anh em (`ls src/ src/modules/*`).
- Trong các microservices phân tầng ở cấp `src/` (như `ecom-finance`, `ecom-ecommerce`, `ecom-catalog`, `ecom-inventory`):
  - **`src/consumers/`**: Nơi **duy nhất** đặt các RabbitMQ queue/topic consumers (`src/consumers/services/*.service.ts`) và controller khởi tạo lắng nghe (`src/consumers/controllers/*.controller.ts` với `onApplicationBootstrap()`). **CẤM** nhét thư mục `consumers/` hoặc tự cài `OnApplicationBootstrap` lắng nghe RabbitMQ bên trong `src/modules/<domain>/`.
  - **`src/helpers/`**: Nơi **duy nhất** đặt phẳng toàn bộ các file hàm thuần không trạng thái (`*.helper.ts` kèm `*.helper.spec.ts`). **CẤM** rải rác thư mục `helpers/` vào trong `src/modules/<domain>/` hoặc `src/apis/*/`.
  - **`src/modules/<domain>/`**: Giữ cấu trúc **phẳng đồng nhất** với các module cùng repo (chỉ gồm `<domain>.module.ts`, các `*.service.ts` đặt ngang hàng, `<domain>.const.ts` và `models/` nếu có) — **CẤM** đẻ thêm thư mục con `services/` hay tự ý tách thêm nhiều file `*.service.ts` mới nếu các module anh em không dùng hoặc không được yêu cầu refactor.
- Khuyến khích khóa cấu trúc thư mục bằng bài test bất biến tĩnh (`*-architecture-invariants.spec.ts`) để chặn hồi quy tự động trong `npm test`.

---

## 2. Ranh Giới Cơ Sở Dữ Liệu & Phân Rã Chéo Dịch Vụ (Cross-Service Decoupling)

- 🛑 **CẤM TUYỆT ĐỐI GHI CHÉO DOMAIN (Zero Cross-Domain Write)**:
  - Một service `ecom-*` TUYỆT ĐỐI KHÔNG ĐƯỢC gọi bất kỳ lệnh mutate dữ liệu nào (`save`, `create`, `updateOne`, `delete`, `$set`, `$inc`) trên Model/Repository của domain khác.
  - Mọi nhu cầu thay đổi dữ liệu BẮT BUỘC gửi Message qua RabbitMQ hoặc gọi REST API của service sở hữu domain.
- 🛡️ **4 Hàng Rào An Toàn Khi Đọc Chéo Chuyển Tiếp (Controlled Cross-Domain Read)**:
  1. *Bắt buộc `.lean()` 100%*: Không load full Mongoose Document.
  2. *Bắt buộc `select` giới hạn trường*: Chỉ lấy trường cần thiết phục vụ tính toán.
  3. *Fallback đa phiên bản*: Đọc dự phòng `(item as any).erpSku || (item as any).sku`.
  4. *Gắn cờ kiểm soát `@transitional-read-only`*: Đánh dấu để lập kế hoạch decouple.
- **Payload Enrichment**: Service Producer nạp sẵn các thông tin cần thiết vào event message trước khi gửi vào queue, tránh việc Consumer phải truy vấn ngược DB.
- **Hợp Đồng Dùng Chung (`core`)**: Tất cả DTOs trao đổi qua RabbitMQ phải định nghĩa tại `core/src/message-broker/dto/`.

---

## 3. Phân Quyền & Thắt Chặt Bảo Mật (Security Hardening)

### 3.1. Phân Quyền RBAC Endpoint Admin
- Cấp Controller: `@UseGuards(AdminAuthGuard)` và `@Feature('<FEATURE_NAME>')`.
- Cấp Method: `@Restrict([Perm.*])`. Endpoint `@Get` tối thiểu `@Restrict([Perm.SHOW])`; `@Post/@Put/@Delete` tối thiểu `@Restrict([Perm.CREATE/MODIFY/DELETE])`.

### 3.2. Bảo Mật Mạng & HTTP Headers
- **CORS Whitelist**: Cấm `origin: true`. Whitelist domain qua `ALLOWED_ORIGINS` (dev: `http://localhost:6486` và `http://localhost:3000`).
- **Helmet**: Khai báo middleware `helmet()` trong `main.ts` của tất cả microservices.
- **Rate Limiting**: Bọc `@nestjs/throttler` trên các endpoint nhạy cảm (Auth, Webhook, Thanh toán).
- **HMAC Webhook**: Xác thực chữ ký số HMAC SHA256 cho 100% webhook sàn TMĐT trong `ecom-market`.
- **S3 Presigned URL**: Không trả về URL S3 public tĩnh; dùng presigned URL ngắn hạn (5–15 phút).

---

## 4. Hàng Đợi RabbitMQ, Khóa Phân Tán & Độ Tin Cậy

### 4.1. Quy Chuẩn Queue Consumer & Xử Lý Lỗi
- Mọi method `execute()` của Consumer BẮT BUỘC bọc trong `try/catch`.
- **Closure-Scoped ACK (`autoAck: true`)**: Channel ack được gọi an toàn trong closure của từng message ngay khi xử lý xong (~100ms). CẤM lưu `AckHandler` trên singleton instance.
- **Cấm `return;` Sớm Nuốt Lỗi Trong Consumer `autoAck: true` (No Silent Early-Return ACK — Anti-pattern #82)**:
  - Vì `BaseMessageReceivedService` tự động `channel.ack(msg)` ngay khi `execute()` trả về bình thường (`return;`), lệnh `this.logger.error(...); return;` sẽ xóa vĩnh viễn message khỏi RabbitMQ mà không retry và không vào DLQ.
  - **CẤM TUYỆT ĐỐI** `return;` sớm khi gặp lỗi dữ liệu/cấu hình (`amount <= 0`, thiếu `provider?.info`, lỗi `JSON.parse(params)`, thiếu `tcbOrderId`/`extTransId`) trên các consumer Thanh toán, Hoàn tiền, Kho vận, Hóa đơn.
  - Chỉ được phép `return;` không ném lỗi trong 2 trường hợp: (1) Bản ghi đích đã hoàn tất idempotent (`status === SUCCESS`), hoặc (2) Đã cập nhật tường minh trạng thái chứng từ sang `FAILED` kèm lý do kiểm toán đối với lỗi không thể phục hồi. Mọi trường hợp còn lại **BẮT BUỘC `throw new Error(...)`** để kích hoạt cơ chế NACK / Retry / DLQ.
- **Circuit Breaker Tự Ngắt Retry**:
  - Transient error (mạng chập chờn): Retry có exponential backoff.
  - Non-recoverable error (sai cấu trúc, thiếu mapping SKU): Đánh dấu `status: FAILED` và dừng retry vĩnh viễn, tránh bão hòa queue.

### 4.2. Khóa Phân Tán Nguyên Tử Trên Redis
```typescript
async execute(payload: OrderJobPayload): Promise<void> {
  const lockKey = `lock:order:${payload.orderId}`;
  const acquired = await this.redisService.setIfNotExists(lockKey, '1', 30); // TTL 30s
  if (!acquired) return;

  try {
    await this.processOrder(payload);
  } catch (error) {
    this.logger.error(`Failed to process order ${payload.orderId}:`, error);
    await this.markFailed(payload.orderId, error);
    throw error;
  } finally {
    await this.redisService.delete(lockKey); // Luôn release trong finally
  }
}
```

---

## 5. Truy Vấn Mongoose 7 & Hiệu Năng Cơ Sở Dữ Liệu

- **`.lean()` 100%**: Mọi truy vấn chỉ đọc (`find`, `findOne`, `findById`) bắt buộc dùng `.lean()`.
- **Chống COLLSCAN**: Cấm `new RegExp(val, 'i')`. Bắt buộc prefix neo `{ $regex: '^' + escapeRegex(val), $options: 'i' }` hoặc Text Index.
- **Nhất Quán Kiểu BSON**: Trường thời gian trong `BaseModel` luôn là `Number` (ms). Lọc bắt buộc so sánh kiểu `Number(val)`. Cấm dùng `new Date()` trong `$match`.
- **Phân Trang**: Giới hạn tối đa 200 bản ghi (`base.repository.ts`).
- **Guard `isObjectIdOrHexString` Trước `findById` / `_id: { $in }`**: Trước khi đưa chuỗi ID từ DTO hoặc dữ liệu legacy vào `BaseRepository.findById` / `list({ _id: { $in: ids } })`, bắt buộc kiểm tra `isObjectIdOrHexString(id)` (tầng ghi ném `BadRequestException` 400; tầng đọc enrich lọc bỏ phần tử không hợp lệ để tránh Mongoose `CastError` HTTP 500).
- **Mở rộng Collection Sẵn Có & Tương thích Bản ghi Legacy (`activeOrLegacyFilter` / `unscopedFilter`)**:
  - Trước khi tạo collection binding/routing song song cho biến thể đa nhà cung cấp hoặc đa pháp nhân, ưu tiên mở rộng trực tiếp collection gốc (`zaloTemplate`, `smsTemplate`...) bằng trường phạm vi tùy chọn + `LegalEntityHelper.activeOrLegacyFilter()` (giữ nguyên tương thích bản ghi legacy không có `status`) + cơ chế kích hoạt nguyên tử `replaceConflicting`.
  - `BaseRepository.remakeQuery` tự động loại bỏ giá trị `''` và `null` nếu trường không thuộc `nullableFields`; do đó truy vấn bản ghi dùng chung/chưa gắn phạm vi BẮT BUỘC dùng `LegalEntityHelper.unscopedFilter(...)` (`{ $in: [null, '', []] }`), cấm truyền `{ field: '' }` hoặc `{ field: null }`.
  - Với trường chuỗi/ObjectId tùy chọn có thể xóa trắng từ dropdown (`nzAllowClear` gửi `null` hoặc `''`), luôn chuẩn hóa `(val ?? '').trim()`: `undefined` = giữ nguyên giá trị cũ, `''`/`null` = xóa trắng tường minh; chỉ truy vấn DB sau khi qua `isObjectIdOrHexString`.

---

## 6. Quy Chuẩn `class-validator` & `class-transformer` Giữa `core` Và `ecom-*` (Anti-pattern #73)

- **Nested Object Tùy Biến Theo Chế Độ (`@ValidateIf` thay cho `@IsOptional`)**:
  - `@IsOptional()` chỉ bỏ qua `null`/`undefined`, **không** bỏ qua `{}` trên `@ValidateNested()` (ví dụ `LanguageFieldModel.vi` có `@IsNotEmpty()`). Với trường con không bắt buộc khi có khóa tham chiếu (như `propertyId` ở chế độ `auto`), bắt buộc dùng `@ValidateIf((o) => !o.propertyId && o.name !== undefined && o.name !== null)`.
- **Làm Sạch Chuỗi Rỗng `""` Trên Query DTO Phân Trang (`PagingQueryModel`)**:
  - Không dùng `@TransformToNull()` cho tham số lọc query (`?catId=`) vì giá trị `null` sẽ đi vào filter `{ catId: null }` thay vì bỏ qua điều kiện lọc, đồng thời tránh lệch singleton `MetadataStorage` khi `@internal/core` chạy symlink cục bộ.
  - Dùng `@Transform` import trực tiếp từ `class-transformer` của service để chuyển chuỗi rỗng về `undefined`, và chặn `value !== ''` trước khi ép `Number(value)`:
    ```typescript
    const emptyStringToUndefined = ({ value }: { value: unknown }) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value;
    ```
- **Parse Boolean Nghiêm Ngặt Trên Query DTO (`@IsBoolean()`)**: Không dùng `@Type(() => Boolean)` vì mọi chuỗi khác rỗng kể cả `'false'` sẽ bị ép thành `true` (`Boolean('false') === true`). Bắt buộc chuẩn hóa qua `@Transform`:
  ```typescript
  @Transform(({ value }) =>
    value === undefined || value === null || value === '' ? undefined : value === true || value === 'true',
  )
  @IsOptional()
  @IsBoolean()
  ```

---

## 7. Quy Chuẩn Gửi SMS Brandname Đa Nhà Cung Cấp (`ecom-notification`)

- **VietGuys `type=0` & Bỏ Dấu An Toàn (`stripVietnameseDiacritics`)**:
  - Khi tham số `type` của VietGuys (`params.smsType` hoặc `VIETGUYS_SMS_TYPE`, hỗ trợ cả `0`/`'0'` và `8`/`'8'`) giải quyết ra `0` (GSM-7, 160 ký tự/SMS), BẮT BUỘC bỏ dấu tiếng Việt (`normalize('NFD')` + xóa `[\u0300-\u036f]` + `đ`/`Đ` -> `d`/`D` + chuẩn hóa dấu câu Unicode `“” ‘ ’ – — … \u00A0 ₫`) trước khi kiểm tra độ dài 459 ký tự, gửi qua cả v1/v2 và ghi `SmsLog`.
  - **Cấm** dùng `LanguageHelper.nonAccentVietnamese` hoặc `StringHelps.removeVietnameseTones` từ `core` cho nội dung SMS vì cả hai hàm đó ép chữ thường và xóa dấu câu/URL.
- **Chế Độ `'auto'` Xét Theo Văn Bản Tĩnh Của Mẫu**:
  - Khi `smsType === 'auto'`, kiểm tra ký tự non-ASCII (`/[^\x00-\x7F]/`) trên **văn bản tĩnh của mẫu SMS** (sau khi bỏ placeholder `{{...}}`), chỉ fallback sang nội dung sau ghép biến khi mẫu không có văn bản tĩnh (như `{{message}}`).
- **Đa Mẫu Theo Chiến Dịch (`MULTI_TEMPLATE_SMS_TYPES`) & Trường `pid`**:
  - Các loại mẫu chọn biến thể theo từng chương trình (`PromoPopupVoucher`, 5 loại `luckyWheel*`) phải khai báo đồng bộ trong `MULTI_TEMPLATE_SMS_TYPES` (BE) và `MULTI_TEMPLATE_TYPES` (FE).
  - Khi gửi bằng MongoDB `_id` của mẫu đích danh chưa gắn `partnerTemplateId`, trường `pid` trên VietGuys v2 ưu tiên `template.partnerTemplateId -> template.type -> dto.type` thay vì gửi ObjectId thô.

---

## 8. Chuẩn Phát Sự Kiện Đơn Hàng & Cron Nhắc Theo Phiên Bản Lịch (`ecom-ecommerce`, `ecom-marketing`, `ecom-worker`)

- **Phát Topic Sau Khi Ghi DB & Tránh Tác Dụng Phụ Chéo Domain**:
  - Mọi lời gọi `sendToTopic(...)` (như `TopicEcommerceOrderCostChangedMessage`, `TopicEcommerceSaleOrderReturnedMessage`, `TopicEcommerceUpdatedOrderInfoMessage`) BẮT BUỘC đặt **sau** `await orderRepository.updateOne(...)` để consumer đọc dữ liệu đã commit.
  - Trước khi phát topic từ `ecom-ecommerce` để đồng bộ sang `ecom-marketing`, BẮT BUỘC rà soát toàn bộ consumer đang lắng nghe topic đó: **không** phát `TopicEcommerceSaleOrderRefundMessage` ở luồng đổi trạng thái admin (kích hoạt tạo phiếu hoàn tiền bên `ecom-finance`) và **không** phát trùng `TopicEcommerceSaleOrderCompletedMessage` ở luồng tất toán/đóng đơn (tránh `ecom-iam` cộng trùng `spendAmount`) — ưu tiên dùng `TopicEcommerceSaleOrderReturnedMessage`, `TopicEcommerceSaleOrderUndoMessage` hoặc `TopicEcommerceUpdatedOrderInfoMessage`.
- **Đánh Giá Trạng Thái Đơn Hàng & Khóa Redis Theo `orderId`**:
  - Với đơn trả/hoàn thành một phần (`PARTIAL_RETURNED`, `PARTIAL_COMPLETED`), giá trị còn lại lưu ở `totalRevenue` trong khi `totalAmount` có thể vẫn giữ tổng gốc; luôn ưu tiên `totalRevenue` khi đối chiếu `minOrderAmount`.
  - Chỉ kích hoạt mã dự thưởng khi đơn ở trạng thái `OrderStatus.COMPLETED` (không kích hoạt sớm tại `SHIPPED`).
  - Bọc xử lý sự kiện đơn hàng trong Redis distributed lock `lock:lucky-wheel-order:${orderId}` (luôn release trong `finally`) và mở rộng truy vấn chương trình gồm cả `programId` của các mã `PENDING`/`ACTIVE` đang tồn tại để vẫn thu hồi được khi chương trình tạm tắt hoặc chỉnh khung thời gian.
- **Cron Nhắc Định Kỳ Không Dùng Cờ One-Shot Cấp Chương Trình**:
  - **Cấm** dùng `remindedAt: { $exists: false }` làm điều kiện chặn vĩnh viễn ở cấp chương trình.
  - Kiểm tra đủ cấu hình kênh/template trước khi acquire Redis lock `lock:lucky-wheel:remind:${programId}`; tăng `remindRevision` (xóa `remindedAt`, giữ `remindedDrawAt`) khi Admin thay đổi `drawAt` / `remindBeforeHours` / `params.drawDate`; chống gửi trùng bằng khóa nguyên tử trên từng mã `sentTriggers` theo phiên bản lịch (`onRemindBeforeDraw:r<rev>:<drawAt>:<hours>` và `onRemindBeforeDraw:reschedule:r<rev>:<drawAt>`) kèm guard tương thích ngược `$nin` cho chương trình legacy chưa đổi lịch.

## 9. Quy Chuẩn `product-cat-bus`, Async Backfill Chống 504 & Guard Khóa Phạm Vi

- **Đối chiếu ngành hàng kinh doanh (`product-cat-bus`)**: `ProductModel` và `OrderProductModel` lưu `mappingCode` ở 3 trường `catBus` / `subCatBus` / `segmentSubCatBus` (không lưu `productCatBus._id`). Khi lưu phạm vi theo ngành hàng, mở rộng con cháu trên `ProductCatBusRepository` bằng `$or: [{ _id: { $in } }, { parentIds: { $in } }]` (`.select('_id mappingCode').lean()`) để lưu danh sách `mappingCode` vào trường apply và đối chiếu case-insensitive trên cả 3 cấp (giữ fallback `catId` cho chương trình cũ).
- **Async Backfill chống 504 Gateway Timeout**:
  - Không chạy vòng lặp quét hàng chục nghìn chứng từ đồng bộ trong 1 HTTP `POST`. Endpoint `POST .../backfill` chỉ validate + acquire Redis lock (`SET NX PX`, TTL 3 phút) rồi chạy nền bất đồng bộ trả `{ status: 'running', jobId }` ngay (<100ms), lưu tiến độ vào Redis (`setJSON`, TTL 30 phút) và cung cấp `GET .../backfill/status` tự phát hiện job treo khi khóa Redis biến mất (pod restart).
  - Trong vòng lặp batch (500 bản ghi): dùng keyset cursor `(createdAt, _id)` với `.sort({ createdAt: 1, _id: 1 })`, pre-load dữ liệu hiện hữu bằng **1 query `$in`** thay vì N+1 `findOne`, xử lý chunk 15 bản ghi theo cơ chế settled độc lập và **gia hạn TTL khóa Redis sau mỗi batch** (luôn `del(lockKey)` trong `finally`).
- **Guard 2 lớp (Đang quét & Đã phát sinh mã)**:
  - Khi còn khóa `lock:lucky-wheel:backfill:${programId}`: chặn mọi API sửa cấu hình/sản phẩm và chặn quay thưởng bằng `ConflictException`, đồng thời trả cờ `isBackfilling` ở API khởi tạo stage.
  - Khi chương trình đã phát sinh mã (`ticketSeq > 0 || isPrefixLocked || tồn tại ticket`): chặn mọi API đổi phạm vi/danh sách sản phẩm áp dụng bằng `BadRequestException`, nhưng vẫn cho phép `updateProgram` lưu các thay đổi thông tin chung/giao diện khi phạm vi sản phẩm không đổi.
- **Tương thích `tsconfig` < ES2020 & `ts-jest` `isolatedModules`**:
  - Trên service chưa bật `lib: es2020` (như `ecom-marketing`), thay `Promise.allSettled(...)` bằng `Promise.all(items.map(p => p.then(value => ({ status: 'fulfilled' as const, value }), reason => ({ status: 'rejected' as const, reason }))))` để tránh `TS2550`.
  - Khi chạy `ts-jest` với `isolatedModules: true` trên service inject `ProductCatBusRepository`, mock repository này trong spec để tránh lỗi metadata enum chéo file của `OdooCateMappingModel.productType` (vẫn xác thực runtime bằng `nest build` + strict `tsc`).

## 10. Consumer An Toàn, Atomic Counter Update, TOCTOU Lock, Route Ordering & DI Wiring

- **Cấm `.forEach(async ...)` trong RabbitMQ Consumer (`IO-5062`)**:
  - Tuyệt đối không dùng `.forEach(async ...)` trong `execute()` của consumer (`order-created-consumer`, `order-canceled-consumer`), vì vòng lặp bỏ qua `await` và làm `try/catch` không bắt được lỗi. Bắt buộc dùng `for ... of` kèm `await`.
- **Chặn âm bộ đếm bằng MongoDB Pipeline Update & `arrayFilters` (`IO-5062`)**:
  - Khi trừ bộ đếm (`soldQuantity`, `realSoldQuantity`, `histories[].soldQuantity`), dùng **MongoDB Aggregation Pipeline Update** (`[{ $set: { ... $max: [0, { $subtract: [{ $ifNull: [...] }, qty] }] } }]`); khi cộng theo chi nhánh, dùng `$inc` kèm `arrayFilters` thay vì đọc-rồi-ghi-đè nguyên mảng.
  - Với rule theo ngày (`EACH_DAY_*`), nếu `order.createdAt < startOfTodayVN` thì không trừ vào `soldQuantity` ngày mới; khi Admin cập nhật, ưu tiên đọc `histories` từ DB và kiểm tra `===` (tránh lỗi gán `=` copy đè sang mọi chi nhánh).
- **Khóa vòng đời chống TOCTOU (`IO-5818` Draw Lock)**:
  - Với trạng thái khóa không thể đảo ngược (như chương trình đã phát sinh lượt quay), kết hợp **Early Guard** + **Atomic Filter** trong `findOneAndUpdate({ _id, ...UNLOCKED_FILTER }, ...)` để chặn race condition giữa 2 request đồng thời.
- **Thứ tự Route trong Controller & DI / Query `ObjectId`**:
  - Trong NestJS Controller, luôn đặt các route tĩnh (`stream-export`, `statistic`, `export`) **trước** route động `:id` để tránh `:id` nuốt request.
  - Import `*ModelModule` tường minh vào feature module thay vì để `@Optional()` repository âm thầm thành `undefined`; bọc `MongoHelper.toObjectId(id)` khi filter trường `SchemaTypes.ObjectId` lồng nhau (`'voucherConfig.couponId'`).
  - Khi mở rộng schema 1 giá trị sang mảng (`termsLinks[]`), mirror ngược về trường cũ (`termsLabel`/`termsUrl`) để tương thích 100% với client cũ; khi merge sản phẩm/danh mục, ưu tiên `primary slug postfix` trước `merged postfixes`.
