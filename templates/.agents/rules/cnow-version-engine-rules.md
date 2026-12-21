---
trigger: model_decision
description: "Kích hoạt khi làm việc với Unified Version Engine, lịch sử biến động chứng từ (OrderVersion, DeliveryOrderVersion), Replay Engine, Mongoose Subscribers hoặc AsyncLocalStorage trong core và các microservices ecom-*."
---

# Quy tắc Version Engine & Lưu Vết Lịch Sử Chứng Từ (Pico Unified Version Engine Rules)

_Last updated: 2026-10-14 (v2 — Tối ưu hóa Progressive Disclosure trigger: model_decision)_

Tài liệu này xác lập bộ quy chuẩn kỹ thuật chuyên biệt cho Unified Version Engine, hệ thống theo dõi biến động chứng từ (Order, DeliveryOrder, Inventory), cơ chế tái tạo phiên bản (Replay Engine) và Mongoose Subscribers trong Shared Core (`core`) và các backend microservices `ecom-*`.

---

## 1. Lưu Vết Lịch Sử Bằng Mongoose Subscribers (Subscriber Dedup & Collapse)

- **Cấm ghi log thủ công**: Tuyệt đối KHÔNG viết code chèn lịch sử phiên bản thủ công trực tiếp trong tầng service.
- **Sử dụng Subscriber tập trung**: Sử dụng hệ thống subscriber trong `core/src/subscribers` (`BaseModelSubscriber` + `@MongoMiddleware` + `EventEmitter`).
- **Cơ chế Dedup & Collapse Guard trong `onUpdate`**:
  - Truy vấn phiên bản cuối cùng: `findLastBy*Id`, sắp xếp `_id: -1`, `.lean()`.
  - **Bỏ qua thay đổi thuần thời gian**: So sánh nội dung bằng `JSON.stringify(omit(doc, VERSION_META_KEYS))`. Nếu chỉ có `createdAt`/`updatedAt` biến động, KHÔNG chèn phiên bản mới.
  - **Gộp cập nhật liên tiếp (Collapse 1000ms)**: Nếu cập nhật cuối cùng diễn ra trong vòng **1 giây (1000ms)** và cùng một tác nhân (`changedBy`), thực hiện `updateOne` trên bản ghi phiên bản cuối thay vì chèn bản ghi mới (Tránh Anti-pattern #31).
  - `VERSION_META_KEYS`: `_id`, `id`, `createdAt`, `updatedAt`, `changedBy`, `changedByUser`, originalId, metadata sự kiện (`changeAction`, `changeSource`, `consumerName`).
- **So sánh mảng an toàn**: Tuyệt đối không dùng `!==` để so sánh 2 mảng (`[] !== []` luôn là `true`). Bắt buộc so sánh bằng `JSON.stringify` (Tránh Anti-pattern #30).

---

## 2. Ràng Buộc Schema & AsyncLocalStorage Trong Version Engine

### 2.1. Static Storage Pattern Cho AsyncLocalStorage
- Khi triển khai service quản lý `AsyncLocalStorage` hỗ trợ static singleton (`getInstance()`), thuộc tính lưu trữ BẮT BUỘC phải là:
  `private static readonly asyncLocalStorage = new AsyncLocalStorage<T>()`.
- Cấm dùng instance property làm phân mảnh vùng nhớ giữa NestJS DI provider và static caller, dẫn đến mất context audit (`undefined`) (Tránh Anti-pattern #41).

### 2.2. Bảo Vệ Ràng Buộc Required Kế Thừa (Inherited Required Guard)
- Khi Model Version kế thừa (`extends`) từ Model nghiệp vụ gốc (`OrderModel`, `DeliveryOrderModel`), Mongoose tự động kế thừa toàn bộ cấu hình validation `required: true`.
- Để phục vụ lưu vết vi sai (`DELTA`) chỉ chứa mảng `changes` và bản ghi `SNAPSHOT` đã đóng gói chi tiết trong trường `snapshot`, tất cả các Version Schema BẮT BUỘC phải thực thi:
  ```typescript
  VersionSchema.eachPath((pathname, schematype) => {
    if (pathname !== 'originalId' && pathname !== '_id') {
      schematype.required(false);
    }
  });
  ```
- CẤM TUYỆT ĐỐI để tồn tại trường `required: true` ngoài `originalId` và `_id` ở top-level của Version Schema, tránh ném `ValidationError` làm đứt gãy luồng ghi version (Tránh Anti-pattern #48).

---

## 3. Khóa Idempotency & Bảo Vệ Tính Toàn Vẹn Kiểm Toán

### 3.1. Cấm Tuyệt Đối Fail-Open Lock Trong Version Engine
- Hàm `withVersionLock` bắt buộc retry có exponential backoff tối thiểu 20 lần (50ms).
- CẤM TUYỆT ĐỐI tự ý thực thi task versioning khi chưa acquire được khóa phân tán Redis. Nếu thất bại sau 20 lần retry, bắt buộc ghi log cảnh báo `logger.warn` kèm đầy đủ context hoặc đẩy queue xử lý bù, không nuốt lỗi âm thầm (Tránh Anti-pattern #43).

### 3.2. Bảo Vệ Tính Toàn Vẹn Của Vết Kiểm Toán Pháp Lý (Bypass Coalescing)
- Biến động liên quan đến `status`, `paymentStatus`, tài chính (`totalAmount`, `codAmount`), số lượng (`totalQuantity`, `products`) hoặc điều chuyển kho bắt buộc vô hiệu hóa gom cụm và ghi nhận bản ghi version mới độc lập (Tránh Anti-pattern #40).
- Hỗ trợ cấu hình `customCriticalFields` từ emit-event của từng domain service (kho vận: `productActualQuantity`, `quantityReceived`, `imeis`, `serials`) để tự động bypass coalescing khi có biến động nhạy cảm (Tránh Anti-pattern #47).

---

## 4. Replay Engine & Tối Ưu Hóa Kích Thước BSON

### 4.1. Bộ Lọc Vi Sai Bắt Buộc & Xóa Trường An Toàn Trong Replay Engine
- Hàm `findDeltasBetween` bắt buộc lọc `{ versionType: DocumentVersionType.DELTA }` để tránh áp nhầm milestone snapshot xen giữa khi tái tạo document (Tránh Anti-pattern #42).
- Trong Replay Engine, khi thuộc tính có `change.isDeleted === true` hoặc `change.to === undefined`, BẮT BUỘC thực thi `delete baseDoc[field]`, không gán `undefined` (Tránh Anti-pattern #44).

### 4.2. Tối Ưu Hóa Kích Thước BSON & Compound Index Bắt Buộc
- Bản ghi `SNAPSHOT` chỉ lưu các trường định danh và metadata cơ bản (`_id`, `originalId`, `versionIndex`, `versionType`, `code`, `status`, `deliveryUnit`, `totalAmount`) ở top-level; toàn bộ chi tiết lưu trong thuộc tính `snapshot`. CẤM trải phẳng toàn bộ `...newDoc` ra top-level gây nhân đôi dung lượng BSON (Tránh Anti-pattern #46).
- Mọi collection version BẮT BUỘC đánh compound index `{ originalId: 1, _id: -1 }`. Hàm `findDeltasBetween` bắt buộc dùng `.select('changes versionIndex versionType isDeleted')` để tối ưu hóa I/O và RAM.
