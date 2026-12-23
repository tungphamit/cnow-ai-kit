# Cnow Antifacts (96 Anti-Patterns & Failure Traps)
_Last updated: 2026-12-21 (v45 — Bổ Sung #96: Sync HTTP Backfill N+1 Gây 504, Khóa Đổi Phạm Vi Khi Đã Có Mã/Đang Quét, `product-cat-bus` & `nz-input-group` Đẩy Tràn `nz-select`)_

"Antifact" là các pattern tạo ra mã nguồn dễ vỡ, thiếu an toàn, hoặc gây sập hệ thống khi chạy tải cao.
Hãy đối chiếu danh sách này trước khi triển khai để tránh các bẫy lỗi đã biết.

---

## 1. Contract Drift
- **Anti-pattern**: Sửa payload hàng đợi/topic trong một service `ecom-*` mà không cập nhật DTO trong `core`.
- **Hậu quả**: Consumer bị crash hoặc âm thầm bỏ qua các trường mới/đổi tên.
- **Phòng ngừa**: Cập nhật DTO dùng chung trong `core` **trước**. Kiểm tra build tất cả producer và consumer trước khi bàn giao.

## 2. Khóa Job không nguyên tử (Non-Atomic Job Locks)
- **Anti-pattern**: `get(lock)` rồi mới `set(lock)` — quy trình lấy lock 2 bước.
- **Hậu quả**: Trùng lặp job xuất dữ liệu/đồng bộ khi có concurrency cao (2 consumer cùng chạy 1 lúc).
- **Phòng ngừa**: Sử dụng `setIfNotExists` nguyên tử kèm TTL (mô hình `SET NX PX` trên Redis).

## 3. Queue Nuốt Lỗi (Silent Enqueue Failure)
- **Anti-pattern**: Bị lỗi khi publish message nhưng không cập nhật trạng thái lịch sử của job.
- **Hậu quả**: Job bị kẹt ở trạng thái `PROCESSING` vĩnh viễn; người dùng không biết job đã chết.
- **Phòng ngừa**: Đánh dấu trạng thái là `FAILED`, giải phóng lock trong khối `catch`/`finally`, trả về lỗi rõ ràng cho client.

## 4. Thiếu giải phóng Lock ở nhánh lỗi (Missing Terminal Lock Release)
- **Anti-pattern**: Chỉ giải phóng lock ở luồng thành công, quên giải phóng ở luồng lỗi.
- **Hậu quả**: Deadlock job; mọi yêu cầu xuất file tiếp theo đều bị chặn cho đến khi hết TTL.
- **Phòng ngừa**: Luôn bọc thao tác giải phóng lock trong khối `finally`.

## 5. Link Báo cáo không an toàn (Insecure Report Links)
- **Anti-pattern**: Trả về link S3 public URL tĩnh hoặc tên file có thể đoán được trong API response.
- **Hậu quả**: Rò rỉ dữ liệu báo cáo nhạy cảm qua việc đoán URL hoặc chia sẻ link.
- **Phòng ngừa**: Kiểm tra quyền sở hữu + dùng S3 presigned URL ngắn hạn có expiry time + không lộ tên bucket thô.

## 6. Logic Xuất file nặng ở Phía Client (Heavy Browser-Side Export Logic)
- **Anti-pattern**: Xử lý aggregation lớn, tạo file Excel hoặc join dữ liệu trực tiếp trong Angular / Next.js.
- **Hậu quả**: Đơ trình duyệt, tràn RAM phía client, timeout request.
- **Phòng ngừa**: Đưa toàn bộ tính toán nặng về consumer hàng đợi ở backend (`ecom-worker`). Client chỉ trigger và poll trạng thái.

## 7. Hardcode URL Môi trường (Hardcoded Environment URLs)
- **Anti-pattern**: Nhúng trực tiếp IP, `localhost`, hoặc host cố định trong logic service.
- **Hậu quả**: Lỗi định tuyến sai môi trường khi deploy lên Staging/Prod; rò rỉ credential.
- **Phòng ngừa**: Đọc tất cả URL và credential từ environment service class và `.env`.

## 8. Thiếu Thông báo Kết thúc (Missing Terminal Notifications)
- **Anti-pattern**: Chỉ bắn thông báo khi job thành công; im lặng khi thất bại.
- **Hậu quả**: Người dùng chờ đợi vô hạn mà không biết tiến trình đã thất bại.
- **Phòng ngừa**: Luôn bắn thông báo (FCM, WebSocket, DB Notification) cho cả 2 trạng thái `SUCCESS` và `FAILED`.

## 9. Định nghĩa Enum cục bộ trùng với Core (Local Constants Duplicating Core Enums)
- **Anti-pattern**: Tự tạo enum audit action/source/status trong repo con `ecom-ecommerce` thay vì import từ `core`.
- **Hậu quả**: Sai lệch enum giữa producer và consumer; lỗi type runtime.
- **Phòng ngừa**: Định nghĩa enum trong `core/src/infrastructure/<domain>/<entity>/constants/` và import `@internal/core`.

## 10. Endpoint Admin không được Bảo vệ (Unguarded Admin Endpoints)
- **Anti-pattern**: Action trong Admin controller thiếu `@Feature`, `@Restrict`, hoặc `AdminAuthGuard`.
- **Hậu quả**: Bị truy cập trái phép mà không có log phân quyền.
- **Phòng ngừa**: Mọi admin controller phải có `@Feature('<name>')`, mọi action phải có `@Restrict([Perm.*])`.

## 11. Không Hủy Phiên khi Đổi Mật khẩu (Session Not Invalidated on Credential Change)
- **Anti-pattern**: Đổi mật khẩu nhưng không thu hồi token đang hoạt động trên Redis.
- **Hậu quả**: Token cũ vẫn tiếp tục truy cập được hệ thống.
- **Phòng ngừa**: Bắn sự kiện thu hồi toàn bộ session token của user trên Redis khi đổi mật khẩu/thông tin xác thực.

## 12. Cache Phân quyền bị cũ sau khi cập nhật Nhóm (Permission Cache Stale After Group Update)
- **Anti-pattern**: Sửa quyền của nhóm tài khoản nhưng không flush cache Redis.
- **Hậu quả**: User vẫn dùng quyền cũ cho đến khi cache hết TTL hoặc restart service.
- **Phòng ngừa**: Flush key cache quyền của nhóm tài khoản ngay khi cập nhật thành công.

## 13. Webhook Sàn TMĐT không Xác thực HMAC (Webhook Processing Without HMAC)
- **Anti-pattern**: Tiếp nhận webhook từ Shopee/Lazada/TikTok/Tiki trong `ecom-market` mà không kiểm tra chữ ký HMAC.
- **Hậu quả**: Kẻ tấn công có thể giả mạo webhook để thay đổi trạng thái đơn hàng.
- **Phòng ngừa**: Kiểm tra header chữ ký HMAC (`X-Shopee-Signature`, v.v.) trước mọi logic xử lý; trả về 401 nếu sai chữ ký.

## 14. Vòng lặp Polling không có điểm dừng (Polling Loop Not Bounded)
- **Anti-pattern**: Frontend poll trạng thái job vô tận mà không dừng khi gặp trạng thái kết thúc.
- **Hậu quả**: Lãng phí tài nguyên server; UI bị treo loading.
- **Phòng ngừa**: Dừng poll ngay khi nhận trạng thái `SUCCESS` hoặc `FAILED`. Thêm giới hạn số lần poll tối đa (max-retry guard).

## 15. Xung đột Lockfile trong Frontend
- **Anti-pattern**: Chạy lẫn lộn `npm install` và `pnpm install` tạo ra nhiều file lock cùng lúc.
- **Hậu quả**: Lệch cây dependency; CI/CD build thất bại (`ERR_PNPM_OUTDATED_LOCKFILE`).
- **Phòng ngừa**: Sử dụng `pnpm` độc quyền trong `ecom-admin` và `iONAH-web`.

## 16. Trùng lặp Trạng thái Đồng bộ (Sync Status Duplication)
- **Anti-pattern**: Tạo các trường sync status riêng lẻ cho từng entity thay vì dùng model chuẩn.
- **Hậu quả**: Không có single source of truth cho trạng thái đồng bộ hệ thống ngoài.
- **Phòng ngừa**: Sử dụng model đồng bộ chuẩn từ `core`.

## 17. Sai lệch `areaType` trong Truy vấn Địa chỉ
- **Anti-pattern**: Lấy `areaType` từ field `type` của response thay vì dùng giá trị từ request.
- **Hậu quả**: Không hiển thị địa chỉ xuất kho; lệch key cache khu vực.
- **Phòng ngừa**: Luôn sử dụng `areaType` từ tham số request gốc.

## 18. Tạo Trùng lặp Đơn hàng Sàn TMĐT (Marketplace Duplicate Order Creation)
- **Anti-pattern**: Nhận nhiều lần webhook hoặc cron sync lặp lại gây tạo nhiều bản ghi đơn hàng cho cùng 1 mã đơn sàn.
- **Hậu quả**: Trừ tồn kho nhiều lần, sai lệch doanh thu.
- **Phòng ngừa**: Kiểm tra sự tồn tại của đơn hàng theo `ecommerceOrderId` / mã đơn sàn trước khi tạo; sử dụng upsert kèm idempotency key.

## 19. CORS Wildcard (`origin: true`)
- **Anti-pattern**: Cấu hình `origin: true` trên production.
- **Hậu quả**: Bất kỳ domain nào cũng gọi được API — nguy cơ CSRF và XSS.
- **Phòng ngừa**: Whitelist domain cụ thể từ biến môi trường `ALLOWED_ORIGINS`.

## 20. Thiếu Security Headers (Missing Helmet)
- **Anti-pattern**: Chạy NestJS backend không có middleware `helmet()`.
- **Hậu quả**: Thiếu X-Frame-Options, CSP, HSTS.
- **Phòng ngừa**: Thêm `app.use(helmet())` trong tất cả file `main.ts`.

## 21. [ĐÃ BÃI BỎ TRẦN 800 DÒNG] Tự Ý Phân Rã God Object Gây Phình Số File Thay Đổi
- **Anti-pattern**: Tự ý chẻ nhỏ các service/component đang chạy ổn định sang hàng loạt sub-services/helpers chỉ để né giới hạn `Service <= 800 dòng` hay `constructor <= 10 dependencies`.
- **Hậu quả**: Phình kích thước MR/PR lên >100 files không cần thiết, dễ vỡ NestJS DI module providers, gãy positional args trong unit tests và gây xung đột diện rộng khi đồng bộ nhánh `pico`/`nk` ↔ `dev`/`uat`.
- **Phòng ngừa**: Bãi bỏ hoàn toàn giới hạn cứng `800 dòng` / `10 dependencies`. Áp dụng **Minimal File Footprint**: sửa gọn trực tiếp ngay trong file/service hiện hữu; chỉ tách pure helper khi logic thực sự tái sử dụng ở `>= 2` nơi độc lập hoặc có yêu cầu refactor kiến trúc tường minh từ người dùng.

## 22. Kết nối Database Chéo Dịch vụ (Cross-Service DB Coupling)
- **Anti-pattern**: Service A import trực tiếp Repository của Service B.
- **Hậu quả**: Dịch vụ bị gắn chặt vào nhau, không thể scale hoặc deploy độc lập.
- **Phòng ngừa**: Giao tiếp qua Message Broker (RabbitMQ), Event-Driven Read Models hoặc Internal REST API.

## 23. RegExp không có neo trong Mongoose/MongoDB (Unanchored RegExp -> COLLSCAN)
- **Anti-pattern**: `{ name: new RegExp(value, 'gi') }` không có ký tự neo `^`.
- **Hậu quả**: MongoDB không thể dùng Index -> quét toàn bộ bảng (`COLLSCAN`) làm sập CPU/RAM khi dữ liệu lớn.
- **Phòng ngừa**: Luôn dùng `{ name: { $regex: '^' + escapeRegex(value), $options: 'i' } }` hoặc MongoDB Text Index.

## 24. Thiếu `.lean()` trong Truy vấn Đọc Mongoose 7
- **Anti-pattern**: Truy vấn đọc chỉ để hiển thị hoặc tính toán nhưng trả về Document instance đầy đủ của Mongoose.
- **Hậu quả**: Tốn RAM gấp 3-5 lần; làm chậm quá trình JSON serialization.
- **Phòng ngừa**: Thêm `.lean()` vào tất cả truy vấn chỉ đọc (`find`, `findOne`, `findById`).

## 25. `console.log` trong Dịch vụ Thanh toán / Nhạy cảm
- **Anti-pattern**: Ghi log lỗi ngân hàng/cổng thanh toán bằng `console.log(error)`.
- **Hậu quả**: Lộ token, secret key, thông tin thẻ trong log hệ thống.
- **Phòng ngừa**: Dùng structured logger; che giấu các trường nhạy cảm.

## 26. Thiếu Giao dịch / Compensation Logic cho Đơn hàng & Kho
- **Anti-pattern**: Cập nhật trạng thái đơn hàng thành công nhưng cập nhật tồn kho thất bại mà không có cơ chế rollback hay bù trừ.
- **Hậu quả**: Lệch tồn kho so với thực tế bán ra.
- **Phòng ngừa**: Áp dụng transaction hoặc try/catch ghi nhận compensation logic để xử lý lại.

## 27. `Promise.all` không có Cô lập Lỗi
- **Anti-pattern**: Dùng `Promise.all` cho N tác vụ độc lập mà 1 lỗi không được làm hủy các tác vụ khác.
- **Hậu quả**: Một tác vụ bắn thông báo lỗi làm hủy toàn bộ quá trình cập nhật của 10 tác vụ khác.
- **Phòng ngừa**: Dùng `Promise.allSettled` cho các tác vụ song song độc lập.

## 28. Copy-Paste Code giữa Admin API và App API
- **Anti-pattern**: Copy nguyên hàm từ admin controller sang app controller với chỉnh sửa nhỏ.
- **Hậu quả**: Sửa bug ở một bên nhưng quên bên kia.
- **Phòng ngừa**: Trích xuất logic dùng chung vào Core Service.

## 29. `setTimeout` Tạm thời trong Consumer
- **Anti-pattern**: `await new Promise(r => setTimeout(r, 5000))` để chờ dữ liệu.
- **Hậu quả**: Kém ổn định, làm nghẽn worker.
- **Phòng ngừa**: Dùng retry with exponential backoff hoặc đảm bảo payload đã được làm giàu (enriched).

## 30. So sánh Mảng trong Tiện ích Diff bằng `!==`
- **Anti-pattern**: Dùng toán tử `!==` để so sánh các trường mảng trong tiện ích diff (`findDifferencesValue`).
- **Hậu quả**: Trong JS, `[] !== []` luôn là `true` -> các trường mảng (`products`, `images`, `notes`) luôn bị đánh dấu là "đã thay đổi" dù nội dung giống hệt nhau, làm tràn ngập log lịch sử vô nghĩa.
- **Phòng ngừa**: Thêm nhánh xử lý riêng cho mảng bằng `JSON.stringify`:
  ```typescript
  } else if (Array.isArray(_current) || Array.isArray(_previous)) {
    if (JSON.stringify(_current) !== JSON.stringify(_previous)) {
      differences.push({ from: _previous, to: _current, key: newKey });
    }
  }
  ```

## 31. Ghi Trùng lặp Version trong Mongoose Subscriber
- **Anti-pattern**: Version subscriber (`*EmitEvent.onUpdate`) tự động chèn bản ghi mới cho mọi thao tác `updateOne`/`save` mà không kiểm tra nội dung thực tế.
- **Hậu quả**: Một thao tác của user kích hoạt 3-4 consumer ghi nhận dữ liệu tạo ra 3-4 snapshot lịch sử giống hệt nhau trong 1 giây.
- **Phòng ngừa**:
  1. Bỏ qua nếu chỉ có `createdAt`/`updatedAt` thay đổi.
  2. So sánh nội dung loại trừ metadata (`VERSION_META_KEYS`).
  3. Gộp các cập nhật liên tiếp trong vòng **1000ms** bởi cùng 1 user/bot (`changedBy`) bằng lệnh `updateOne` lên bản ghi version cuối cùng.

## 32. Đối tượng Populated Làm Rối Bảng Lịch sử Phiên bản
- **Anti-pattern**: Đưa các object reference đã populate (`staff`, `province`, `district`, `ward`) vào hàm diff thay vì các trường ID/code nguyên bản.
- **Hậu quả**: Diff bị rác: "staff changed from {name: 'A'} to {name: 'A'}".
- **Phòng ngừa**: Đưa các tên trường populated vào `ignoreKeys` của hàm diff, chỉ so sánh các trường scalar ID/code (`staffId`, `provinceCode`). Lọc bỏ các kết quả diff có `attributes.length === 0`.

## 33. Decorator `@Prop()` Rỗng Với Enum/Type Phức Tạp Trong Mongoose 7 / NestJS
- **Anti-pattern**: Sử dụng `@Prop()` không khai báo `{ type: String }` hoặc `{ type: Object }` trên các trường TypeScript enum, union type hoặc custom class.
- **Hậu quả**: TypeScript runtime metadata reflection bị lỗi (`Cannot determine a type for the "Model.field" field (union/intersection/ambiguous type was used)`), làm crash quá trình biên dịch unit test Jest (`ts-jest`) hoặc NestJS runtime bootstrap.
- **Phòng ngừa**: Luôn khai báo tường minh `@Prop({ type: String, enum: EnumType })` cho enums, `@Prop({ type: Object })` cho sub-documents, và `@Prop({ type: Array, default: [] })` cho mảng không thuộc sub-schema.

## 34. Ràng Buộc Unique Đơn Lẻ Trên Cấu Hình Sàn TMĐT Đa Ứng Dụng (`type: 1` Unique)
- **Anti-pattern**: Đánh unique index trên trường `type` đơn lẻ trong `MarketplaceConfigModel`.
- **Hậu quả**: Không thể hỗ trợ mô hình In-House App của các sàn như TikTok Shop (mỗi In-House App chỉ cấp quyền cho 1 Seller duy nhất, đòi hỏi doanh nghiệp phải tạo nhiều In-House App cho từng gian hàng).
- **Phòng ngừa**: Chuyển sang Composite Index `{ type: 1, appKey: 1 }` và thêm cờ `isDefault: boolean` để fallback, đồng thời luôn liên kết `appKey` với `MarketAuthenticationModel` và `MarketInfoModel`.

## 35. Mất Vết Mã Định Danh Khi Lookup Master Data Thất Bại (Discarding Identifier Code on Master Data Lookup Miss)
- **Anti-pattern**: Gán chuỗi rỗng (`''`) hoặc `null` đè lên trường tên hiển thị (`branchName`, `warehouseName`, `carrierName`, `legalEntityName`) khi không tìm thấy mã trong danh mục master data (IAM, catalog, setting).
- **Hậu quả**:
  - Trên giao diện người dùng hiển thị một khoảng trắng vô hình.
  - Người dùng và QA kết luận sai lầm rằng hệ thống backend làm mất dữ liệu hoặc không lưu được trường (false bug report), gây lãng phí nhiều giờ điều tra các microservice trong khi mã gốc (`branchCode`, `warehouseCode`) vẫn được lưu toàn vẹn trong MongoDB.
- **Phòng ngừa**:
  1. **Ở tầng Component / Data Mapping**: Luôn fallback về mã định danh gốc nếu lookup tên không tìm thấy kết quả:
     ```typescript
     this.orderDetail.branchName = (selectedBranch ? selectedBranch.name : this.orderDetail.branchCode) || '';
     ```
  2. **Ở tầng Template HTML**: Luôn bọc fallback mã trong biểu thức hiển thị:
     ```html
     <p>{{ (orderDetail.branchName | trans) || orderDetail.branchCode || '' }}</p>
     ```
     Hoặc hiển thị kèm mã dạng badge: `{{ orderDetail.branchName || ('[' + orderDetail.branchCode + ']') }}`.

## 36. Kéo Đơn Hàng Sàn TMĐT Đã Hủy / Chưa Thanh Toán (Syncing Cancelled/Unpaid Marketplace Orders)
- **Anti-pattern**: Không đặt Guard kiểm tra trạng thái đơn hàng sàn ở đầu hàm `createOrder`, tiếp tục cho chạy qua logic ánh xạ kho (`MarketWarehouse`), ánh xạ sản phẩm (`MarketProduct`) và tạo đơn hệ thống.
- **Hậu quả**:
  1. Tạo đơn rác với trạng thái CANCELED vào cơ sở dữ liệu hệ thống dù đơn đã bị hủy từ trước khi đồng bộ.
  2. Ghi nhận các bản ghi lỗi thiếu kho/sản phẩm vào `marketOrderMissingRepository` đối với các đơn đã hủy trên sàn, làm ô nhiễm danh sách "Đơn hàng thiếu thông tin" trên Admin Portal khiến nhân viên vận hành hoang mang và bấm đồng bộ lại liên tục bị lỗi.
- **Phòng ngừa**:
  1. Đặt Guard kiểm tra trạng thái ngay sau khi lấy chi tiết đơn từ sàn (`getOrderDetail`): nếu status thuộc các trạng thái đã hủy (`CANCELLED`, `CANCELED`, `FAILED`) hoặc chưa thanh toán (`UNPAID`, `ON_HOLD`), lập tức log warn và ném ngoại lệ `ReturnErrorModel(SYSTEM_CODE.MARKET_ORDER_SKIPPED_BY_STATUS, { orderCode, status })`.
  2. Trong `syncOrderByCode`: Khi bắt lỗi `SYSTEM_CODE.MARKET_ORDER_SKIPPED_BY_STATUS`, cập nhật thông báo thân thiện trên `marketOrderMissingRepository`: `"Đơn {orderCode} đang ở trạng thái {status} trên sàn nên không đồng bộ"`.

## 37. Ánh Xạ Sản Phẩm Sàn Lệch Chuẩn Qua Model/Code Catalog Thay Vì `erpSku` (Broad Model/Code Catalog Fallback)
- **Anti-pattern**: Khi tìm kiếm sản phẩm từ SKU sàn, tự ý fallback so khớp với trường `model` hoặc `code` trong Catalog (`product.model === sku || product.code === sku`).
- **Hậu quả**:
  1. `model` hoặc `code` trong Catalog thường không phải là mã định danh ERP duy nhất (nhiều sản phẩm hoặc biến thể dùng chung mã model), dẫn đến việc khớp sai sản phẩm xuất kho hoặc sai pháp nhân quản lý.
  2. Khiến câu truy vấn `$or` nạp sản phẩm trở nên nặng nề (`$or: [{ model }, { erpSku }, { sku }, { code }]`), gây chậm truy vấn MongoDB và khó tối ưu hóa Index.
- **Phòng ngừa**:
  1. Tuân thủ mô hình 2 tầng chuẩn:
     - **Ưu tiên 1**: Tìm trong bảng mapping `MarketProduct` (cấu hình chủ đích từ Admin cho sàn), kiểm tra khớp pháp nhân (`isProductMatchLegalEntity`).
     - **Ưu tiên 2**: Fallback tìm trực tiếp trong Catalog **chỉ theo `erpSku`** duy nhất (`product.erpSku === normalizedSku || product.erpSku === item.sku`) và kiểm tra khớp pháp nhân.
  2. Tuyệt đối không fallback sang `model` hay `code`. Nếu SKU sàn khác `erpSku`, nhân viên vận hành bắt buộc phải cấu hình Bảng Mapping trên Admin Portal.
  3. Khi không tìm thấy sản phẩm hoặc vật tư đi kèm: ném ngay ngoại lệ `ReturnErrorModel(SYSTEM_CODE.MARKET_ORDER_PRODUCT_NOT_MAPPED, { orderCode, sku })` để dừng tạo đơn, không để đơn hàng bị tạo dở dang hoặc thiếu sản phẩm.

## 38. Dùng Pipe trong Angular Action Expression ((click) / (change))
- **Anti-pattern**: Gọi pipe của Angular (đặc biệt là `| translate`) trực tiếp bên trong biểu thức event binding, ví dụ: `(click)="openModal(getFieldLabel(change.field) + ' (' + ('attributeFrom' | translate) + ')', change.from)"`.
- **Hậu quả**: Angular Compiler văng lỗi biên dịch `NG5002: Parser Error: Cannot have a pipe in an action expression ... Unexpected token )`.
- **Phòng ngừa**: Tuyệt đối không dùng pipe bên trong action expressions. Ủy quyền việc nối chuỗi và dịch ngôn ngữ sang một helper method trong file TypeScript của component class, tiêm `TranslateService` và gọi `this.translate.instant('key')`.

## 39. Thiếu TranslateModule Import trong Shared UI Module Độc Lập
- **Anti-pattern**: Tạo một module feature hoặc shared component riêng biệt (ví dụ: `DocumentVersionHistoryModule`) có template HTML dùng `{{ 'key' | translate }}` nhưng quên khai báo `TranslateModule` trong mảng `imports: [...]` của chính module đó.
- **Hậu quả**: Angular Compiler văng lỗi `NG8004: No pipe found with name 'translate'`.
- **Phòng ngừa**: Mọi module độc lập khai báo các component có sử dụng pipe translate bắt buộc phải import rõ ràng `TranslateModule` từ `@ngx-translate/core`.

## 40. Gom Cụm Version (Coalescing) Bừa Bãi Làm Mất Vết Kiểm Toán Nhạy Cảm
- **Anti-pattern**: Áp dụng cơ chế Time-Window Coalescing 3 giây một cách máy móc cho mọi bản ghi cập nhật mà không kiểm tra độ nhạy cảm của các trường dữ liệu bị thay đổi.
- **Hậu quả**: Khi người dùng hoặc bot cập nhật các trường trọng yếu (như thay đổi `status` đơn hàng/phiếu kho, đổi `totalAmount`, `codAmount`, hoặc sửa `totalQuantity` / `products`) và liền sau đó có một tác vụ phụ (như ghi chú hoặc cập nhật timestamp) xảy ra trong vòng 3000ms, bản ghi version quan trọng trước đó bị ghi đè và toàn bộ vết snapshot/diff lịch sử bị xóa sổ vĩnh viễn khỏi audit log.
- **Phòng ngừa**: Khai báo một tập hợp `CRITICAL_AUDIT_FIELDS` (`status`, `paymentStatus`, `totalAmount`, `paidAmount`, `codAmount`, `shippingFee`, `discountAmount`, `totalQuantity`, `products`, `services`, `warehouseId`). Nếu bất kỳ thay đổi nào chạm vào các trường này, lập tức **bypass coalescing** và tạo một bản ghi version mới bất biến.

## 41. Instance AsyncLocalStorage trong NestJS Hybrid Singleton Services
- **Anti-pattern**: Khai báo `asyncLocalStorage` là một instance property (`private asyncLocalStorage = new AsyncLocalStorage()`) trong một service `@Injectable()` của NestJS mà service đó lại cung cấp accessor static singleton `getInstance()`.
- **Hậu quả**: Middleware ghi auth/request context vào DI instance, nhưng các external helper, subscriber hoặc mongoose plugin gọi `AuthenticateContextService.getInstance().getContext()` lại nhận về `undefined` do truy cập vào một vùng nhớ cô lập khác.
- **Phòng ngừa**: Khai báo thuộc tính lưu trữ là tĩnh: `private static readonly asyncLocalStorage = new AsyncLocalStorage<AuthContext>()`. Điều này đảm bảo toàn bộ các lời gọi trong tiến trình Node.js đều chia sẻ chung một vùng nhớ context duy nhất.

## 42. Query Replay Engine Thiếu Bộ Lọc Snapshot Trung Gian
- **Anti-pattern**: Truy vấn các thay đổi vi sai trung gian trong `findDeltasBetween(originalId, afterId, upToId)` chỉ bằng điều kiện biên ID (`_id: { $gt: afterId, $lte: upToId }`) mà không lọc `{ versionType: DocumentVersionType.DELTA }`.
- **Hậu quả**: Nếu có một bản ghi mốc `SNAPSHOT` tồn tại xen giữa `afterId` và `upToId`, Replay Engine sẽ coi nhầm bản ghi snapshot đầy đủ này là một bản vá vi sai, áp sai các thuộc tính và làm sai lệch hoàn toàn trạng thái chứng từ được tái tạo.
- **Phòng ngừa**: Bắt buộc thêm điều kiện `{ versionType: DocumentVersionType.DELTA }` trong câu truy vấn của Replay Engine.

## 43. Không Await EventEmitter & Lock Fail-Open Gây Đảo Lộn Version
- **Anti-pattern**: Bắn sự kiện ghi version qua `this.eventEmitter.emit(...)` mà không có `await` từ Mongoose subscriber, kết hợp với hàm bọc lock phân tán `withVersionLock` cho phép chạy "fail-open" (vẫn thực thi task ghi version ngay cả khi không lấy được Redis lock).
- **Hậu quả**: Khi có nhiều cập nhật đồng thời trong vài mili-giây (như webhook bắn dồn dập, cron batch sync, nhiều người cùng sửa), các handler bất đồng bộ chạy song song không theo thứ tự. Chúng cùng đọc một snapshot gốc, tính toán vi sai lộn xộn và ghi đè `versionIndex` sai thứ tự, làm hỏng toàn bộ audit trail.
- **Phòng ngừa**: Luôn sử dụng `await this.eventEmitter.emitAsync(...)` trong subscriber. Triệt tiêu hoàn toàn chế độ fail-open trong `withVersionLock` bằng cơ chế exponential backoff retry (20 lần x 50ms) và ghi log cảnh báo `logger.warn` hoặc đẩy queue xử lý bù thay vì nuốt lỗi âm thầm.

## 44. Replay Engine Gán Undefined Thay Vì Gọi Delete
- **Anti-pattern**: Khi một thuộc tính bị xóa khỏi document trong phiên bản mới, tính toán diff dạng `{ field, from: '...', to: undefined }` và áp dụng trong quá trình replay bằng phép gán `baseDoc[field] = change.to`.
- **Hậu quả**: Trong JavaScript, gán một thuộc tính thành `undefined` thì khóa đó vẫn tồn tại trong object (`field in baseDoc === true`). Khi object tái tạo được serialize sang JSON hoặc chuyển thành Mongoose Document, trường đã xóa không thực sự biến mất, khiến dữ liệu lịch sử hiển thị sai lệch.
- **Phòng ngừa**: Đánh dấu rõ ràng trường bị xóa với cờ `isDeleted?: boolean` trong model thay đổi. Khi replay, nếu `change.isDeleted === true || change.to === undefined`, bắt buộc thực thi toán tử `delete baseDoc[field]`.

## 45. Mongoose Schema Defaults Ghi Đè Dữ Liệu Lịch Sử Tái Tạo
- **Anti-pattern**: Spread toàn bộ thuộc tính của Mongoose Document lên object tái tạo lịch sử trong API chi tiết: `{ ...reconstructed, ...historyDoc }`.
- **Hậu quả**: Mongoose Model tự động điền các giá trị mặc định của schema (như `status = 'WAITING'`, mảng rỗng `products: []`, default booleans) vào bản ghi version truy vấn được. Việc spread `historyDoc` đè lên `reconstructed` sẽ ghi đè các giá trị mặc định vô nghĩa lên dữ liệu lịch sử chuẩn xác đã được tái tạo.
- **Phòng ngừa**: Chỉ trích xuất đúng các trường metadata định danh (`_id`, `versionIndex`, `versionType`, `changes`, `changeAction`, `createdAt`, `creator`) để spread lên object tái tạo: `{ ...reconstructed, ...historyMetadata, _id: history._id, snapshot: reconstructed }`.

## 46. Trải Phẳng Trùng Lặp ở Top-Level Bản Ghi Snapshot
- **Anti-pattern**: Spread toàn bộ thực thể nghiệp vụ `...newDoc` ra tầng top-level của bản ghi version trong khi vẫn lưu trữ trường `snapshot: newDoc`.
- **Hậu quả**: Dung lượng bản ghi BSON bị nhân đôi (2x payload), làm phình đĩa cứng và tăng tải RAM khi query lịch sử. Đồng thời, thiếu compound index `{ originalId: 1, _id: -1 }` khiến query trên bảng lịch sử hàng triệu dòng bị `COLLSCAN`.
- **Phòng ngừa**: Tầng top-level của bản ghi snapshot chỉ lưu các trường định danh và index (`_id`, `originalId`, `versionIndex`, `versionType`, `code`, `status`, `deliveryUnit`, `totalAmount`). Toàn bộ chi tiết nghiệp vụ nằm trong field `snapshot`. Bắt buộc đánh compound index `{ originalId: 1, _id: -1 }` và dùng `.select('changes versionIndex versionType isDeleted')` khi query delta replay.

## 47. Thiếu Trường Critical Đặc Thù Kho Vận Trong Coalescing Engine
- **Anti-pattern**: Chỉ dựa vào một danh sách tĩnh các trường nhạy cảm của đơn hàng (`status`, `totalAmount`) cho toàn bộ các domain nghiệp vụ trong hệ thống.
- **Hậu quả**: Trong vận hành kho bãi, các thao tác nhạy cảm như quét mã IMEI (`imeis`), số seri (`serials`), số lượng nhận thực tế (`productActualQuantity`, `quantityReceived`) bị gom cụm trong cửa sổ 3 giây và ghi đè mất, phá hủy khả năng kiểm toán của quy trình quét mã vạch và xác nhận nhập/xuất kho.
- **Phòng ngừa**: Hỗ trợ tham số cấu hình `customCriticalFields` từ emit-event của từng domain. Hợp nhất chúng với các trường critical cơ bản để tự động bypass coalescing mỗi khi có biến động trên các trường kho vận/tài chính nhạy cảm.

## 48. Bẫy Kế Thừa Ràng Buộc Required trên Schema Version/Audit
- **Anti-pattern**: Kế thừa trực tiếp từ một model nghiệp vụ gốc có các trường `@Prop({ required: true })` (như `code`, `warehouseId`, `shippingAddress`, `userId`) vào Model Version/Audit mà không giải phóng các ràng buộc `required` trong schema version.
- **Hậu quả**: Mongoose ném lỗi `ValidationError: Path '...' is required` khi lưu các bản ghi vi sai `DELTA` (chỉ chứa mảng thay đổi) hoặc bản ghi `SNAPSHOT` (các trường chi tiết đã được đóng gói trong trường `snapshot`). Luồng ghi lịch sử phiên bản bị crash hoặc âm thầm thất bại, khiến collection lịch sử bị rỗng.
- **Phòng ngừa**: Luôn duyệt qua toàn bộ schema và gỡ bỏ ràng buộc required kế thừa:
  ```typescript
  VersionSchema.eachPath((pathname, schematype) => {
    if (pathname !== 'originalId' && pathname !== '_id') {
      schematype.required(false);
    }
  });
  ```

## 49. Quên Nhân Hệ Số Số Lượng Thành Phần Khi Bóc Tách Combo (Missing Component Product Quantity Multiplier)
- **Anti-pattern**: Khi bóc tách đơn hàng có sản phẩm combo (`componentProductStatus === true`) sang danh sách sản phẩm thành phần (trong giỏ hàng, đơn hàng storefront, đơn hàng admin, hoặc khi kéo đơn từ sàn Shopee/Lazada/TikTok), ngầm định mỗi combo chỉ chứa 1 sản phẩm con và chỉ lấy theo số lượng combo cha (`p.quantity` hoặc `item.quantity_purchased`).
- **Hậu quả**: Khi một combo được cấu hình chứa nhiều hơn 1 sản phẩm thành phần (ví dụ: combo bếp từ tặng kèm 2 nồi inox), đơn hàng bóc tách bị thiếu số lượng sản phẩm con. Kho WMS chỉ xuất 1 sản phẩm con thay vì 2, gây thất thoát hoặc sai lệch tồn kho nghiêm trọng, tính sai giá net (`netPrice`) và doanh thu.
- **Phòng ngừa**:
  1. Trong `core`, chuẩn hóa `ComponentProductModel.quantity` là trường bắt buộc (`required: true`, `@IsInt()`, `@Min(1)`).
  2. Ở mọi tầng xử lý đơn hàng và giỏ hàng, số lượng sản phẩm con bắt buộc tính theo công thức:
     `componentQuantity = parentQuantity * (cp.quantity || 1)`
  3. Luôn duy trì fallback `(cp.quantity || 1)` để bảo vệ tính tương thích ngược với dữ liệu cũ trong MongoDB chưa có trường `quantity`.
  4. Trên UI Admin, khi thay đổi số lượng combo cha, bắt buộc tự động nhân và đồng bộ số lượng các dòng sản phẩm con (`syncComponentQuantities`).

## 50. Đẩy Đơn Sang Vận Chuyển Trên Sàn Không Qua Tiền Kiểm & Bỏ Sót Đơn Tách Kiện (Unchecked Irreversible Sàn Dispatch & Multi-package Blindness)
- **Anti-pattern**: Gọi trực tiếp API đổi trạng thái giao hàng trên sàn TMĐT (`POST /api/v2/logistics/ship_order` với `non_integrated`) mà không có API tiền kiểm tra (pre-flight check) hoặc không kiểm tra lại ngay trước khi thực thi; không kiểm tra toàn bộ kiện hàng dẫn đến đẩy nhầm đơn do sàn/ĐVVC liên kết giao; cố tình đẩy đơn đã bị tách nhiều kiện (`package_list.length > 1`) bằng API đơn lẻ theo `order_sn`.
- **Hậu quả**: Thao tác xác nhận giao vận trên sàn TMĐT là **bất khả hoàn tác (irreversible)**. Đơn của ĐVVC tích hợp (SPX, GHN) bị đẩy sai mã vận đơn nội bộ khiến hành trình giao hàng bị gãy; đơn nhiều kiện bị lỗi kẹt trạng thái trên sàn; nếu bước sync ngược về nội bộ gặp lỗi mạng tạm thời mà ném HTTP 500 sẽ khiến nhân viên vận hành tưởng lỗi và bấm gọi lại nhiều lần gây spam API sàn.
- **Phòng ngừa**:
  1. Thiết kế theo pattern 2 pha: Endpoint `GET .../check` (Read-only pre-flight inspection) và `POST .../to-shipped` (Execute có re-check tức thì trước khi gọi Shopee API).
  2. Đặt Cổng kiểm tra (Quality Gate) nghiêm ngặt: Đơn nội bộ phải ở trạng thái hợp lệ (`CONFIRMED`, `PROCESSING`, `SHIPPING`); trạng thái trên sàn phải là `READY_TO_SHIP` hoặc `RETRY_SHIP`; 100% kiện hàng (`packages.every(...)`) phải thuộc kênh người bán tự vận chuyển (`59000`, `59999`); và chặn triệt để đơn tách kiện (`packageCount > 1`).
  3. Chuẩn hóa mã vận đơn (`trackingNumber`) theo mã đơn nội bộ Cnow (`order.code`).
  4. Ghi nhận audit log đầy đủ vào `MarketLogRepository` kèm thông tin actor, request, response và execution time.
  5. Nếu sàn đã phản hồi nhận lệnh thành công, bước đồng bộ lại dữ liệu nội bộ nếu có lỗi mạng chỉ được ghi `logger.warn`, tuyệt đối không đánh fail toàn bộ request.

## 51. Bỏ Sót Metadata Giỏ Hàng, Bẫy Stale Validation Schema & Thiếu Auto-Scroll Viewport Centering (Cart Metadata Truncation & Stale Schema Trap)
- **Anti-pattern**: 
  1. *Backend*: Khi map dữ liệu sản phẩm giỏ hàng trong `shopping-cart.service.ts`, sử dụng `pick(product, [...])` nhưng bỏ sót các trường phân loại (`type`, `productType`, `licenseKey`) và thiếu khai báo trong DTO response.
  2. *Frontend*: Khi validate điều kiện phụ thuộc vào sản phẩm trong giỏ (như bắt buộc nhập email khi có License Key):
     - Chỉ tin tưởng dữ liệu đồng bộ từ `cart.products` mà không có cơ chế fallback truy vấn Catalog API kèm bộ nhớ đệm cache (`productTypeCache`), khiến client bị mù loại sản phẩm khi backend chưa kịp cập nhật hoặc chưa deploy đồng thời.
     - Khởi tạo `validationSchema` trong Formik mà không bọc `useMemo` kèm dependency biến động (`hasLicenseKey`), hoặc không kích hoạt lại `formik.validateForm()` khi state điều kiện chuyển sang `true`, dẫn đến Formik giữ schema cũ và bỏ qua validation khi bấm nút submit.
     - Khi bấm nút Đặt hàng mà form có lỗi ở phần trên nằm ngoài tầm nhìn, không có cơ chế tự động cuộn (auto-scroll) và focus vào ô input bị lỗi, khiến người dùng không biết form bị lỗi gì và tưởng hệ thống bị đơ.
- **Hậu quả**: Khách đặt hàng sản phẩm phần mềm bản quyền (License Key) nhưng không nhập email; đơn hàng vẫn tạo thành công mà thiếu email gửi key, phát sinh khiếu nại khách hàng nghiêm trọng; tỷ lệ rớt đơn (drop-off) tăng cao do người dùng bấm nút Đặt hàng mà không thấy phản hồi trực quan trên màn hình.
- **Phòng ngừa**:
  1. **Contract Parity**: Đồng bộ trường `type` xuyên suốt từ Catalog Model $\rightarrow$ Shopping Cart Service `pick(...)` $\rightarrow$ `CartProductResponse` DTO.
  2. **Phòng Thủ Đa Tầng (Multi-Tier Defense)**: Client kết hợp Sync Check (từ `cart.products`) + Async Fallback (qua Catalog API `api/product/:id`) + Bộ nhớ đệm `productTypeCache = new Map<string, string>()` để chống N+1 API calls.
  3. **Schema Reactivity**: Bắt buộc `useMemo(() => schema({ hasLicenseKey }), [hasLicenseKey])` và hook `useEffect(() => { if (hasLicenseKey && isSubmitted) formik.validateForm(); }, [hasLicenseKey, isSubmitted])`.
  4. **Auto-Scroll & Focus Viewport Centering**: Gán ID DOM duy nhất (`id="checkout-email-input"`), tự động cuộn `scrollIntoView({ behavior: 'smooth', block: 'center' })` và focus vào input khi submit có lỗi validation (áp dụng cả kênh chủ động `onSubmitFn` và kênh thụ động qua `useEffect` theo dõi `[isSubmitted, formik.submitCount]`).

## 52. Thiếu Null Guard Khi Phân Giải Voucher Nhập Tay & Không Fallback Cho Order Coupon Gây Crash Giỏ Hàng HTTP 500 (Unchecked Manual Coupon Resolution Crash)
- **Anti-pattern**: 
  Trong `CouponService` (`ecom-ecommerce`):
  1. Khi người dùng gửi lên mã voucher nhập tay (raw code) chưa có `targetId` (dạng `?coupon=RAW_CODE`), hệ thống dùng `coupons.find(...)` trên danh sách voucher đang active/khả dụng để tìm voucher gốc, nhưng không có null guard `if (!originalCoupon)`. Nếu mã không tồn tại, hết hạn, hoặc không thuộc chiến dịch, `originalCoupon` là `undefined` $\rightarrow$ việc đọc `originalCoupon.target` ngay sau đó quăng `TypeError: Cannot read properties of undefined (reading 'target')`.
  2. Trong nhánh xử lý `couponApplyForOrder`, khi lọc voucher theo `e.targetId === ORDER_COUPON_KEY`, hệ thống gọi `coupons.find(...)` để lấy `couponObject`. Nếu mã gửi lên không nằm trong danh sách `coupons` khả dụng, `couponObject` là `undefined` $\rightarrow$ lệnh `couponObject._id.toString()` văng ngoại lệ `TypeError: Cannot read properties of undefined (reading '_id')`.
- **Hậu quả**: Toàn bộ endpoint `GET /user/api/shopping-cart` bị crash HTTP 500 Internal Server Error. Khách hàng nhập thử voucher lạ hoặc mã hết hạn thì cả giỏ hàng bị đơ/trắng trang thay vì chỉ hiển thị thông báo "Mã không hợp lệ".
- **Phòng ngừa**:
  1. **Reducer Null Guard**: Tại vòng lặp `couponCodes.reduce`, bắt buộc kiểm tra:
     ```typescript
     const originalCoupon = coupons.find((c) => c.code === cur.couponCode || c.codes.includes(cur.couponCode));
     if (!originalCoupon) {
       return [...acc, cur];
     }
     ```
  2. **Order Coupon Fallback**: Tại nhánh `couponApplyForOrder`, nếu `!couponObject`, bắt buộc truy vấn fallback từ `couponRepository.find({ code: coupon.couponCode })` và trả về kết quả lỗi nghiệp vụ êm đẹp:
     ```typescript
     if (!couponObject) {
       const couponData = await this.couponRepository.find({ code: coupon.couponCode });
       return {
         coupon: { ...coupon, ...pick(couponData, [...]) } as CouponResponse,
         value: 0,
         mes: this.i18n.translate(`${this.appCodeJsonFilePath}.${SYSTEM_CODE.COUPON_INVALID}`, { lang: this.lang }),
       };
     }
     ```
  3. API luôn trả về HTTP 200 kèm mảng lỗi `mes` rõ ràng để frontend hiển thị thông báo lỗi thân thiện.

## 53. Bẫy Đóng Modal Khi Nhập Voucher, Ô Nhiễm Pre-flight & Xóa Nhầm Giỏ Hàng Tại Ô Input (Voucher Modal Premature Close, Contaminated Pre-flight & Input Clear Trap)
- **Anti-pattern**: 
  1. *Ô nhiễm Pre-flight*: Khi người dùng nhập mã voucher tay trong popup/modal, frontend gửi toàn bộ các mã đang được chọn (`stagedSelected`) kèm mã mới lên API giỏ hàng. Nếu một trong các mã cũ xung đột hoặc mã mới có lỗi, toàn bộ request bị hỏng hoặc lây nhiễm lỗi chéo sang các voucher đang hợp lệ.
  2. *Bẫy đóng Modal sớm (Premature Close)*: Ngay sau khi nhập mã tay hoặc click áp dụng, frontend tự động đóng modal/popup và commit giỏ hàng, khiến người dùng mất ngữ cảnh, không biết mã vừa nhập có được tick chọn hay không và không thể chọn tiếp các voucher khác.
  3. *Bẫy Xóa Nhầm Giỏ Hàng (Input Clear Trap)*: Nút xóa `[x]` bên trong ô nhập mã voucher lại gọi hàm xóa toàn bộ voucher trên giỏ hàng (`clearCoupon` $\rightarrow$ `setCouponApply([])` $\rightarrow$ `fetchCart({ coupon: [] })`), khiến khách hàng chỉ muốn xóa ký tự gõ sai lại bị mất sạch toàn bộ voucher đã áp dụng trước đó.
  4. *Thiếu Staging 2 Pha*: Chọn/bỏ chọn thẻ voucher lập tức gọi API mutate giỏ hàng; khi người dùng bấm nút `[X]` đóng modal thì các thay đổi dở dang không được hoàn tác (không có Safe Revert).
- **Hậu quả**: Trải nghiệm voucher cực kỳ gián đoạn, ức chế; khách hàng bị mất voucher đang dùng khi muốn sửa mã; tỷ lệ drop-off tăng cao.
- **Phòng ngừa**:
  1. **Pre-flight Cô Lập (Isolated Pre-flight Validation)**: Khi người dùng nhập mã tay `rawCode`, chỉ gửi duy nhất `params.append('coupon', rawCode)` lên `api/shopping-cart` để thẩm định tính hợp lệ và lấy metadata. Không gửi kèm các mã cũ trong `stagedSelected`.
  2. **Smart Override Engine**: 
     - Nhập/chọn mã đơn hàng: ghi đè mã đơn hàng cũ trong `stagedSelected`, giữ nguyên mã sản phẩm.
     - Nhập/chọn mã sản phẩm: ghi đè mã cũ của chính các sản phẩm thỏa mãn điều kiện, giữ mã đơn hàng và sản phẩm khác.
  3. **Không Tự Ý Đóng Modal**: Khi nhập mã tay thành công, inject thẻ vào `manualVouchers`, hiển thị thẻ trực quan trong danh sách với dấu check xanh và tiếp tục giữ mở modal cho khách hàng thao tác.
  4. **Staging 2 Pha & Safe Revert**:
     - `stagedSelected` quản lý trạng thái tạm trong modal.
     - Đóng `[X]` hoặc click backdrop: Revert về trạng thái thực tế của giỏ hàng (`appliedSelected`).
     - Bấm nút "XÁC NHẬN": Commit `stagedSelected` ra ngoài giỏ hàng bằng `fetchCart({ coupon: stagedSelected })`.
  5. **Tách Biệt Nút Xóa Input**: Nút `[x]` trong ô input chỉ gọi `clearInputCoupon()` (xóa text và reset lỗi input), tuyệt đối không can thiệp vào `voucherApply` hay gọi API giỏ hàng.

## 54. Bẫy Mã Hóa Lai Sai Byte Offset, Quên Ghép Chuỗi Ký Số & Ghi Đè Logic Cổng Thanh Toán Cũ (Banking Hybrid Encryption, Signature Format Trap & Payment Legacy Overwrite)
- **Anti-pattern**: 
  1. *Lỗi Byte Offset trong Hybrid Crypto*: Khi giao tiếp với cổng thanh toán ngân hàng (Techcombank OneMount Ecom-Gateway dùng chuẩn `RSA_AES256`), không tuân thủ nghiêm ngặt quy cách đóng gói và bóc tách nhị phân `encryptedKey (256B) + iv (16B) + encryptedData (NB) + tag (16B)`. Việc cắt sai offset Buffer hoặc truyền sai padding (ví dụ dùng OAEP thay vì `RSA_PKCS1_PADDING`) khiến ngân hàng trả về lỗi `5001002 (Decryption data failed)`.
  2. *Bẫy Chuỗi Ký Số Response (Signature Format Trap)*: Ngân hàng quy định định dạng chuỗi ký số trong Header Response (Inquiry, Refund, Retrieve) là chuỗi ghép 4 trường: `{Merchant-Code}:{Request-ID}:{X-Timestamp}:{body}` (chuẩn v1.2.3). Nếu phía Merchant chỉ verify trên chuỗi `{body}` như request thông thường, chữ ký số sẽ luôn bị từ chối với lỗi `5001003 (Verify signature failed)`.
  3. *Ghi Đè Logic Cũ Gây Hồi Quy (Legacy Overwrite Crash)*: Khi tích hợp cổng thanh toán mới, lập trình viên sửa hoặc ghi đè trực tiếp vào các service thanh toán đang vận hành (như đè lên `TcbPaymentService` đang xử lý Virtual Account PayLink hoặc `TcbService` đang đối soát SFTP PGP / CyberSource), gây gián đoạn toàn bộ dòng tiền và giao dịch thanh toán hiện hữu của hệ sinh thái.
  4. *Xử lý Webhook thiếu Idempotency & Sai Định Dạng Response*: Endpoint Callback không dùng Redis Distributed Lock `SET NX PX` trên `transaction_id`, dẫn đến race condition khi ngân hàng retry callback; hoặc không trả về đúng định dạng JSON `{"meta": {"code": 200000, "message": "OK"}}` khiến cổng thanh toán kích hoạt retry storm gây quá tải hàng đợi.
- **Hậu quả**: Toàn bộ luồng thanh toán trực tuyến bị gián đoạn; ngân hàng từ chối giao dịch hoặc liên tục gửi webhook retry; hệ thống có thể bị crash, mất vết đối soát hoặc tạo đơn trùng lặp.
- **Phòng ngừa**:
  1. **Chuẩn Hóa Crypto Helper Tập Trung**: Triển khai `TcbCryptoHelper` riêng biệt, cố định hằng số độ dài `RSA_KEY_SIZE = 256`, `IV_LENGTH = 16`, `TAG_LENGTH = 16` và dùng đúng padding `crypto.constants.RSA_PKCS1_PADDING`.
  2. **Ghép Chuỗi Ký Số Đúng Quy Chuẩn Đa Định Dạng**:
     - Request gửi đi & Callback nhận về: Ký/verify trên `JSON.stringify(body)`.
     - Response TCB trả về (Inquiry, Refund...): Bắt buộc ghép đúng chuỗi `{Merchant-Code}:{Request-ID}:{X-Timestamp}:{body}` trước khi verify.
  3. **Zero Cross-System Disruption (Tách Module Mới)**:
     - Tạo module mới `TcbEcomService` trong `ecom-finance/src/modules/tcb-ecom/`, giữ nguyên 100% logic của `TcbPaymentService` (Virtual Account) và `TcbService` (SFTP đối soát).
  4. **Idempotency Lock & Standard Acknowledgment**:
     - Bọc webhook callback bằng Redis Distributed Lock `lock:tcb-callback:${transaction_id}` (TTL 30s) có `finally { await releaseLock(); }`.
     - Kiểm tra trạng thái giao dịch trước khi cập nhật.
     - Luôn phản hồi HTTP 200 kèm `{"meta": {"code": 200000, "message": "OK"}}`.

## 55. Mất Voucher Do Ràng Buộc Đăng Nhập Client, Reset Router Effect & Rò Rỉ Voucher Nhập Tay Chưa Xác Nhận (Guest Checkout Voucher Drop, Router Effect Wipe & Unconfirmed Voucher Leak)
- **Anti-pattern**: 
  1. *Mất Voucher Khách Vãng Lai (Guest Checkout Voucher Drop)*: Trong `CartContainer.ts`, đặt điều kiện kiểm tra `if (!token) setCouponApply([])`. Khi khách hàng mua sắm không đăng nhập tài khoản (Guest Checkout), dù đã áp dụng voucher thành công nhưng mỗi khi container re-render hoặc kiểm tra auth thì toàn bộ voucher bị xóa sạch về mảng rỗng `[]`.
  2. *Xóa Sạch Voucher Khi Chuyển Trang / Re-evaluate Route (Router Effect Wipe)*: Trong `cart.tsx`, đặt `setVoucherApply([])` bên trong `useEffect([router])`. Mỗi khi route re-evaluate hoặc query params thay đổi (chẳng hạn khi chuyển đổi phương thức nhận hàng `shippingMethod`, chọn kho/chi nhánh, hoặc refresh router), voucher lưu trữ trong `localStorage` bị xóa trắng.
  3. *Rò Rỉ Voucher Nhập Tay Chưa Xác Nhận (Unconfirmed Manual Voucher Leak)*: Trong Modal / Drawer Voucher (`ModalVoucherList.tsx` / `FormDiscount.tsx`), khi người dùng nhập mã tay và click "Áp dụng" (pre-flight thành công), mã được đưa vào state `manualVouchers`. Nhưng khi người dùng đóng popup bằng nút `[X]` hoặc click backdrop mà KHÔNG bấm "Xác nhận", frontend không hoàn nguyên `manualVouchers`. Khi mở lại popup, mã vừa nhập vẫn hiển thị trong danh sách như thể đã áp dụng hợp lệ.
  4. *Gửi Payload Đơn Hàng Thiếu Phòng Thủ 3 Tầng (Payload Single-State Vulnerability)*: Khi submit đơn hàng `POST /user/api/order`, payload chỉ lấy trực tiếp `coupon: (couponApply.length > 0 && couponApply) || []` từ một state RAM duy nhất. Nếu state này bị desync do router effect hoặc auth guard, hệ thống gửi `coupon: []` lên server, khiến đơn hàng mất hoàn toàn tiền giảm giá của voucher.
  5. *Lỗi Đóng Gói Next.js 13 Do swcMinify: false*: Cấu hình `swcMinify: false` trong `next.config.js` khiến Terser minifier không phân giải được vendor chunks của `@headlessui/react`, ném lỗi `Cannot find module './chunks/vendor-chunks/@headlessui.js'` làm hỏng quá trình build production.
- **Hậu quả**: Khách hàng áp dụng mã giảm giá thành công nhưng khi tạo đơn hàng lại bị tính nguyên giá gốc không có giảm giá; voucher nhập tay chưa chốt bị rò rỉ vào danh sách hiển thị; build production storefront bị gián đoạn.
- **Phòng ngừa**:
  1. **Loại bỏ Auth Guard trên Voucher Client**: Cho phép cả khách vãng lai và người dùng đăng nhập lưu trữ và áp dụng voucher bình thường; chỉ kiểm tra token ở backend nếu voucher đó là voucher cá nhân hóa.
  2. **Loại bỏ `setVoucherApply([])` trong Router Effect**: Bảo toàn voucher trong `localStorage` xuyên suốt chu trình thanh toán; chỉ xóa voucher khi đơn hàng đã được tạo thành công (`pushPurchaseEvent` $\rightarrow$ clear).
  3. **Cơ Chế Staging 2 Pha Cho Voucher Nhập Tay (`committedManualVouchers`)**:
     - Duy trì `committedManualVouchers` đại diện cho các mã nhập tay đã được cam kết bằng nút "Xác nhận".
     - Khi mở popup hoặc đóng popup không xác nhận (`handleCloseModal` / `popupClose`), luôn hoàn nguyên `manualVouchers` về `committedManualVouchers`.
     - Chỉ khi người dùng bấm nút "Xác nhận", `setCommittedManualVouchers(manualVouchers)` mới lưu lại và đồng bộ sang giỏ hàng.
  4. **Phòng Vệ 3 Tầng (`activeCoupons`)**:
     $$\text{activeCoupons} = \text{couponApply (RAM)} \parallel \text{voucherApply (LocalStorage)} \parallel \text{validCartCoupons (Server Data)}$$
     Dùng `activeCoupons` cho tham số `fetchCart`, payload tạo đơn hàng, tracking GTM và component địa chỉ giao hàng.
  5. **Bật SWC Minifier trên Next.js 13**: Xóa `swcMinify: false` trong `next.config.js`, để mặc định SWC compiler xử lý đóng gói và nén mã nguồn an toàn.

## 56. Phân Mảnh Dữ Liệu Tĩnh Master Data Ở Client, Lãng Phí Băng Thông Tải Dữ Liệu Sớm & Lỗi Lặp URL Prefix Gateway (Client Master Data Bloat, Premature Eager Fetch & Gateway URL Double Prefix)
- **Anti-pattern**:
  1. *Lỗi Lặp URL Prefix Gateway (Gateway URL Double Prefix)*: Biến môi trường API trong Storefront (`NEXT_PUBLIC_ECOMMERCE_API_URL`) đã có sẵn tiền tố dịch vụ `/user` (ví dụ `https://ecommerce.beta.pico.vn/user`). Frontend gọi `api('user/api/<resource>')` dẫn đến Axios nối thành `https://ecommerce.beta.pico.vn/user/user/api/<resource>` gây HTTP 404 Not Found âm thầm.
  2. *Phân Mảnh Dữ Liệu Tĩnh Master Data Ở Client (Client Master Data Bloat & Drift)*: Đưa trực tiếp danh mục dữ liệu lớn (như danh sách 250 quốc gia, mã tiền tệ, danh mục thuế) dạng hằng số tĩnh (`const COUNTRIES = [...]`) vào mã nguồn Frontend thay vì lấy từ Backend API. Gây tăng kích thước bundle của tất cả client và gây lệch dữ liệu (data drift) khi backend cập nhật chuẩn mới.
  3. *Lãng Phí Băng Thông Tải Dữ Liệu Khi Chưa Kích Hoạt (Premature Eager Fetch)*: Gọi API lấy dữ liệu bổ trợ ngay trong `useEffect([], [])` khi component Checkout vừa mount, trong khi tính năng đó (ví dụ: Xuất hóa đơn hoàn thuế GTGT cho khách nước ngoài) chỉ chiếm < 1% nhu cầu người dùng. Gây lãng phí băng thông và làm chậm chỉ số tương tác (INP/LCP).
  4. *Rủi Ro Database Trắng Khi Deploy / Khởi Động Không Tự Phục Hồi (Fragile Container Init Seeding)*: Backend chỉ nạp dữ liệu master data 1 lần duy nhất trong `onModuleInit`. Nếu kết nối DB lúc khởi động container bị chậm hoặc lỗi mạng, lệnh seed bị nuốt trong khối `catch`, khiến database vĩnh viễn rỗng dữ liệu và các API query trả về mảng rỗng `[]` mà không có cơ chế tự phục hồi.
- **Hậu quả**: Frontend bị lỗi 404 do URL ghép sai; bundle FE phình to; người dùng mở checkout bị tải request thừa; dropdown quốc gia trên môi trường staging/beta bị rỗng do database chưa có dữ liệu.
- **Phòng ngừa**:
  1. **Chuẩn Hóa Đường Dẫn Microservices Gateway**:
     ```typescript
     const base = process.env.NEXT_PUBLIC_ECOMMERCE_API_URL || ''
     const endpoint = base.endsWith('/user') ? 'api/<resource>' : 'user/api/<resource>'
     ```
  2. **Dữ Liệu Master Data 100% Từ Backend (No Client Bloat)**: Không nhúng danh sách tĩnh vào frontend; frontend chỉ định nghĩa TypeScript Interface và nhận dữ liệu qua API.
  3. **Lazy Fetch Khi Kích Hoạt (Lazy-Fetch-on-Trigger with In-Memory Cache)**:
     Chỉ kích hoạt gọi API master data khi người dùng thực sự tích chọn tính năng liên quan (`taxRefund`) và danh sách trong RAM còn rỗng (`countries.length === 0`).
  4. **Self-Healing Auto-Seed On-Demand Ở Backend**:
     Trong method `list()` của domain service, nếu kiểm tra `items.length === 0`, tự động kích hoạt `seedCountries()` nạp dữ liệu vào DB và trả về kết quả ngay cho client mà không phụ thuộc vào trạng thái khởi động ban đầu của container. Đồng thời cung cấp endpoint seed chủ động (`GET /user/api/countries/seed`, `POST /admin/api/countries/seed`).

## 57. Bẫy Checkbox Uncontrolled Với defaultChecked Trong Formik, Lỗi Date Picker Safari Mobile & Chuẩn Hóa Searchable Combobox Master Data (Uncontrolled Formik Checkbox Trap, iOS Safari Date Picker Desync & Searchable Combobox Standard)
- **Anti-pattern**:
  1. *Bẫy Checkbox Không Được Kiểm Soát (Uncontrolled Formik Checkbox Trap)*: Trong component checkbox dùng chung (ví dụ `FormCheckBoxSingle.tsx`), sử dụng thuộc tính `defaultChecked={checked}` thay vì `checked={checked}`. Khi Formik hoặc component cha cập nhật state ngược lại (ví dụ khi người dùng tick "Hóa đơn hoàn thuế" thì code chạy `formik.setFieldValue('vat', false)`), React reconciliation KHÔNG cập nhật thuộc tính DOM `.checked` của thẻ `<input type="checkbox">` do đây là uncontrolled input. Kết quả là pseudo-class `:checked` trong CSS (`.form-checkbox-input:checked + label:before`) tiếp tục active, khiến cả 2 ô checkbox loại trừ nhau (VAT và Hoàn thuế) cùng hiển thị dấu tick trên mobile, gây xung đột trạng thái dữ liệu và làm khách hàng hoang mang.
  2. *Lỗi Tương Thích & Mất Trọng Tâm Của Date Input Trên iOS Safari (iOS Safari Mobile Date Picker Desync)*: Trên trình duyệt WebKit / iOS Safari, thẻ `<input type="date">` có cách render nội tại khác biệt với Chromium: text bị căn giữa hoặc lệch vị trí, không hiển thị placeholder khi rỗng, và touch indicator (`webkit-calendar-picker-indicator`) bị thu nhỏ góc phải khiến người dùng bấm vào vùng input không mở được lịch chọn ngày.
  3. *Phân Mảnh & Giới Hạn Của Dropdown Quốc Gia / Quốc Tịch Lớn (Static Select Limit)*: Hiển thị danh mục hơn 200 quốc gia/quốc tịch bằng thẻ `<select>` tĩnh thuần túy trên mobile và desktop, khiến người dùng không thể gõ tìm kiếm nhanh, trải nghiệm cuộn tìm kiếm rất mất thời gian và dễ chọn nhầm.
- **Hậu quả**: Cả 2 checkbox loại trừ nhau cùng bị tick trên giao diện mobile; người dùng Safari mobile bấm vào input ngày cấp / ngày hết hạn hộ chiếu không mở được lịch hoặc hiển thị chữ đè lên placeholder; việc chọn quốc tịch từ danh sách hàng trăm nước gây ức chế và làm giảm tỷ lệ hoàn tất checkout.
- **Phòng ngừa**:
  1. **Bắt Buộc Dùng Controlled Checkbox Cho Form State**:
     - Trong mọi component Form Checkbox (`FormCheckBoxSingle.tsx`), BẮT BUỘC dùng `checked={Boolean(checked)}`.
     - CẤM dùng `defaultChecked` khi component được điều khiển bởi Formik, React Hook Form hoặc React state.
     - Trong callback `onChange`, luôn trích xuất giá trị boolean an toàn: `const nextVal = typeof e?.target?.checked === 'boolean' ? e.target.checked : !checked`.
  2. **Chuẩn Hóa CSS Input Date Tương Thích WebKit / iOS Safari**:
     - Bắt buộc khai báo các lớp CSS tiện ích:
       ```css
       /* Cố định chiều cao dòng và căn lề trái chữ trên WebKit */
       [&::-webkit-date-and-time-value]:min-h-[1.5em] [&::-webkit-date-and-time-value]:text-left
       /* Trải rộng touch target mở picker ra toàn bộ ô input */
       [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0
       /* Ẩn text rỗng nội tại khi chưa chọn ngày để không đè lên custom placeholder */
       !value && 'text-transparent [&::-webkit-date-and-time-value]:text-transparent'
       ```
     - Sử dụng custom placeholder tuyệt đối `absolute left-10 pointer-events-none select-none` để hiển thị nhất quán trên mọi nền tảng.
  3. **Chuẩn Hóa Searchable Nationality Combobox (`NationalityCombobox.tsx`)**:
     - Xây dựng combobox tìm kiếm thông minh: hỗ trợ tìm kiếm tiếng Việt có/không dấu (`NFD` normalization), tiếng Anh và mã quốc gia (ISO).
     - Hỗ trợ đầy đủ phím điều hướng (Arrow Up/Down, Enter chọn, Escape đóng), auto-scroll viewport tới phần tử đang highlight, click-outside listener và badge cờ/mã trực quan.

## 58. Bẫy Sai Lệch Remote URL Repo Con Trong Monorepo Đa Nguồn, Mất Đồng Bộ Nhánh Khi Dùng Symlink Nội Bộ & Rò Rỉ File Spec Vào Build CI/CD (Sub-repo Remote Drift, Monorepo Symlink Desync & CI/CD Spec Leak Trap)
- **Anti-pattern**:
  1. *Bẫy Sai Lệch Remote URL Repo Con (Sub-repo Remote Drift Trap)*: Khi clone hoặc làm việc trên các repository con trong hệ sinh thái Cnow (như `ecom-finance`), remote origin cấu hình nhầm tên namespace hoặc tên repo GitHub cũ (ví dụ: `ionahjsc/ecom-finance.git` thay vì `casper-store/cpc-finance.git`), khiến lệnh `git push` bị từ chối với lỗi `ERROR: Repository not found`. Việc không phát hiện sớm và chuẩn hóa remote URL trước khi đẩy mã nguồn gây ách tắc pipeline release và làm gián đoạn quy trình bàn giao.
  2. *Bẫy Mất Đồng Bộ Nhánh Trong Cấu Trúc Monorepo Symlink (Monorepo Symlink Branch Desync Trap)*: Trong workspace Cnow, các backend microservice (`ecom-finance`, `ecom-worker`, v.v.) liên kết với `@internal/core` thông qua symlink trực tiếp (`node_modules/@internal/core -> ../core`). Khi lập trình viên hoặc AI Agent checkout `core` về nhánh khác (hoặc nhánh cũ như `IO-4864`) trong khi các consumer service đang phát triển tính năng trên nhánh mới (`IO-4890`), toàn bộ các enum, model và DTO mới (ví dụ `PaymentGatewayLogModel`, `TechcombankServiceType`) lập tức biến mất khỏi symlink, dẫn đến hàng loạt lỗi biên dịch TypeScript (>80 errors) và làm tê liệt môi trường làm việc cục bộ.
  3. *Bẫy Rò Rỉ File Spec Test Vào CI/CD Microservice (CI/CD Spec Leak Trap)*: Các microservice backend (`ecom-finance`, `ecom-ecommerce`, v.v.) có cấu hình `tsconfig.build.json` loại trừ `**/*spec.ts` và không cài đặt hoặc chạy Jest trong pipeline build Docker production. Nếu tạo các file test `*.spec.ts` hoặc `*.test.ts` trực tiếp trong cây thư mục `src/` và đẩy lên Git, các công cụ linting hoặc step build nghiêm ngặt trong CI/CD có thể bị fail hoặc đóng gói nhầm mã nguồn kiểm thử vào production artifact.
- **Hậu quả**:
  - `git push` bị chặn hoàn toàn do sai repository namespace/path;
  - Quá trình phát triển và biên dịch cục bộ bị gãy vụn do symlink `core` bị lệch nhánh với consumer;
  - Pipeline CI/CD bị fail ngắt quãng do các file test không tương thích với build profile.
- **Phòng ngừa**:
  1. **Chuẩn Hóa Remote `origin` Trên GitLab `gitlab.coreventure.vn` Cho Toàn Bộ 3 Tầng (Frontend / Admin / Backend)**: Trước khi push/merge môi trường, kiểm tra `git remote -v`. Toàn bộ các repo trong workspace Cnow thống nhất trỏ `origin` về GitLab nội bộ:
     - Nhóm Storefront & WMS Frontend (`cnow-web`, `nk-*-web`, `ecom-*-web`): `git@gitlab.coreventure.vn:cnow/frontend/<repo>.git` (`ecom-web.git` cho `cnow-web`).
     - Admin Portal (`ecom-admin`): `git@gitlab.coreventure.vn:cnow/admin/ecom-admin.git`.
     - Shared Core & Backend Microservices (`core`, `ecom-*`): `git@gitlab.coreventure.vn:cnow/backend/<repo>.git` (`ecom-core.git` cho `core`).
     - Sau khi push nhánh tính năng hoặc nhánh môi trường (`dev`/`uat`), luôn đối chiếu `git rev-parse HEAD` với `git ls-remote origin refs/heads/<branch>`.
  2. **Quy Tắc Đồng Bộ Nhánh Đồng Thời Khi Có Thay Đổi Core**: Khi một ticket chạm cả `core` và các consumer service (`ecom-finance`, `ecom-worker`, `ecom-admin`), BẮT BUỘC tất cả các repo liên quan phải checkout và duy trì trên CÙNG một nhánh ticket (`feat/tungpt/<jira-code>`). Không bao giờ chuyển nhánh trên `core` khi đang làm việc trên consumer repo sử dụng symlink.
  3. **Bảo Vệ Build Profile & Cô Lập File Spec**:
     - File test/spec nếu phục vụ kiểm thử cục bộ trong repo không chạy test ở CI/CD thì BẮT BUỘC khai báo trong `.gitignore` (ví dụ `*.spec.ts`, `*.test.ts`) hoặc lưu trữ trong thư mục `scratch/<task-slug>/`.
     - Đảm bảo `tsconfig.build.json` luôn loại trừ `["**/*spec.ts", "**/*test.ts"]` và `npm run build` chạy `tsc -p tsconfig.build.json` hoàn toàn sạch sẽ.

## 59. Bẫy Tainted Canvas Do Cache Ảnh S3 Không Có CORS Header, Lỗi ESLint Strict Union Với unknown & Reject Non-Error Trong Angular 19 (S3 Non-CORS Image Cache Tainted Canvas, Redundant unknown Union & Non-Error Promise Rejection Trap)
- **Anti-pattern**:
  1. *Bẫy Tainted Canvas Do Trình Duyệt Tái Sử Dụng Cache Không Có CORS Của Thẻ `<img>` (S3 Non-CORS Image Cache Tainted Canvas)*: Khi vẽ nhãn môi trường (`DEV` / `UAT`) lên Favicon bằng HTML5 Canvas (`new Image()` với `img.crossOrigin = 'anonymous'`), nếu cùng URL ảnh trên S3 đã từng được trình duyệt tải trước đó qua thẻ `<img src="...">` thông thường (không có thuộc tính `crossorigin`), trình duyệt sẽ trả về bản response từ HTTP cache **không kèm header `Access-Control-Allow-Origin`**. Kết quả là yêu cầu tải ảnh CORS bị chặn hoặc làm bẩn (`tainted`) Canvas, khiến lệnh `canvas.toDataURL('image/png')` ném ngoại lệ `SecurityError` và làm mất Favicon trên tab trình duyệt.
  2. *Bẫy ESLint `@typescript-eslint/no-redundant-type-constituents` Khi Kết Hợp `unknown` Trong Union Type*: Trong `ecom-admin` (Angular 19 + TypeScript 5.8 + `@typescript-eslint` strict type-checked), khai báo tham số hàm dạng `configs: Record<string, string> | unknown` sẽ làm gãy pipeline lint của Jenkins CI với lỗi `'unknown' overrides all other types in this union type` vì `unknown` đã bao hàm mọi kiểu dữ liệu trong TypeScript.
  3. *Bẫy ESLint `@typescript-eslint/prefer-promise-reject-errors` Khi `reject(err)` Từ Khối `catch`*: Trong TypeScript hiện đại, biến `err` trong `catch (err)` mặc định có kiểu `unknown` (hoặc `any`). Gọi trực tiếp `reject(err)` bên trong `new Promise(...)` sẽ bị `@typescript-eslint/prefer-promise-reject-errors` chặn trong CI vì không đảm bảo lý do reject là một instance của `Error`.
- **Hậu quả**:
  - Favicon môi trường `DEV` / `UAT` bị lỗi hiển thị hoặc rơi vào fallback trống khi dùng ảnh cấu hình từ S3;
  - Pipeline Jenkins CI (`ng lint` / `eslint`) của `ecom-admin` bị fail ngay cả khi `ng build` biên dịch thành công 100%.
- **Phòng ngừa**:
  1. **Cache-Busting Cho CORS Canvas & Fallback Đa Tầng Về Asset Nội Bộ (`PreloaderService`)**:
     - Khi nạp ảnh vào `new Image()` có `crossOrigin = 'anonymous'`, nếu `iconUrl` là URL tuyệt đối (`http://` hoặc `https://`), bắt buộc nối thêm query param riêng biệt (ví dụ `?fav_env=dev` hoặc `&fav_env=uat`) để ép trình duyệt gửi request CORS mới thay vì dùng lại cache không-CORS của thẻ `<img>`.
     - Bắt buộc thiết lập chuỗi fallback 3 tầng: Ảnh cấu hình từ S3 $\rightarrow$ Ảnh nội bộ cùng domain (`/assets/icons/favicon.png`) khi `onload`/`toDataURL()` hoặc `onerror` thất bại $\rightarrow$ Vẽ trực tiếp khung nền + badge bằng Canvas thuần nếu cả 2 nguồn ảnh đều lỗi.
  2. **Tuân Thủ Nghiêm Ngặt Type-Checked ESLint Trong `ecom-admin`**:
     - Khi nhận dữ liệu chưa rõ cấu trúc cần thu hẹp kiểu (type narrowing), chỉ dùng duy nhất `configs: unknown` (CẤM viết `SomeType | unknown`).
     - Trong Promise constructor, mọi lệnh `reject(...)` bên trong `catch (err)` bắt buộc bọc bảo vệ kiểu `Error`:
       ```typescript
       reject(err instanceof Error ? err : new Error('Failed to render favicon badge'));
       ```
     - Trước khi commit/push trên `ecom-admin`, ngoài `pnpm run build:dev`, BẮT BUỘC chạy `pnpm exec eslint <changed-files>` để xác thực 0 lỗi lint.

## 60. Bẫy Vòng Lặp Biến CSS Font Trong Tailwind v4 `@theme`, Lỗi Khuyết Nguồn Dữ Liệu Chiến Dịch `/hot-deal/[slug]` & Render `dangerouslySetInnerHTML` Thiếu Làm Sạch XSS Trên Next.js 16 Storefront (`cnow-web`)
- **Anti-pattern**:
  1. *Bẫy Tự Tham Chiếu Vòng Lặp Biến CSS Font Trong Tailwind CSS v4 `@theme` (Circular CSS Variable Font Fallback Trap)*: Trong Tailwind CSS v4 (`globals.css`), khai báo `@theme { --font-openSans: var(--font-openSans), sans-serif; --font-mulish: var(--font-mulish), sans-serif; }` trong khi `layout.tsx` (`next/font/google`) chỉ gắn biến `--font-sans` lên thẻ `<html>` khiến CSS custom property `--font-openSans` tự tham chiếu chính nó (`invalid at computed-value time`). Trình duyệt bỏ qua cả chuỗi fallback `sans-serif` trong `@theme` và rơi thẳng về font mặc định của user-agent là `Times` (serif có chân), làm lệch hoàn toàn giao diện.
  2. *Bẫy Khuyết Nguồn Dữ Liệu Chiến Dịch Hot Deal `/hot-deal/[slug]`*: Các chiến dịch Hot Deal trên Pico/Nguyễn Kim tồn tại ở 2 định dạng: (a) Chiến dịch có hậu tố mã biến thể `-VRCTxxxx` ở cuối slug (ví dụ `gia-dung-sale-qua-da-giam-den-50-VRCT7009`) được cấu hình dưới dạng CMS Page trong `/api/pages?slugs=<full-slug>` kèm mảng `page.blocks` (`BANNER_ALL`, `FLASH_SALE`, `PRODUCT_TABS`); và (b) Chiến dịch lấy trực tiếp từ `/api/blocks/<code-or-slug>`. Nếu chỉ gọi 1 trong 2 API hoặc trích xuất nhầm mã `VRCTxxxx` đem gọi `/api/blocks/VRCTxxxx`, trang chi tiết chiến dịch sẽ bị mất toàn bộ các khối `page.blocks` hoặc hiển thị rỗng.
  3. *Bẫy Truyền Trực Tiếp HTML/CSS Từ CMS Vào `dangerouslySetInnerHTML`*: Truyền trực tiếp `product.descriptionHtml`, `category.contentHtml`, `block.htmlContent` hoặc `cssDesktop` vào `dangerouslySetInnerHTML` mà không qua hàm làm sạch trung tâm sẽ mở lỗ hổng Stored XSS nếu dữ liệu CMS bị chèn `<script>`, thuộc tính `onerror=`/`onload=` hoặc thẻ đóng `</style>`.
- **Hậu quả**:
  - Toàn bộ chữ trên Storefront bị biến thành font có chân (`Times`) thay vì `Open Sans` / `Mulish`;
  - Trang chiến dịch `/hot-deal/gia-dung-sale-qua-da-giam-den-50-VRCT7009` mất khung nền đỏ `backgroundImg`, mất đồng hồ đếm ngược, mất thanh tab con (`SUB_TAB`) và lưới 5 cột sản phẩm;
  - Nguy cơ thực thi mã độc XSS qua nội dung HTML/CSS của CMS.
- **Phòng ngừa**:
  1. **Khai Báo Tường Minh Biến Font Gốc Trong `:root` Của `globals.css`**:
     - Luôn định nghĩa giá trị chuỗi font cụ thể trong `:root` và trỏ `@theme` về `--font-sans` của `next/font/google`:
       ```css
       :root {
         --font-openSans: var(--font-sans, 'Open Sans', sans-serif);
         --font-mulish: var(--font-sans, 'Mulish', sans-serif);
         --font-exo: 'Exo', var(--font-sans, sans-serif);
       }
       ```
     - Bắt buộc đặt `font-family: var(--font-sans), 'Open Sans', sans-serif` trên `html, body` để không bao giờ rơi về `Times`.
  2. **Giải Quyết Kép `/api/pages` + `/api/blocks` Cho `/hot-deal/[slug]` (`getLiveHotDealDetailData`)**:
     - Gọi song song `Promise.allSettled([fetch('/api/pages?slugs=' + slug), fetch('/api/blocks/' + slug)])`, đồng thời bảo toàn nguyên vẹn mảng `page.blocks` trả về từ `/api/pages` để render qua `CmsBlockRenderer` (hỗ trợ đầy đủ `backgroundColor`, `backgroundImg`, đồng hồ đếm ngược 4 ô `Ngày : Giờ : Phút : Giây` và thanh `SUB_TAB` ngang).
  3. **Bắt Buộc Làm Sạch HTML/CSS Qua `@cnow/shared/lib/safe-html`**:
     - 100% vị trí sử dụng `dangerouslySetInnerHTML` trên Storefront BẮT BUỘC bọc qua `sanitizeCmsHtml(...)` (cho HTML) hoặc `sanitizeCmsCss(...)` (cho `<style>`).

## 61. Bẫy Rò Rỉ Header `uuid` Sau Khi Đăng Nhập Gây Tách Giỏ Hàng, Tái Sử Dụng Token reCAPTCHA Giữa Bước OTP & Đăng Ký, Tính Nhầm Phí Dịch Vụ Lắp Đặt Khi Nhận Tại Siêu Thị & Hiển Thị Thừa Cổng `creditCard` Trên Nguyễn Kim (`cnow-web`)
- **Anti-pattern**:
  1. *Bẫy Gửi Đồng Thời Cả `Authorization` Và `uuid` Trên Các Request Giỏ Hàng Sau Khi Đăng Nhập (Dual Auth/UUID Header Split-Cart Trap)*: Trong các Storefront (`ecom-desktop-web`, `nk-desktop-web`, `cnow-web`), khách vãng lai định danh giỏ hàng qua header `uuid`. Khi khách đăng nhập thành công (`accessToken`), nếu HTTP client tiếp tục đính kèm cả `Authorization: Bearer <token>` LẪN header `uuid` trên các lời gọi `/api/shopping-cart` hoặc `/api/order`, Backend `ecom-ecommerce` có thể ưu tiên tra cứu theo `uuid` khách vãng lai hoặc tạo bản ghi giỏ hàng bị phân mảnh, khiến các sản phẩm vừa merge vào tài khoản biến mất hoặc đơn hàng đặt không gắn với `customerId`.
  2. *Bẫy Dùng Lại Cùng Một `captchaToken` Cho Cả `POST /api/otp` Và `POST /api/register` (Single-Use reCAPTCHA Token Reuse Trap)*: Google reCAPTCHA token là token dùng 1 lần (single-use). Nếu form đăng ký lưu `captchaToken` khi bấm gửi OTP (`POST /api/otp`) rồi gửi lại chính chuỗi token đó ở bước hoàn tất đăng ký (`POST /api/register`), Backend xác thực với Google reCAPTCHA sẽ từ chối với lỗi `timeout-or-duplicate`, làm kẹt hoàn toàn luồng đăng ký tài khoản mới.
  3. *Bẫy Giữ Nguyên Phí Dịch Vụ Lắp Đặt Tại Nhà Khi Chuyển Sang Nhận Tại Siêu Thị (`AT_STORE` Installation Fee Leak Trap)*: Sản phẩm điện máy (điều hòa, máy giặt, tivi) có dịch vụ lắp đặt đi kèm (`ServiceModel`). Khi khách hàng chuyển phương thức nhận hàng từ Giao tận nơi (`AT_HOME`) sang Nhận tại siêu thị (`AT_STORE`), nếu UI và hàm tính tổng giỏ hàng vẫn cộng phí dịch vụ lắp đặt tại nhà vào `grandTotal`, khách hàng sẽ bị thu oan phí lắp đặt dù tự đến siêu thị lấy hàng.
  4. *Bẫy Hiển Thị Cổng Thanh Toán `creditCard` (Quẹt Thẻ Thường) Trên Thương Hiệu Nguyễn Kim (`NK Brand Payment Method Drift`)*: Theo quy định vận hành pháp nhân Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`), cổng thanh toán `creditCard` (thẻ tín dụng/ghi nợ quốc tế thông thường không qua trả góp) bị vô hiệu hóa, nhưng nếu dùng chung mảng cấu hình cứng với Pico mà không lọc theo `brand`, khách hàng Nguyễn Kim sẽ chọn phải cổng không được cấu hình merchant.
- **Hậu quả**:
  - Giỏ hàng bị tách đôi hoặc mất sản phẩm sau khi đăng nhập;
  - Khách hàng không thể hoàn tất bước 2 đăng ký tài khoản do lỗi hết hạn/trùng token reCAPTCHA;
  - Sai lệch tổng tiền thanh toán khi chọn nhận hàng tại siêu thị (`AT_STORE`);
  - Lỗi tạo giao dịch thanh toán trên Nguyễn Kim khi khách chọn `creditCard`.
- **Phòng ngừa**:
  1. **Thực Thi Nghiêm Ngặt `Guest-to-User Cart Handover Invariant` Trong `storefrontLiveRequest` (`@cnow/shared`)**:
     - Khi đã có `accessToken` và `includeUuidWhenAuthenticated !== true`: chỉ đính kèm `Authorization: Bearer <token>`, **tuyệt đối không gửi header `uuid`**.
     - Chỉ truyền `includeUuidWhenAuthenticated: true` (gửi đồng thời cả `Authorization`/`uuid`) duy nhất tại thời điểm gọi `POST /api/login` và `POST /api/register` để Backend thực hiện gộp giỏ hàng khách vãng lai vào tài khoản.
  2. **Cơ Chế Dual-reCAPTCHA Độc Lập Cho Đăng Ký Tài Khoản (`AuthForms.tsx` & `auth-flow.ts`)**:
     - Bước 1 (`requestRegistrationOtp` $\rightarrow$ `POST /api/otp`): Sinh và tiêu thụ `captchaToken` lần 1.
     - Bước 2 (`completeRegistration` $\rightarrow$ `POST /api/register`): Bắt buộc gọi lại widget/provider reCAPTCHA để lấy `captchaToken` mới hoàn toàn trước khi submit.
  3. **Tự Động Tắt Dịch Vụ Lắp Đặt Khi Chọn `AT_STORE` (`evaluateServicesForDeliveryMethod`)**:
     - Khi `deliveryMethod === 'AT_STORE'`, tự động đánh dấu `disabledByDeliveryMethod = true` và `effectiveTotal = 0` cho toàn bộ dịch vụ lắp đặt tại nhà.
  4. **Lọc Phương Thức Thanh Toán Theo Thương Hiệu (`filterPaymentMethodsForBrand`)**:
     - Trên thương hiệu Nguyễn Kim (`brand === 'nk'`), bắt buộc loại bỏ phương thức `creditCard` khỏi danh sách hiển thị tại Checkout.

## 62. Bẫy Rò Rỉ Dòng Tiền Chéo Pháp Nhân (`PICO`/`NK`) Do Global Fallback, Bão Gọi OAuth2 Token Khi Hết Hạn Đồng Thời, Chốt Giao Dịch Thiếu Đối Chiếu Số Tiền & Lộ Khóa Bí Mật Cổng Thanh Toán Qua Admin API (`ecom-finance` & `ecom-admin` — ADR-0016)
- **Anti-pattern**:
  1. *Bẫy Rò Rỉ Dòng Tiền Chéo Pháp Nhân Do Global Fallback (`Cross-Entity Credential Fallback Trap`)*: Khi tra cứu cấu hình cổng thanh toán Techcombank Ecom theo mã pháp nhân của đơn hàng (`legalEntityCode`), nếu viết logic fallback toàn cục về `providers[0]` khi không tìm thấy bản ghi khớp pháp nhân, đơn hàng của Nguyễn Kim (`NK`) sẽ bị định tuyến nhầm vào tài khoản ngân hàng của Pico (`PICO`) (hoặc ngược lại) nếu cấu hình của pháp nhân đó bị thiếu hoặc tạm ngưng.
  2. *Bẫy Bão Gọi OAuth2 Token Khi Hết Hạn Đồng Thời (`OAuth2 Token Thundering Herd`)*: Khi OAuth2 Access Token trong Redis hết hạn đúng vào giờ cao điểm (Flash Sale), hàng chục request thanh toán đồng thời cùng đọc `redis.get` nhận `null` và đồng loạt bắn request `POST /partners/payment/transaction/token` sang Techcombank, gây chạm ngưỡng rate-limit và làm các token vừa cấp trước đó bị thu hồi ngay lập tức.
  3. *Bẫy Chốt Giao Dịch `SUCCESS` Không Đối Chiếu Số Tiền (`Blind Settlement Without Amount Verification`) & Đè Trạng Thái Đơn Gốc Khi Nhận Callback Hoàn Tiền (`REFUND`/`VOID` Callback Overwrite)*: Trong `TcbEcomSettlementService`, nếu chuyển trạng thái giao dịch sang `SUCCESS` chỉ dựa vào mã trạng thái từ Callback/Inquiry mà không đối chiếu `bankAmount === existingTx.amount`, hoặc cho phép webhook có `transaction_type = REFUND | VOID` chạy chung vào luồng `settleTransaction` của giao dịch gốc, hệ thống có nguy cơ xác nhận đơn hàng thanh toán thiếu tiền hoặc ghi đè sai lệch lịch sử giao dịch.
  4. *Bẫy Lộ Khóa Bí Mật Cổng Thanh Toán Qua `findById` / `create` / `update` Trên Admin API (`Admin Provider Secret Leak`)*: Chỉ che giấu (`mask`) khóa bí mật ở API danh sách (`paginate`) nhưng trả nguyên vẹn `merchantPrivateKey`, `clientSecret`, `password`, `pgpPrivateKey` trong response của `GET /:id`, `POST` hoặc `PUT`, làm lộ khóa bí mật qua DevTools Network của trình duyệt quản trị viên.
- **Hậu quả**:
  - Tiền thanh toán đơn hàng của pháp nhân này chảy vào tài khoản ngân hàng của pháp nhân khác, vi phạm nghiêm trọng chuẩn mực Kế toán & Thuế GTGT;
  - Gián đoạn thanh toán diện rộng khi hết hạn OAuth2 token dưới tải cao;
  - Rủi ro thất thoát tài chính nếu số tiền thực thu sai lệch hoặc ghi đè trạng thái khi hoàn tiền;
  - Lộ khóa RSA Private Key / Client Secret trên đường truyền HTTP response của Admin Portal.
- **Phòng ngừa**:
  1. **Cô Lập Pháp Nhân Tuyệt Đối & Công Tắc Kép Tách Tài Khoản Phụ Chi Nhánh (`TcbEcomKeyService.resolveCredentialsForOrder` — ADR-0016)**:
     - Mỗi Pháp nhân (`PICO`, `NK`) BẮT BUỘC có tài khoản Techcombank Ecom độc lập (`legalEntityCodes`). Tuyệt đối **cấm fallback sang Pháp nhân khác** (ném `BadRequestException` rõ ràng nếu Pháp nhân chưa có cấu hình).
     - Điều khiển việc tách tài khoản phụ cho Trung tâm / Chi nhánh qua công tắc kép `info.ecomBranchSplitEnabled` (DB) hoặc `TCB_ECOM_BRANCH_SPLIT_ENABLED` (ENV), hỗ trợ Cấp độ 1 (Tài khoản riêng theo `(legalEntityCode, branchCode)`) và Cấp độ 2 (Ánh xạ `ecomBranchMappings`).
  2. **Khóa Phân Tán Single-Flight Khi Xin Cấp Mới OAuth2 Token (`TcbEcomTokenService`)**:
     - Bọc lệnh gọi API lấy token trong Redis lock `tcb:ecom:token_lock:${merchantCode}` (`setIfNotExists`, TTL 15s) kèm cơ chế polling ngắn chờ đọc lại cache cho các request đến sau, và luôn giải phóng lock trong `finally`.
  3. **Đối Chiếu Số Tiền Bắt Buộc & Tách Biệt Luồng Callback Hoàn Tiền (`TcbEcomSettlementService`)**:
     - Trước khi cập nhật `SUCCESS`, bắt buộc kiểm tra `Math.round(Number(bankAmount)) === Math.round(Number(existingTx.amount))`; nếu lệch, chặn cập nhật và phát cảnh báo `[ACCOUNTING_ALERT] AMOUNT_MISMATCH`.
     - Khi nhận Callback có `transaction_type = REFUND` hoặc `VOID`, định tuyến riêng sang `recordRefundCallback()` để không bao giờ ghi đè trạng thái thanh toán gốc.
  4. **Masking Toàn Diện 100% Admin Endpoints & Mã Hóa AES-256-GCM Tại Chỗ (`PaymentProviderAdminService`)**:
     - Áp dụng `maskProviderDoc()` trên cả 4 phương thức `paginate`, `findById`, `create`, `update`; chỉ mã hóa lại khi giá trị gửi lên khác chuỗi mặt nạ `********` (`isMaskedValue`).

## 63. Bẫy Đua Đa Pod Tạo Trùng Phiếu Xuất Kho (`GoodsIssueReceipt`), Cronjob Chồng Lấn Consumer & Clone `createdAt` Sang Phiếu Con (`ecom-inventory`, `ecom-worker`, `ecom-market`, `ecom-ecommerce` — IO-4883)
- **Anti-pattern**:
  1. *Bẫy Check-Then-Act Không Có Distributed Lock Trên 4 Pods Khi Tạo Phiếu Xuất Kho (`createGIFromConfirmOrder` & `createVirtualReceiptFromOrder`)*: Kiểm tra `goodsIssueReceiptRepo.count({ orderCode }) === 0` rồi mới xử lý nhiều truy vấn trung gian trước khi gọi `insert()` mà không có khóa phân tán Redis; kết hợp với việc quên `await` hàm `createGIFromConfirmOrder(order)` trong Consumer (`ConfirmedOrderService`, `SaleOrderCreatedService`). Khi 2 sự kiện (`SaleOrderCreated` + `SaleOrderConfirmed`, hoặc Webhook + Cron Shopee, hoặc Consumer + Cron `AutoCreateGoodsIssueReceipt`) rơi vào 2 pod khác nhau cách nhau vài mili-giây, cả 2 pod đều thấy `count === 0` và cùng insert 2 phiếu xuất `GIR...` giống hệt nhau.
  2. *Bẫy Cronjob Quét Bù Với Độ Trễ 1 Phút Chồng Lấn Consumer (`AUTO_CREATE_GIR_DELAY_MINUTES = 1`)*: Ngưỡng trễ 1 phút quá ngắn, chồng lấn trực tiếp với thời gian chờ `sleep(5000)` của RabbitMQ Consumer khi đơn vừa được xác nhận ở cuối phút trước.
  3. *Bẫy Sao Chép Nguyên Si `createdAt`/`updatedAt` Khi Tạo Phiếu Con Dịch Vụ (`SOGIR`), Tách Phiếu Hoặc Đổi Ngày Giao Hàng*: Dùng `...omit(receipt, ['_id', 'code', ...])` nhưng quên loại bỏ `'createdAt', 'updatedAt'`, khiến phiếu mới tạo ra mang nguyên dấu thời gian `createdAt` tới từng mili-giây của phiếu gốc ban đầu, làm sai lệch hoàn toàn báo cáo SLA kho vận và truy vết audit.
- **Hậu quả**:
  - Xuất hiện 2 phiếu xuất kho `GIR...` song song cho cùng 1 đơn hàng trên 4 pods, gây nguy cơ xuất trùng hàng hóa, trừ tồn kho 2 lần hoặc kẹt đối soát vận đơn;
  - Hàng chục nghìn phiếu con `SOGIR...` và phiếu tách có `createdAt` trùng khít phiếu cha.
- **Phòng ngừa**:
  1. **Khóa Phân Tán Redis Chung Cho Mọi Luồng Tạo Phiếu Xuất (`BaseGoodsIssueReceiptService`)**:
     - Bắt buộc bọc cả `createGIFromConfirmOrder` và `createVirtualReceiptFromOrder` trong cùng một Redis lock `lock:inventory:create-gir:${order.code}` (`setIfNotExists`, TTL `30000ms`), kiểm tra `count({ orderCode: order.code, status: { $ne: Canceled }, type: ExportForSale }) > 0` ngay bên trong vùng khóa (khi `needValidate = true`) và luôn giải phóng khóa trong `finally`.
     - Trong các Consumer (`ConfirmedOrderService`, `SaleOrderCreatedService`), bắt buộc `await this.baseGoodsIssueReceiptService.createGIFromConfirmOrder(order)` bên trong `try/catch` và cấu hình `{ prefetch: 10 }` cho Topic.
  2. **Tách Biệt Ngưỡng Trễ Cronjob Quét Bù & Chặn Đua Thượng Nguồn (`ecom-worker`, `ecom-market`, `ecom-ecommerce`)**:
     - Tăng `AUTO_CREATE_GIR_DELAY_MINUTES` lên `3` phút trong `ecom-worker` để tách biệt hoàn toàn với luồng Consumer thời gian thực.
     - Tại thượng nguồn: bọc `lock:create-order:${shopeeOrderCode}` (TTL 5p) trong `ShopeeOrderService.createOrder` (kèm gán `confirmedAt` khi `!isShippingLocal`) và bọc `lock:ecommerce:confirm-order:${id}` (TTL 30s, chỉ nhận trạng thái `[OrderStatus.WAIT_TO_CONFIRM]`) trong `OrderService.confirm`.
  3. **Cô Lập Timestamp Khi Nhân Bản / Tách Phiếu**:
     - Luôn đưa `'createdAt', 'updatedAt'` vào danh sách `omit(receipt, [...])` tại mọi hàm nhân bản/tách phiếu (`createServiceGRfromGIReceipt`, `split`, `changeExpectedShippedDateAndRefund`, `reNewReceiptFromCancelReceipt`).

## 64. Bẫy Rò Rỉ Mã Vùng Bán Hàng Chéo Pháp Nhân (`MB1`/`MN1` Sang `NK`) Trên Product Feed Gây Fallback Về Kho `OL01`, Bỏ Sót Tồn Kho Đa Vùng (`EC12`/`EC02`/`EC22`), Lệch Giá `finalPrice` Trong JSON-LD Schema & Mất `brandName` Do Nội Suy `brandName${detailProperty && ...}` (`nk-desktop-web`, `ecom-catalog` — IO-4985)
- **Anti-pattern**:
  1. *Bẫy Giữ Nguyên Mã Vùng Cứng `'MB1'` / `'MN1'` Của Pico Khi Fork Storefront Sang Nguyễn Kim (`Cross-Brand Feed SaleRegion Leak Trap`)*: Trong `nk-desktop-web`, các API xuất Product Feed (`/api/feeds/feed.csv`, `north.xml.tsx`, `south.xml.tsx`, `google-mb.xml.tsx`, `facebook-mb.xml.tsx`, ...) truyền cứng mã vùng `'MB1'` hoặc `'MN1'` của Pico nhưng gửi kèm header `x-legal-entity-code: NK`. Tại Backend `ecom-catalog`, `SaleRegionRepository.getBranchCodeByRequest()` truy vấn `{ code: 'MB1', legalEntityCode: 'NK' }` trả về `null` và âm thầm fallback về `DEFAULT_BRANCH = 'OL01'` (kho Online của **Pico**), khiến đầu Feed Nguyễn Kim lấy nhầm bảng giá và tồn kho của Pico.
  2. *Bẫy Truy Vấn Đơn Vùng Cho Đầu Feed Mặc Định Toàn Hệ Thống & Cap Cứng `maxPages = 30`*: Chỉ truy vấn 1 miền duy nhất khi xuất `/api/feeds/feed.csv` khiến hàng trăm sản phẩm còn hàng ở miền khác bị báo `out of stock`; đồng thời giới hạn cứng `maxPages = 30` (6.000 SP) trong khi catalog Nguyễn Kim đã đạt ~5.943 sản phẩm làm các sản phẩm mới vượt ngưỡng 6.000 bị cắt cụt âm thầm.
  3. *Bẫy Lệch Giá Giữa `sale_price` Trên Feed (`finalPrice`) Và `offers.price` Trong JSON-LD Structured Data (`salePrice`)*: Trong `feed.csv.ts` và XML feeds, cột `sale_price` ưu tiên `product.finalPrice`, nhưng `SchemaGenerator` (`src/utils/schema.ts`) trên trang chi tiết sản phẩm (PDP) lại gán `offers.price = product.salePrice || product.price`, gây cảnh báo *Price Mismatch* trên Google Merchant Center khi sản phẩm có khuyến mãi / Flash Sale.
  4. *Bẫy Nội Suy Template Literal `brandName${detailProperty && ',images,properties'}` Làm Mất Trường `brandName` Khi Tắt `detailProperty`*: Trong `ProductService.paginate` (`ecom-catalog`), khi `detailProperty` là `false` hoặc `undefined`, biểu thức nối chuỗi không có dấu phẩy ngăn cách tạo ra tên trường `'brandNameundefined'` hoặc `'brandNamefalse'` trong Mongoose `.select()`, làm rơi mất trường `brandName` của sản phẩm (đặc biệt với sản phẩm chỉ mở bán ở vùng phụ `EC02`/`EC22`).
- **Hậu quả**:
  - Đầu Feed Nguyễn Kim bị thiếu 769 sản phẩm chỉ mở bán tại Nguyễn Kim và báo sai `out of stock` cho 2.652 sản phẩm đang còn hàng trên website (chỉ còn 1.179/4.643 SP `in stock` thay vì 3.831/5.413 SP);
  - Google Merchant Center / Meta Catalog từ chối quảng cáo do lệch trạng thái `availability` hoặc lệch giá `price` so với JSON-LD trên trang đích PDP;
  - Sản phẩm độc quyền vùng phụ (`EC02`/`EC22`) bị mất tên thương hiệu (`Không rõ thương hiệu`) nếu tắt `detailProperty`.
- **Phòng ngừa**:
  1. **Chuẩn Hóa Mã Vùng Pháp Nhân Nguyễn Kim & Hỗ Trợ Alias Tương Thích Ngược (`resolveNkFeedRegion`)**:
     - Sử dụng bộ hằng số chuẩn của Nguyễn Kim: `NK_SOUTH_REGION = 'EC12'` (Miền Nam — vùng mặc định web), `NK_NORTH_REGION = 'EC02'` (Miền Bắc), `NK_CENTRAL_REGION = 'EC22'` (Miền Trung) trên toàn bộ CSV/XML feeds.
     - Tự động ánh xạ các tham số query cũ `MB1`/`MB`/`NORTH` $\rightarrow$ `EC02`, `MN1`/`MN`/`SOUTH` $\rightarrow$ `EC12`, `MT1`/`MT`/`CENTRAL` $\rightarrow$ `EC22`.
  2. **Gom Tồn Kho Đa Vùng (`EC12` + `EC02` + `EC22`) Kèm Thứ Tự Ưu Tiên Giá Trang Đích (`getAllProductsMergedRegions`)**:
     - Khi gọi `/api/feeds/feed.csv` mặc định (không truyền `?region=` hoặc `region=ALL`), lấy dữ liệu cả 3 vùng `['EC12', 'EC02', 'EC22']`: nếu **bất kỳ vùng nào** có `stockStatus` thuộc `['inStock', 'arriving', 'incoming']` thì ghi nhận sản phẩm `"in stock"` cho toàn hệ thống; thông tin đại diện (`finalPrice`, `price`, `name`) ưu tiên theo thứ tự `EC12 -> EC02 -> EC22` để khớp 100% với SSR PDP mặc định.
     - Nâng trần an toàn `maxPages = 100`, bọc retry 1 lần (`200ms` backoff) cho từng trang, áp dụng Single-Flight Promise Deduplication (`inflightMergedFeedPromise`) và chỉ lưu cache RAM 5 phút khi cả 3 vùng đều trả về dữ liệu hợp lệ (`allRegionsSucceeded`).
  3. **Bật `detailProperty: true` Ở Mọi Vùng & Đồng Bộ `finalPrice` Trên JSON-LD Schema**:
     - Luôn giữ `detailProperty: true` khi gọi `getProductFeed` ở tất cả các vùng để bảo toàn `brandName`, `images`, `properties`.
     - Trong `src/utils/schema.ts` (`generateProductSchema`, `generateCategorySchema`, `generateShoppingCartSchema`), bắt buộc ưu tiên `product.finalPrice || product.salePrice || product.price || '0'`.

## 65. Bẫy Compound Multikey Index Trên Hai Trường Cùng Là Mảng (`cannot index parallel arrays`), Bẫy `dotenv.parse` Không Đẩy Biến Vào `process.env` (`APP_MASTER_KEY`), Bẫy Cloudflare Worker `Error 1101` Khi Gửi `HTTP GET` Kèm Body Đối Soát TCB V2 & Bẫy Lỗi Khởi Tạo / Callback Trên Storefront (`core`, `ecom-finance`, `ecom-admin`, `nk-*-web`, `ecom-*-web` — IO-4890)
- **Anti-pattern**:
  1. *Bẫy Khai Báo Compound Index Trên Hai Trường Cùng Là Mảng (`MongoServerError: cannot index parallel arrays [branchCodes] [legalEntityCodes]`)*: Trong `PaymentProviderSchema` (`core`), cả `legalEntityCodes` (`[String]`) và `branchCodes` (`[String]`) đều là mảng. Việc khai báo `PaymentProviderSchema.index({ legalEntityCodes: 1, branchCodes: 1 })` kết hợp với `@Schema({ autoIndex: true })` khiến MongoDB tạo index song song khi collection chưa có document chứa đồng thời 2 mảng, nhưng ngay khi gọi `POST /admin/api/payment-provider` với `{ legalEntityCodes: ['NK'], branchCodes: [] }`, MongoDB từ chối `insert`/`update` với lỗi `cannot index parallel arrays`. Hơn nữa, chỉ xóa dòng `.index(...)` trong code **không tự động xóa index đã tồn tại trong MongoDB**.
  2. *Bẫy Chỉ Đọc `process.env.APP_MASTER_KEY` Trong Khi `EnvironmentService` Dùng `dotenv.parse(fs.readFileSync('.env'))` (`APP_MASTER_KEY không được để trống`)*: Trong `core/src/environment/environment.service.ts`, hệ thống đọc `.env` bằng `dotenv.parse(fs.readFileSync('.env'))` rồi gán vào thuộc tính nội bộ `this.ENVIRONMENT` mà **không** gọi `dotenv.config()`, khiến các biến trong `.env` không tự động xuất hiện trong `process.env`. Đồng thời trên môi trường Beta/Staging mới, nếu DevOps chưa kịp thêm biến `APP_MASTER_KEY` vào `.env`, lệnh lưu cấu hình cổng thanh toán bị văng lỗi 500.
  3. *Bẫy Cloudflare Worker `Error 1101: Worker threw exception` Khi Gửi `HTTP GET` Kèm Body Mã Hóa `RSA_AES256` & Vòng Lặp Đa Pháp Nhân Không Cô Lập Lỗi (`Reconciliation Report API v2`)*: Đặc tả *Techcombank Unified Merchant Reconciliation Report v1.1/v1.2* ghi `Method: GET` kèm JSON body `{ data: "<base64>" }`. Tuy nhiên, trên môi trường UAT `api-uat.onemount.dev` đứng sau **Cloudflare Worker**, chuẩn W3C Fetch API trong V8 Worker runtime cấm `GET`/`HEAD` có `body` (`TypeError: Request with GET/HEAD method cannot have body`), làm crash Worker script với mã HTTP 500 `Error 1101` (`cloudflare_error: true, retryable: false`). Đồng thời, nếu vòng lặp `for (const creds of targetProviders)` qua `PICO` và `NK` không bọc `try/catch` từng Provider, việc 1 Pháp nhân gặp lỗi `1101` hoặc `4001001 (Merchant not found)` sẽ làm sập toàn bộ phiên đối soát.
  4. *Bẫy Dùng Cờ `isEnableEcopayPayment` Chặn API TCB Ecom, Kẹt Giao Dịch `INITIAL` Khi Khách Bấm Hủy Trên Cổng & Lộ Mã Lỗi Kỹ Thuật Ra Storefront*: Kiểm tra nhầm `isEnableEcopayPayment` trong `PaymentController.createTcbEcomPayment` gây lỗi 500 khi Ecopay tắt; khi khách hủy thanh toán trên cổng TCB (`paymentStatus=CANCELED`) quay về `/checkout/confirm`, nếu Storefront không báo `returnStatus` lên Backend thì bản ghi `paymentTransaction` vẫn kẹt ở `INITIAL`, khiến lần bấm *"Thanh toán lại"* bị chặn hoặc trùng `order_id` (`transCode`); ngoài ra hiển thị nguyên văn mã lỗi kỹ thuật (`4001001`, `40000005`, `101`, `102`) gây hoang mang cho người mua.
- **Hậu quả**:
  - Không thể tạo mới hoặc cập nhật cấu hình cổng thanh toán Techcombank trên môi trường Beta/UAT do lỗi `cannot index parallel arrays` và `APP_MASTER_KEY không được để trống`;
  - Cron đối soát và nút *"Đối soát TCB"* trên Admin Portal bị văng lỗi HTTP 500 `Error 1101: Worker threw exception` trên `api-uat.onemount.dev`;
  - Khách hàng quay về từ cổng TCB không thấy cảnh báo trạng thái, không thể bấm *"Thanh toán lại"* hoặc nhìn thấy thông báo lỗi kỹ thuật thô.
- **Phòng ngừa**:
  1. **Tách Single-Field Multikey Index & Tự Động Gỡ Bỏ Index Song Song (`dropLegacyParallelArrayIndex`)**:
     - Tuyệt đối không tạo compound index chứa $\ge 2$ trường kiểu mảng trong Mongoose Schema; tách thành các single-field multikey index độc lập (`PaymentProviderSchema.index({ legalEntityCodes: 1 })` và `PaymentProviderSchema.index({ branchCodes: 1 })`).
     - Trong `PaymentProviderAdminService`, thực thi `dropLegacyParallelArrayIndex()` tại `onModuleInit()` và bọc `insert`/`update` tự động bắt lỗi `cannot index parallel arrays` để xóa index `legalEntityCodes_1_branchCodes_1` trên MongoDB và retry ngay lập tức.
  2. **Chuẩn Hóa `MasterCryptoHelper` Tách Bạch 2 Chiều (`encrypt` Fail-Fast vs `decrypt` Legacy Ring) & Đồng Bộ `AppEnvironmentService`**:
     - `MasterCryptoHelper.resolveMasterKey()` (chiều `encrypt()`) chỉ đọc `process.env` và `.env` nội bộ repo (`process.cwd()/.env`, `../../.env` — cấm leo `../../../.env`) theo thứ tự: `explicitKey -> APP_MASTER_KEY / MASTER_ENCRYPTION_KEY / TCB_ECOM_MASTER_KEY -> JWT_SECRET_KEY`, và **bắt buộc `throw Error`** nếu thiếu toàn bộ (cấm fallback khóa cứng); chỉ giữ `LEGACY_DECRYPT_ONLY_KEY` ở cuối `resolveCandidateKeys()` cho chiều `decrypt()` đọc bản ghi cũ, kết hợp chuẩn hóa khóa 32-byte qua `SHA-256`.
     - Trong `AppEnvironmentService` (`ecom-finance`), tự động đồng bộ các biến cấu hình từ `.env` sang `process.env` ngay khi khởi tạo.
  3. **Tự Động Fallback `GET` $\rightarrow$ `POST` Trên Cloudflare Worker & Đối Soát Dự Phòng 2 Tầng Qua API Inquiry (`TcbEcomHttpService` & `TcbEcomReconcileReportService`)**:
     - Trong `TcbEcomHttpService.postWithRetry()`, khi gửi `method: 'GET'` kèm body (`RECONCILE_REPORT`) mà gặp lỗi Cloudflare Worker (`error_code === 1101` / `cloudflare_error === true`) hoặc HTTP `400/405/500/501`, tự động chuyển sang `method: 'POST'` (ký lại Timestamp & Signature mới) và ghi nhớ vào `preferredMethodByAction`; bóc tách rõ `error_code`, `title`, `detail`, `ray_id` qua `extractCloudflareOrGatewayErrorInfo()` và không retry lặp lại cùng một method khi `retryable === false`.
     - Trong `TcbEcomReconcileReportService.executeReconciliation()`, bọc `try/catch` cô lập từng Pháp nhân (`PICO` / `NK`) và tự động kích hoạt `fallbackFetchViaTransactionInquiry()` (`POST /partners/transaction/inquiry`) cho các giao dịch nội bộ có `extTransId` khi endpoint báo cáo lô V2 gặp sự cố trên UAT.
  4. **Đồng Bộ `returnStatus` + `forceNew` Khi Quay Về Từ Cổng TCB & Chuẩn Hóa Thông Báo Lỗi Thân Thiện Trên Storefront**:
     - Tách hoàn toàn TCB Ecom khỏi cờ `isEnableEcopayPayment`; cô lập `preferredSignTargetByAction` theo từng `action` với chuỗi fallback 4 đích ký (`BODY -> DATA -> COMPOSITE_DATA -> COMPOSITE_BODY`) cho cả mã 7 chữ số (`4000005`) và 8 chữ số (`40000005`).
     - Khi khách quay về từ TCB (`?tcbReturn=1&paymentStatus=...`), Storefront truyền `returnStatus` lên `GET /user/api/payment/tcb-ecom/status/:orderCode` để Backend chủ động gọi Inquiry TCB hoặc chuyển `INITIAL -> FAILED`, và truyền `forceNew: true` khi bấm *"Thanh toán lại"* để sinh mã `transCode` mới (`${orderCode}_${suffix}`).
     - Mọi lỗi xác thực/kết nối/cấu hình giữa TCB và Cnow (`4001001`, `4001002`, `40000005`, `4010000`, `101`, `102`, `104`, `INIT_FAILED`, `500`) trên Storefront (`nk-*-web`, `ecom-*-web`) bắt buộc ẩn chi tiết kỹ thuật và chỉ hiển thị thông báo thống nhất: *"Hình thức thanh toán đang bị lỗi, vui lòng liên hệ với CSKH hoặc chọn hình thức thanh toán khác."*

## 66. Bẫy "Con Ngựa Thành Troy" (Trojan Horse Commit), Bẫy Xóa Sổ Ngầm (Silent Revert) & Xung Đột Nhánh Chung Khi Chạy `git reset --soft origin/pico` Trong Đội Ngũ >20 Devs (18 Repos)
- **Anti-pattern**:
  1. *Bẫy Ngộ Nhận `git reset --soft origin/pico` Tự Động Loại Bỏ Code Môi Trường (`dev`/`uat`) — Trojan Horse Commit*: Lập trình viên merge ngược nhánh môi trường thử nghiệm (`git merge origin/uat` hoặc `git merge origin/dev`) vào nhánh tính năng `feat/<dev>/<jira>` để giải quyết conflict, sau đó chạy `git reset --soft origin/pico && git commit -m "..."` vì nghĩ lệnh này sẽ xóa code `dev`/`uat`. Về mặt toán học trong Git, `git reset --soft` **chỉ xóa các nút commit trên đồ thị lịch sử nhưng giữ nguyên 100% Working Tree & Staging Index**. Toàn bộ hàng trăm file chưa nghiệm thu của >20 lập trình viên khác trên `dev`/`uat` bị đóng gói ngầm vào đúng 1 commit duy nhất mang tên người chạy lệnh (ví dụ thực tế: nhánh `feat/tungpt/IO-4986` trên `ecom-admin` có commit gốc `44cdb13ba8` chỉ sửa 6 files, nhưng sau khi merge `origin/uat` tại `57852e6188` thì diff so với `origin/pico` vọt lên **227 files, +20,887 dòng của 24 authors**).
  2. *Bẫy Chạy `git reset --soft origin/pico` Khi Chưa `rebase`/`merge` Code Mới Từ `origin/pico` — Silent Revert*: Trong đội ngũ >20 devs, `origin/pico` liên tục có các commit mới `P1..P15` được merge vào sau thời điểm nhánh `feat/*` được tách ra (`P0`). Nếu chạy thẳng `git fetch origin pico && git reset --soft origin/pico` mà không `git rebase origin/pico` trước, con trỏ `HEAD` nhảy lên `P15` trong khi Working Tree vẫn ở trạng thái `P0 + feat`. Git lập tức biến toàn bộ thay đổi `P1..P15` của đồng nghiệp thành các phép xóa (deletions/reversions) trong commit mới.
  3. *Bẫy Tự Ý Squash & `git push -f` Trên Nhánh Epic/Feature Nhiều Người Làm Chung (`feat/Phiếu-mua-hàng`, `feat/IO-4775-cross-sale`)*: Một thành viên chạy `reset --soft` + `git push -f` trên nhánh dùng chung khi các thành viên khác vẫn đang làm việc, làm mất trắng commit mới trên remote và gây nhân đôi lịch sử (**Zombie Commits**) khi đồng nghiệp chạy `git pull`.
- **Hậu quả**:
  - Đẩy nhầm hàng chục tính năng chưa nghiệm thu từ `dev`/`uat` thẳng lên Production (`pico`/`nk`/`main`) ẩn dưới 1 commit nhỏ;
  - Xóa sổ ngầm các tính năng hoặc hotfix của đồng nghiệp vừa merge vào Production;
  - Nổ conflict giả hàng loạt trên `dev`/`uat` và làm mất dấu tác giả (`git blame`) của cả đội.
- **Phòng ngừa (Safe Squash Protocol v4)**:
  1. **Quy Tắc Luồng Môi Trường Một Chiều (One-Way Environment Promotion)**: Chỉ merge 1 chiều từ `feat/*` sang `dev`/`uat`; **CẤM TUYỆT ĐỐI** merge ngược `dev` hoặc `uat` vào nhánh `feat/*` hay `fix/*`.
  2. **Kiểm Toán Chống Nhiễm Nhánh & Đồng Bộ Gốc Bắt Buộc Trước Khi `reset --soft`**:
     - Luôn chạy `git log origin/pico..HEAD --format="%an" | sort -u` và `git log origin/pico..HEAD --merges --oneline` trước khi squash.
     - Nếu nhánh sạch: Bắt buộc chạy `git rebase origin/pico` (hoặc `git merge origin/pico`) **TRƯỚC KHI** chạy `git reset --soft origin/pico`, và kiểm tra `git diff --cached --stat` khớp 100% phạm vi ticket.
     - Nếu nhánh đã trót nhiễm `dev`/`uat`: **CẤM dùng `reset --soft` trực tiếp**; bắt buộc dùng **Clean Cherry-Pick Extraction** (`git checkout -B <branch> origin/pico && git cherry-pick <clean-shas>`).
  3. **Phối Hợp Nhánh Epic Đa Thành Viên & `--force-with-lease`**: Tách nhánh con cá nhân `feat/<dev>/<jira>-<subtask>` từ nhánh `epic/<jira>`; cấm squash giữa chừng trên nhánh chung và luôn dùng `git push --force-with-lease` thay cho `git push -f`.

## 67. Bẫy Rơi Trường Phụ Thuộc (`names`) Trong Projection `query.fields`, Ngược Thứ Tự Giữa `ProductEntityOverrideResolver` Và `ProductNameHelper`, Lọc `viewWeb` Hậu Phân Trang Làm Lệch `total` & Ghi Đè Tên Vùng Bán Khi Merge `PromotionProduct` / `ProductBundle` (`core`, `ecom-catalog`, `ecom-marketing`, `ecom-ecommerce` — IO-5006 / ADR-0018)
- **Anti-pattern**:
  1. *Bẫy Rơi Trường Phụ Thuộc (`names`) Khi Client Truyền Projection Rút Gọn `query.fields`*: Các Storefront (`nk-desktop-web`, `nk-mobile-web`, `ecom-desktop-web`, `ecom-mobile-web`, `cnow-web`) gọi `GET /api/product?fields=id,name,slug,avatar,...` mà không liệt kê `names`. Nếu Repository chỉ truyền nguyên chuỗi `query.fields` vào Mongoose `.select()`, trường `names` bị loại khỏi kết quả đọc từ MongoDB trước khi đến tầng `PriceManagementService.buildProductData`, khiến `ProductNameHelper.resolveProductName()` luôn thấy `product.names === undefined` và trả về tên gốc ERP (ví dụ: `"MÁY HÚT BỤI DEERMA DX115C"` thay vì `"Máy hút bụi cầm tay Deerma DX115C"`).
  2. *Bẫy Ngược Thứ Tự Ưu Tiên Giữa `ProductEntityOverrideResolver` (Cấp Pháp Nhân `NK`/`PICO`) Và `ProductNameHelper` (Cấp Vùng Bán Hàng `EC12`/`EC02`/`EC22`)*: Nếu gọi `ProductNameHelper.applyResolvedName(product, saleRegion)` **trước** hoặc bên ngoài `PriceManagementService.buildProductData`, rồi bên trong `buildProductData` lại gọi `ProductEntityOverrideResolver.applyToProducts([product], legalEntityCode)`, thì `entityOverrides[NK].name` (cấp pháp nhân rộng hơn) sẽ ghi đè ngược mất tên vùng bán hàng cụ thể (`names[EC12].name.vi`).
  3. *Bẫy Lọc Ẩn Sản Phẩm Theo Vùng (`viewWeb === false`) Bằng `.filter()` Trong Bộ Nhớ Sau Khi `paginate()`*: Thực hiện `products.filter(p => ProductNameHelper.isViewableOnWeb(p, saleRegion))` sau khi đã chạy `productRepository.paginateOpenForSale()` làm số phần tử thực tế trên trang bị hụt (ví dụ trang 20 SP chỉ còn 14 SP) và tổng số `total` / `pages` bị sai lệch so với dữ liệu hiển thị.
  4. *Bẫy Ghi Đè Tên Sản Phẩm Đã Phân Giải Khi Merge Snapshot `PromotionProductModel` / `FlashSaleProductModel` Hoặc Ghi Đè Tên Tuỳ Chỉnh Của `ProductBundle`*:
     - Trong `PromotionService` và `FlashSaleService` (`ecom-marketing`), lệnh `Object.assign(p, productData)` hoặc `{ ...productData, ...item, name: item.name || productData.name }` lấy `item.name` (tên ERP tĩnh lưu lúc tạo chương trình khuyến mãi) ghi đè ngược lên `productData.name` (tên đã phân giải theo vùng bán hàng từ `PriceManagementService`).
     - Ngược lại, trong `ProductBundleService.getProductBundlesAllowForProduct`, nếu không xóa `names` và `entityOverrides` trên object sản phẩm mua kèm trước khi đẩy qua `PriceManagementService.buildProductData`, bước `buildProductData` sẽ ghi đè mất tên tuỳ chỉnh của gói mua kèm (`e.productName`) do Admin cấu hình khi `displayOnWebsite && e.showOnWebsite`.
- **Hậu quả**:
  - Trang danh mục (`/hut-bui.c`), kết quả tìm kiếm, Flash Sale và Khuyến mãi trên `nguyenkim.com` hiển thị tên gốc ERP viết hoa/khác thuật ngữ miền (`"MÁY HÚT BỤI DEERMA DX115C"`, `"Điều hòa Daikin..."`), bất nhất hoàn toàn với trang Chi tiết sản phẩm PDP (`"Máy hút bụi cầm tay Deerma DX115C"`, `"Máy lạnh Daikin..."`);
  - Tìm kiếm từ khóa theo phương ngữ vùng miền (như `"Máy lạnh"`) không khớp được các sản phẩm chỉ lưu `"Máy lạnh"` trong `names.name.vi`;
  - Sản phẩm bị tắt `viewWeb: false` tại vùng đang chọn vẫn lọt ra danh sách hoặc làm lệch phân trang.
- **Phòng ngừa (ADR-0018)**:
  1. **Tự Động Bổ Sung `,names` Tại `ProductRepository` & Xóa `names` (`stripNames = true`) Tại Đầu Ra**:
     - Trong `ProductRepository.listOpenForSale()` và `paginateOpenForSale()`, nếu `query.fields` có chứa `name` nhưng thiếu `names`, tự động nối thêm `,names` trước khi truy vấn MongoDB.
     - Sau khi phân giải xong `product.name`, gọi `ProductNameHelper.applyResolvedName(product, saleRegion, 'vi', true)` để xóa trường `names` khỏi JSON trả về Storefront.
  2. **Chuẩn Hóa Thứ Tự Phân Giải Đa Tầng Tập Trung**:
     - *Sản phẩm thường (`PriceManagementService.buildProductData`)*: Chạy `ProductEntityOverrideResolver.applyToProducts([product], legalEntityCode)` **trước**, sau đó mới chạy `ProductNameHelper.applyResolvedName(product, saleRegion, 'vi', true)` để đảm bảo thứ tự ưu tiên: **Vùng bán hàng (`names[saleRegion]`) $\rightarrow$ Pháp nhân (`entityOverrides[legalEntityCode]`) $\rightarrow$ Tên gốc (`ProductModel.name`)**.
     - *Sản phẩm mua kèm (`ProductBundleService.getProductBundlesAllowForProduct`)*: Áp dụng thứ tự 4 tầng: **(1) Tên gói mua kèm (`e.productName` khi `displayOnWebsite && e.showOnWebsite`) $\rightarrow$ (2) Tên vùng bán hàng (`names[saleRegion]`) $\rightarrow$ (3) Tên pháp nhân (`entityOverrides[legalEntityCode]`) $\rightarrow$ (4) Tên gốc (`ProductModel.name`)**, và xóa `names` + `entityOverrides` trước khi gọi `buildProductData`.
     - *Đơn hàng (`ecom-ecommerce`)*: Khi tạo đơn (`OrderService.create`), **giữ nguyên tên gốc ERP** trong DB `OrderModel.products[].name` để bảo toàn chứng từ Kế toán/Hóa đơn điện tử/Odoo/WMS; khi hiển thị lịch sử/chi tiết đơn cho khách (`OrderInfoService.paginate` & `getDetail`), phân giải động tên theo `saleRegion` của đơn (hoặc header `sale-region`) và bảo toàn tên custom bundle.
  3. **Lọc `viewWeb: false` Trực Tiếp Trong MongoDB (`applySaleRegionFilter`), Non-Sparse B-tree Index & Regex Fallback Cho Tìm Kiếm `'names.name.vi'`, `'entityOverrides.name.vi'`**:
     - Trong `ProductRepository.applySaleRegionFilter(cond, saleRegion)`, đẩy điều kiện `$not: { $elemMatch: { saleRegionCode: saleRegion, viewWeb: false } }` trực tiếp vào query MongoDB.
     - **Cấm sửa trực tiếp Compound Text Index hiện hữu** (vì MongoDB chỉ cho phép 1 Text Index/collection) và **cấm dùng `sparse: true` cho các trường trong `textSearchFields`** (vì MongoDB Query Planner từ chối sparse index trong nhánh `$or` kết hợp `$text` do không đảm bảo độ phủ toàn tập document). Thay vào đó, khai báo **Standard (non-sparse) B-tree Index** (`{ background: true }`) cho `articleCode`, `names.name.vi`, `entityOverrides.name.vi` kèm cơ chế tự phục hồi `ensureNonSparseIndex` (tự drop index lệch option `code 85` và tạo lại) và fallback `buildRegexFallbackQuery` trong `BaseRepository.paginate/list/find` khi `$text` dưới `$or` bị từ chối.
  4. **Bảo Toàn Tên Đã Phân Giải Khi Merge `PromotionProduct` / `FlashSaleProduct`**:
     - Luôn đặt `name: productData?.name || item.name` sau khi spread/assign snapshot khuyến mãi hoặc Flash Sale.


## 68. Bẫy Ép Header Mobile 1 Hàng Gây Đè Lấn Chữ Và Icon (`Mi... am 👤 🛒`), Bẫy Cưỡng Bức Fallback QuickMenu Làm Ô Nhiễm Trang Chủ, Bẫy Lửng Lơ Sticky CTA Chân Trang PDP (`bottom-12`) & Hardcode Mã Màu Thương Hiệu Cố Định (`bg-[#BC0000]`) Trong Hệ Thống Đa Pháp Nhân (Storefront Multi-Brand `cnow-web`)
- **Anti-pattern**:
  1. *Bẫy Dồn Header Mobile Vào 1 Hàng Khiến Chữ Khu Vực Đè Lấn Avatar & Giỏ Hàng (`Mi... am 👤 🛒`)*: Trên viewport điện thoại hẹp (390px–440px), việc cố gắng nhồi nhét cả Search Input, Nút chọn Khu vực ("Miền Nam"), Nút Tài khoản và Giỏ hàng vào cùng 1 hàng duy nhất khiến ô tìm kiếm chèn ép không gian; text khu vực bị co rút thành `"Mi... am"` và đè chồng lên avatar tài khoản và nút giỏ hàng.
  2. *Bẫy Hardcode Mã Màu Hex Cố Định (`bg-[#BC0000]`, `stroke="#F00000"`) Phá Vỡ Hệ Thống Token Đa Pháp Nhân*: Đặt cứng mã màu hex của một thương hiệu cụ thể (như màu đỏ `#BC0000` của Nguyễn Kim) lên các component dùng chung trong `@cnow/views-mobile` khiến khi chạy trên thương hiệu khác (như Pico với tông đỏ `#ee2e24` / `#d62218`) thì giao diện bị lệch màu sắc và không thể đồng bộ qua `[data-legal-entity="PICO"]`.
  3. *Bẫy Tự Ý Ép Fallback QuickMenu Từ MegaMenu Khi API Marketing Rỗng*: Khi API Marketing chưa cấu hình hoặc trả về danh sách `quickMenu: []`, việc tự ý fallback lấy 10 danh mục từ `megaMenu.slice(0, 10)` làm xuất hiện một khối 10 ô danh mục lớn chiếm trọn diện tích nằm chen ngang giữa Banner Slider và Flash Sale, phá vỡ hoàn toàn cấu trúc trang chủ gốc (bản gốc nối thẳng từ Banner Slider xuống Flash Sale "Deal HOT").
  4. *Bẫy Đặt Sticky Action Bar Lơ Lửng Ở `bottom-12` (Hở Đáy 48px) & Nút Chat Tròn Che Khuất Màn Hình Trên Mobile*: Mặc định gán `bottom-12` cho thanh Sticky Mua hàng trên trang Chi tiết sản phẩm (PDP) do ngộ nhận có Bottom Navigation Bar, khiến thanh nút bấm bị hở một khoảng trống 48px ở đáy màn hình; đồng thời nút Chat tròn nổi (`Liên hệ hỗ trợ`) che khuất thanh CTA Mua ngay và đè lên chân trang.
  5. *Bẫy Gọi Trực Tiếp `.trim()` / `.toLowerCase()` Trên Trường BFF/API Chưa Kiểm Tra Kiểu Dữ Liệu (`api?.bankName?.trim is not a function`)*: Gọi các hàm chuỗi trực tiếp trên thuộc tính đối tượng trả về từ API bên thứ ba (hoặc mock data cấu hình ngân hàng trả về kiểu số `970407` thay vì chuỗi), gây crash Runtime TypeError làm sập toàn bộ luồng SSR/RSC của Storefront.
- **Hậu quả**:
  - Giao diện Header Mobile bị vỡ nát, mất thẩm mỹ và gây ức chế cho người dùng khi bấm nhầm giữa chọn vùng và tài khoản;
  - Lệch chuẩn thương hiệu khi mở rộng sang hệ thống đa pháp nhân (Multi-Brand Pico & Nguyễn Kim);
  - Trang chủ Mobile bị ô nhiễm layout bởi các ô danh mục thừa không có trong chiến dịch marketing thật;
  - Thanh Mua ngay trên PDP bị lơ lửng, tạo cảm giác lỗi UI thô thiển;
  - Lỗi sập trang trắng xóa (Runtime TypeError) khi API trả dữ liệu không đúng dạng chuỗi thuần túy.
- **Phòng ngừa**:
  1. **Chuẩn Hóa Header Mobile 2 Hàng Cố Định Độc Lập 1:1 (`MobileShellLayout`)**:
     - *Hàng 1 (`h-[47px]` relative)*: Hamburger Menu 3 vạch trắng bên trái (`w-[47px] h-[47px] absolute left-0 top-0`) + Logo thương hiệu căn giữa + Cụm Tài khoản & Giỏ hàng (`absolute right-0 top-0 h-[47px] flex gap-2`) với avatar tròn và giỏ hàng có badge cam (`bg-[#E89700]`).
     - *Hàng 2*: Ô tìm kiếm nền trắng chiếm 80% (icon kính lúp màu thương hiệu bên trái) + Nút chọn khu vực bo mờ `bg-white/30` chiếm 20% bên phải.
  2. **Ánh Xạ Semantic Design Tokens Thay Cho Mã Hex Cứng**:
     - Thay `bg-[#BC0000]` bằng `bg-[var(--brand-primary-hover)]` và `stroke="#F00000"` bằng `stroke="var(--brand-primary)"`. Giữ nguyên 100% khả năng thích ứng động theo `[data-legal-entity="NK"]` và `[data-legal-entity="PICO"]`.
  3. **Tôn Trọng Dữ Liệu Marketing Gốc Của QuickMenu (`home-view`)**:
     - Chỉ render `QuickMenu` khi `quickMenu && quickMenu.length > 0`. Cấm tuyệt đối ép fallback từ `megaMenu` nếu API không trả về.
  4. **Bám Sát Đáy `bottom-0` Cho Thanh Sticky Action Bar & Cô Lập Nút Chat Theo Pháp Nhân**:
     - Cố định thanh CTA Mua ngay trên PDP tại `bottom-0` (`fixed right-0 bottom-0 left-0 z-40`); ẩn nút Chat tròn nổi trên Nguyễn Kim Mobile (`legalEntity === 'NK'`) để giải phóng trọn vẹn khu vực thao tác dưới chân trang.
  5. **Ép Kiểu Phòng Vệ Trước Khi Thao Tác Chuỗi (Defensive String Coercion)**:
     - Luôn bọc an toàn: `typeof val === 'string' ? val.trim() : (val != null ? String(val).trim() : '')` trước khi gọi `.trim()`, `.toLowerCase()`, hoặc `.slice()`.


## 69. Bẫy Lọt Giao Dịch `paidAmount <= 0` Qua Cổng Kiểm Tra Lệch Tiền (`TC-STRESS-014`), Falsy Check `0` Làm Mất `bankTransactionAmount`, Nhân Đôi Tiền WMS Do Thiếu Atomic CAS `{ status: { $ne: SUCCESS } }` & Nhận Diện Nhầm `VA` Thành `CYBERSOURCE` (`core`, `ecom-finance`)
- **Anti-pattern**:
  1. *Bẫy Điều Kiện `paidAmount > 0` Khi Kiểm Tra Lệch Tiền (`TC-STRESS-014`)*: Viết `if (expectedAmount > 0 && paidAmount > 0)` trong hàm `isPaidAmountMismatch` khiến khi callback/IPN giả mạo hoặc lỗi truyền `paidAmount = 0` hoặc số âm thì hàm trả về `false` (không lệch tiền), dẫn đến đơn hàng bị đánh dấu `SUCCESS` với số tiền thực thu 0 đồng.
  2. *Bẫy Kiểm Tra Falsy `if (params.paidAmount)` Khi Ghi Nhận Lệch Tiền*: Khi `paidAmount === 0`, điều kiện `if (params.paidAmount)` nhận giá trị `false` trong JavaScript, khiến trường `bankTransactionAmount: 0` không được lưu vào DB để kế toán đối soát.
  3. *Bẫy Cập Nhật Giao Dịch Không Kèm Điều Kiện Nguyên Tử `{ status: { $ne: SUCCESS } }` Trong Consumer*: Trong `PaymentTransactionConsumerService`, gọi `updateOne({ _id: trans._id }, { status: SUCCESS })` rồi phát luôn `TopicFinanceOrderPaidMessage` khiến khi nhận 2 webhook/IPN trùng lặp đồng thời, sự kiện đơn hàng đã thanh toán bị bắn 2 lần, làm `OrderPaidConsumerService` cộng dồn `incPaidAmount` bên WMS gấp đôi.
  4. *Bẫy Kiểm Tra `merchantSecretKey` Trước Các Trường `VA` Trong `resolvePaymentProviderGateway()`*: Kiểm tra `info.merchantSecretKey` (`CYBERSOURCE`) trước `info.systemName` / `eksPrivateKey` / `pgpPrivateKey` khiến các bản ghi cấu hình `VA` cũ có chứa sẵn trường `merchantSecretKey` bị suy luận nhầm thành `CYBERSOURCE`.
- **Hậu quả**:
  - Thất thoát tài sản nghiêm trọng nếu callback `0 VND` hoặc số âm vượt qua cổng quyết toán và kích hoạt xuất kho WMS;
  - Nhân đôi số tiền đã thu (`incPaidAmount`) trên phiếu xuất kho WMS khi đối tác thanh toán gửi lặp IPN;
  - Mất dấu số tiền `0` trong lịch sử đối soát và định tuyến sai cổng thanh toán cho các bản ghi legacy.
- **Phòng ngừa**:
  1. **Chặn Cứng `paidAmount <= 0` / `NaN` & Kiểm Soát Dung Sai Số Thực IEEE 754**:
     - Trong `TcbEcomSettlementService.isPaidAmountMismatch` và toàn bộ các cổng (`OnePay`, `Payoo`, `TCB Domestic`), khi `expectedAmount > 0`: nếu `!Number.isFinite(paidAmount) || paidAmount <= 0` hoặc độ lệch vượt ngưỡng dung sai IEEE 754 ($\le 0.01\text{ VND}$), bắt buộc trả về `true` (`AMOUNT_MISMATCH`), ghi log `[ACCOUNTING_ALERT]` và không phát sự kiện thanh toán thành công.
  2. **Kiểm Tra Tường Minh `!== undefined && !== null` Thay Cho Falsy Check**:
     - Luôn dùng `if (params.paidAmount !== undefined && params.paidAmount !== null)` khi gán `bankTransactionAmount` để bảo toàn giá trị `0`.
  3. **Bắt Buộc Atomic CAS `{ status: { $ne: PaymentTransactionStatus.SUCCESS } }` Tại Consumer**:
     - Trong `PaymentTransactionConsumerService`, chỉ phát `TopicFinanceOrderPaidMessage` khi `updateOne({ _id: trans._id, status: { $ne: PaymentTransactionStatus.SUCCESS } }, ...)` thực sự cập nhật thành công (`updated === true`).
  4. **Ưu Tiên Kiểm Tra Trường Đặc Trưng `VA` Trước `CYBERSOURCE` & Dùng `PaymentSecurityHelper`**:
     - Trong `resolvePaymentProviderGateway()`, kiểm tra các trường của `VA` (`systemName`, `eksPrivateKey`, `pgpPrivateKey`, `noOfVariableLayer`) trước `CYBERSOURCE`; sử dụng `PaymentSecurityHelper` (`timingSafeEqualHex`, `sanitizeRedirectUrl`, `sanitizeFileName`, `buildNextTransCode`) cho mọi cổng thanh toán.


## 70. Bẫy Mặc Định `AllowSaleType.ONLINE` Khi Đơn Hàng Thiếu `order.source` (`orderSource == null`) Làm Lệch Điều Phối Cổng Thanh Toán & Trả Góp Giữa Đơn POS/App Và Đơn Website (`core`, `ecom-ecommerce`, `ecom-finance`, `ecom-admin`)
- **Anti-pattern**:
  1. *Fallback `AllowSaleType.ONLINE` Khi `!source` Trong `resolveOrderSourceAllowSale()`*: Giả định mọi đơn hàng không có `source` hoặc không tìm thấy `orderSource` đều là đơn `ONLINE`, trong khi thực tế trên Cnow OMS các đơn tạo trực tiếp bởi nhân viên bán hàng trên POS/Sale App (`app-api/order`, `platform: OrderCreatePlatform.APP`, `mode: OrderCreateMode.MANUAL`) không gán `order.source` (`undefined`/`null`).
  2. *Không Truyền `allowSale` Theo Nguồn Đơn Khi Lấy `paymentMethods` Ở Chi Tiết Đơn (`OrderController.getDetail`) Hoặc Khi Tạo Link Trả Góp (`PayooInstallmentService`, `PayooService`, `InstallmentLinkService`)*: Gọi `getPaymentMethods(productIds, legalEntityCode)` hoặc `resolveBasePaymentMethodsFromConfig(..., AllowSaleType.ONLINE)` cố định khiến đơn Offline tại siêu thị bị áp nhầm quy tắc cổng thanh toán/trả góp của kênh Online.
  3. *Ghi Cứng Phiên Bản Tài Liệu Kỹ Thuật (`Techcombank Ecom (v1.2.5)`) Lên Nhãn Giao Diện Người Dùng*: Hiển thị chuỗi `(v1.2.5)` hoặc tên dài trên các dropdown/tag quản trị và popup thanh toán.
- **Hậu quả**:
  - Đơn hàng bán trực tiếp tại siêu thị/chi nhánh (POS/Sale App) bị điều phối nhầm sang cổng thanh toán hoặc gói trả góp dành riêng cho Website Online (hoặc ngược lại);
  - Nhãn giao diện thiếu nhất quán giữa Admin Portal và Storefront.
- **Phòng ngừa**:
  1. **Mặc Định `AllowSaleType.OFFLINE` Cho Đơn Không Rõ Nguồn (`!source` / `orderSource == null`)**:
     - Trong `resolveOrderSourceAllowSale(source)` (`core` và `ecom-admin`): nếu `!source` thì trả về `AllowSaleType.OFFLINE`; nếu có `source.allowSale` hợp lệ thì trả về `source.allowSale`; nếu suy diễn theo `group` thì `warehouse -> offline`, `agency/enterprise -> b2b`, `website/market/teleSale/social/dropship -> online`, và mặc định khi không khớp `group` là `offline`.
  2. **Truyền Đúng `allowSale` Theo Ngữ Cảnh (Đơn Hàng vs Giỏ Hàng/PDP) & Bảo Toàn `validateInventory()`**:
     - Khi tra cứu cho **Đơn hàng** (`OrderService.create`, `OrderController.getDetail`, `PayooInstallmentService.resolveOrderInstallmentProvider`, `PayooService.generatePaymentLink`, `InstallmentLinkService.resolveProvider`), luôn phân giải `allowSale` từ `order.source` / `order.orderSource` (mặc định `OFFLINE` nếu thiếu nguồn).
     - Khi tra cứu cho **Giỏ hàng Website** (`ShoppingCartController`) hoặc **Trang sản phẩm PDP** (`getProductInstallmentView`), truyền tường minh `AllowSaleType.ONLINE`.
     - Giữ nguyên logic kiểm tồn kho hiện hành tại `OrderService.validateInventory()`.
  3. **Chuẩn Hóa Nhãn Hiển Thị Cổng Thanh Toán TCB**:
     - Thống nhất sử dụng nhãn ngắn gọn: `TCB Ecom PGW`, `TCB CyberSource`, `TCB VA (H2H)`.


## 71. Bẫy Vòng Lặp Reload `router.replace('?' + query, { shallow: true })` Trên Dynamic Route Next.js 13, Re-latch `props.query` SSR, Đẩy Nhầm Về `/search-order` Do `ERR_CANCELED` / `401 OptionalUserAuthGuard` & Ghi Đè Thang Spacing Tailwind `1..6` Trên Desktop Storefront (`nk-*-web`, `ecom-*-web` — IO-4931)
- **Anti-pattern**:
  1. *Bẫy Gọi `router.replace('?' + newQuery, undefined, { shallow: true })` Thiếu `pathname` Pattern Trên Dynamic Route `/checkout/[provider]/[type]`*: Trong Next.js 13 Pages Router, khi đứng ở route động (ví dụ `/checkout/payoo/installment`), truyền chuỗi query trần `'?' + newQuery` vào `router.replace` khiến Next Router không đối khớp được dynamic route pattern `/checkout/[provider]/[type]`, vô hiệu hóa cờ `shallow: true` và liên tục gọi lại `getServerSideProps` (`_next/data/.../checkout/payoo/installment.json`).
  2. *Bẫy Gộp Mù `{ ...(props.query || {}), ...(router.query || {}) }` Làm Sống Lại `status='1'` Từ SSR*: Sau khi xóa các tham số callback tạm thời trên URL trình duyệt, object `props.query` ban đầu từ SSR vẫn giữ nguyên `status: '1'`, `checksum`, `totalAmount`, `paymentFee`. Việc merge `props.query` vào `router.query` làm `captureTransientCallbackSignal` và nhánh cleanup `CONFIRMED_PAID` kích hoạt đan xen vô hạn (ping-pong loop).
  3. *Bẫy `CartContainer` Toàn Cục (`_app.tsx`) Bắt Mọi Error Và Đẩy Khách Về `/search-order`*: `useEffect(..., [router])` trong `CartContainer` tự động gọi `GET api/order/:id/detail` mỗi khi tham chiếu `router` thay đổi và gọi `router.push('/search-order')` trong khối `catch` cho **bất kỳ lỗi nào** — bao gồm cả `ERR_CANCELED` (request bị abort khi chuyển trang), `429`/`5xx`, hoặc `401 Unauthorized` khi `OptionalUserAuthGuard` ở Backend từ chối cookie `token` hết hạn trên đơn hàng đặt bởi khách vãng lai.
  4. *Bẫy Port Nguyên Xi Class Spacing Tailwind Chuẩn (`p-5`, `gap-3`, `px-3`) Sang `nk-desktop-web` / `ecom-desktop-web`*: Trong `tailwind.config.js` của 2 repo Desktop Next.js 13, thang `spacing` `1..6` bị ghi đè cứng (`1: '8px', 2: '12px', 3: '16px', 4: '24px', 5: '32px', 6: '48px'`), làm `p-5` phình từ `20px` lên `32px` và `gap-3` phình từ `12px` lên `16px`; đồng thời việc hiển thị hộp thông báo `"Sản phẩm không thuộc chính sách trả góp."` trên PDP cho mọi SKU không hỗ trợ gây nhiễu vùng CTA Mua ngay.
- **Hậu quả**:
  - Khách hàng thanh toán trả góp thành công trên cổng Payoo quay về `/checkout/payoo/installment?orderNumberId=...&status=1&...` bị nháy reload trang liên tục rồi bị văng thẳng sang trang tra cứu `/search-order` thay vì thấy màn hình xác nhận đơn hàng;
  - Popup `"Sản phẩm không hỗ trợ trả góp"` trên Desktop bị lệch khoảng cách `4px–12px` so với thiết kế Figma.
- **Phòng ngừa**:
  1. **Dọn URL Callback Một Lần Bằng `window.history.replaceState` & Khóa `hasClearedCallbackSignalRef`**:
     - Trên `/checkout/confirm` và `/checkout/[provider]/[type]`, tuyệt đối không gọi `router.replace('?' + query)` để xóa query tạm thời; sử dụng `window.history.replaceState(window.history.state, '', buildCleanCheckoutConfirmUrl(...))` kết hợp `hasClearedCallbackSignalRef` để giữ nguyên trạng thái DOM mà không kích hoạt lại Next Router / `getServerSideProps`, và bao gồm đầy đủ `totalAmount`, `paymentFee`, `token` trong `TRANSIENT_CALLBACK_QUERY_KEYS`.
  2. **Cô Lập `CartContainer` Toàn Cục & Chỉ Chuyển Hướng `/search-order` Khi HTTP `404` Thực Sự (`fetchOrderDetailClientSafe`)**:
     - Bỏ qua các route xác nhận đơn đã tự quản lý vòng đời (`/checkout/confirm`, `/checkout/[provider]/[type]`) trong `CartContainer` toàn cục và ổn định hàm `getOrderDetail` bằng `useCallback`.
     - Trong `fetchOrderDetailClientSafe`, nếu gặp `401` thì tự động retry 1 lần với cờ `skipAuthHeader` (bỏ header `Authorization` từ cookie cũ), phân loại `ERR_CANCELED` / `ECONNABORTED` / `ERR_NETWORK` / `429` / `>=500` là `transientError`, và **chỉ gọi `router.push('/search-order')` khi `result.notFound && !result.transientError` (`HTTP 404`)**.
  3. **Bắt Buộc Dùng Arbitrary Pixel Utilities Trên `nk-desktop-web` & `ecom-desktop-web` Và Ẩn Thông Báo `unsupported` Trên PDP**:
     - Khi hiện thực thiết kế Figma trên `nk-desktop-web` và `ecom-desktop-web`, luôn dùng class pixel tường minh (`p-[20px]`, `gap-[12px]`, `px-[12px]`, `mb-[16px]`) thay cho thang `1..6` đã bị override.
     - Trên trang Chi tiết sản phẩm (PDP) của cả 5 Storefront repos, ẩn hoàn toàn hộp thông báo khi sản phẩm không thuộc chính sách trả góp (`unsupported` / `unsupported_lines`), chỉ giữ thông báo `below_min_amount` trên PDP và `disabledNote` ở bước chọn thanh toán trong Giỏ hàng.


## 72. Bẫy Dùng Chung 1 Base URL Cho Cả Thanh Toán Và Đối Soát TCB Non-Prod (`api-uat.onemount.dev` vs `api-payment-uat.vinid.dev`), Xung Đột MongoDB TTL Index `Code 85` Khi Giảm TTL Xuống 45 Ngày, Hardcode Đơn Pháp Nhân (`@pico.com.vn` / `fee: 0`) & Lỗi `ts-jest` Symlinked Enum `@Prop` (`core`, `ecom-finance`, `ecom-admin`)
- **Anti-pattern**:
  1. *Bẫy Giả Định Cùng Một Gateway Host Phục Vụ Cả Thanh Toán Lẫn Đối Soát Lô V2 Trên Non-Prod & Truyền Nhầm `reconcileBaseUrl` Vào `SHARED_OAUTH2` / Inquiry Fallback*: Mặc định ghép `ecomBaseUrl` (`https://api-uat.onemount.dev`) với `/partners/payment/v2/transaction/reconciliation-report` khiến request đối soát bị chặn bởi Cloudflare Worker (`Error 1101`) hoặc `404` khi Techcombank tách riêng host đối soát sang `https://api-payment-uat.vinid.dev` với đường dẫn có tiền tố `/ecom-gateway/partners/payment/v2/transaction/reconciliation-report`. Ngược lại, nếu lấy `reconcileBaseUrl` (`api-payment-uat.vinid.dev`) truyền vào `getReconcileAccessToken()` ở chế độ `SHARED_OAUTH2` hoặc truyền vào `fallbackFetchViaTransactionInquiry()` (`/partners/transaction/inquiry`), hệ thống sẽ gọi nhầm API lấy Token / Inquiry sang host chỉ phục vụ đối soát.
  2. *Bẫy Chỉ Sửa Giá Trị `expires` Trong `@Prop({ index: { expires: 3888000 } })` Mà Không Có Cơ Chế `collMod` Tự Phục Hồi*: Khi giảm thời gian lưu trữ `PaymentGatewayLog` từ 90 ngày (`7,776,000` giây) xuống 45 ngày (`3,888,000` giây), việc chỉ sửa tham số `expires` trong Mongoose schema decorator khiến MongoDB giữ nguyên index `time_1` cũ (90 ngày) hoặc văng lỗi `MongoServerError: IndexOptionsConflict (Code 85: Index with name: time_1 already exists with different options)` khi khởi tạo ứng dụng.
  3. *Bẫy Hardcode Đơn Pháp Nhân (`@pico.com.vn` / `@nguyenkim.com`, Địa Chỉ Cố Định `173 Xuan Thuy`, Sample Keys) & Gán Cứng `fee: 0, tax: 0` Trong Nhánh Inquiry Fallback*: Đặt cứng email fallback `@pico.com.vn`, địa chỉ Hà Nội hoặc khóa mẫu CyberSource trong code dùng chung cho cả `NK` và `PICO`; đồng thời gán cứng `fee: 0, tax: 0, netAmount: grossAmount` trong `fallbackFetchViaTransactionInquiry()` làm sai lệch số liệu phí/thuế thực tế nếu ngân hàng có trả về `fee_amount` / `tax_amount` / `accounted_amount`.
  4. *Bẫy Thiếu `{ type: String }` Trong `@Prop()` Enum Của `@internal/core` & Đặt `isolatedModules: true` Trực Tiếp Trong `tsconfig.json`*: Khai báo `@Prop({ enum: MyEnum })` không kèm `type: String` trên model trong `core` (liên kết qua symlink `@internal/core`) làm TypeScript 5.9 LanguageService trong `ts-jest` crash với lỗi `TypeError: Cannot read properties of undefined (reading 'sourceFile')`. Nếu sửa bằng cách thêm `"isolatedModules": true` thẳng vào `tsconfig.json` của microservice sẽ làm `nest build` thất bại hàng loạt với lỗi `TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'`.
- **Hậu quả**:
  - Đối soát tự động/thủ công TCB trên UAT thất bại hoặc gọi nhầm host khi lấy OAuth2 token và truy vấn giao dịch đơn lẻ;
  - Collection `paymentGatewayLog` không được rút ngắn TTL xuống 45 ngày trên DB hiện hữu và có nguy cơ văng lỗi `IndexOptionsConflict` khi deploy;
  - Giao dịch của Nguyễn Kim (`NK`) bị đóng dấu địa chỉ/email của Pico (`PICO`) khi thiếu thông tin khách hàng, và lệch số tiền ròng khi đối soát qua nhánh dự phòng;
  - Hỏng pipeline `nest build` hoặc crash `npm test` trên `ecom-finance`.
- **Phòng ngừa**:
  1. **Phân Giải Tách Biệt `paymentBaseUrl` Và `reconcileBaseUrl` Qua `resolveTcbReconcileTarget()`**:
     - Hỗ trợ trường cấu hình độc lập `ecomReconcileBaseUrl` (cấp Provider và cấp Branch Mapping) cùng ENV `TCB_ECOM_RECONCILE_BASE_URL` / `TCB_ECOM_RECONCILE_ENDPOINT`.
     - Trong `resolveTcbReconcileTarget()`, tự động chuẩn hóa `https://` và dấu `/` đầu chuỗi, tự động chọn `/ecom-gateway/partners/payment/v2/transaction/reconciliation-report` khi host đối soát thuộc `*.vinid.dev` (nếu chưa cấu hình path riêng), và tự bóc tách `origin` + `pathname` nếu người dùng dán nguyên URL đầy đủ vào ô cấu hình.
     - Giữ nguyên `paymentBaseUrl` (`creds.baseUrl`) cho `SHARED_OAUTH2` Token và `fallbackFetchViaTransactionInquiry()`, chỉ dùng `reconcileTarget.baseUrl` cho HTTP request báo cáo đối soát và `DEDICATED_RECONCILE_TOKEN`.
  2. **Tự Phục Hồi TTL Index Bằng `collMod` Khi Khởi Động (`PaymentGatewayLogRepository.ensureTtlIndex`)**:
     - Cài đặt `OnModuleInit` kiểm tra `collection.indexes()`. Nếu index `time_1` đang có `expireAfterSeconds !== 3888000`, gọi lệnh `db.command({ collMod: collectionName, index: { keyPattern: { time: 1 }, expireAfterSeconds: 3888000 } })` (kèm fallback `dropIndex('time_1')` + `createIndex` nếu MongoDB từ chối `collMod`).
  3. **Phân Giải Động Thông Tin Mặc Định Theo `legalEntityCode` & Bóc Tách Động `fee`/`tax` Trong Inquiry Fallback**:
     - Sử dụng `TcbEcomKeyService.buildDefaultBillingAddress(legalEntityCode)` và domain email theo pháp nhân (`@nguyenkim.com` cho `NK`, `@pico.com.vn` cho `PICO`); xóa toàn bộ khóa mẫu/URL hardcode khỏi source code.
     - Trong `fallbackFetchViaTransactionInquiry()`, đọc động `fee`/`fee_amount`, `tax`/`tax_amount`, `accounted_amount`/`net_amount` từ dữ liệu phản hồi của TCB.
  4. **Khai Báo Tường Minh `type` Trong `@Prop()` Và Đặt `isolatedModules` Riêng Trong `jest.transform`**:
     - Luôn khai báo tường minh `{ type: String }` hoặc `{ type: Number }` trong mọi `@Prop()` có dùng `enum` tại `core`.
     - Cấu hình `["ts-jest", { "tsconfig": { "isolatedModules": true } }]` bên trong `package.json` (`jest.transform`), giữ nguyên `tsconfig.json` cho `nest build` và chạy `npm test` ở chế độ multi-worker mặc định.


## 73. Bẫy MongoDB `17007: Too many text expressions` Bị Nuốt Im Lặng Trong `BaseRepository.paginate`, `@IsOptional()` / `@TransformToNull()` Trên Query DTO & `next build` (`output: 'standalone'`) Xóa Sạch `node_modules` Gốc Xuyên Symlink Worktree (`core`, `ecom-catalog`, `nk-*-web`, `ecom-*-web`)
- **Anti-pattern**:
  1. *Đẩy thêm `$or` phụ vào `BaseRepository.remakeQuery` khi đã khai báo `textSearchFields`*: `BaseRepository.remakeQuery` (`core/src/base.repository.ts`) tự sinh `{ $or: [{ $text: { $search } }, { name: /^.../ }] }` trong `query.$and`, đồng thời `BaseRepository.paginate` bọc `find()` trong `try/catch` trả về `PagingModel([], 0)`. Nếu repository con đẩy thêm bất kỳ `$or` nào khác vào `query.$and` (ví dụ lọc `mode: 'manual' | null` hoặc `compatibleCatIds`), MongoDB chuẩn hóa DNF làm nhân đôi biểu thức `$text` và ném `MongoServerError 17007: Too many text expressions`.
  2. *Dùng `@IsOptional()` cho Nested Object tùy chọn theo chế độ & `@TransformToNull()` cho Query DTO phân trang*: `@IsOptional()` không bỏ qua `{}` trên `@ValidateNested()`, và `@TransformToNull()` từ `@internal/core` biến `?catId=` thành `{ catId: null }` (đi thẳng vào filter MongoDB) kèm nguy cơ lệch singleton `MetadataStorage` khi symlink `core`.
  3. *Chạy `next build` lần thứ 2 trên Git Worktree Next.js `13.5.6` (`output: 'standalone'`) mà không `rm -rf .next` trước*: Hàm `recursiveDelete(distDir, /^cache/)` (`next/dist/lib/recursive-delete.js`) gọi `fs.stat` đi xuyên qua symlink `.next/standalone/node_modules` và xóa đệ quy toàn bộ file trong `{{WORKSPACE_ROOT}}/<repo>/node_modules`.
- **Hậu quả**:
  - Tìm kiếm từ khóa kết hợp lọc chế độ/danh mục trả về `0` kết quả mà không có bất kỳ log lỗi HTTP 500 nào;
  - Văng `400 Bad Request` khi lưu cấu hình chế độ `auto` hoặc lọc sai bản ghi khi truyền query string rỗng;
  - Xóa rỗng `node_modules` của repo gốc và làm gãy hàng loạt build/typecheck (`Cannot find module './impl'`).
- **Phòng ngừa**:
  1. **Khử `$or` phụ bằng Luật De Morgan**: Thay `$or: [{ mode: 'manual' }, { mode: null }]` bằng `{ mode: { $ne: 'auto' }, catId: null }` và thay `$or` kiểm tra tập hợp hợp lệ bằng `{ $nor: [{ mode: 'auto', catId: { $nin: catObjectIds } }] }` (luôn bọc `MongoHelper.toObjectId`).
  2. **Chuẩn hóa Validation & Query Sanitizer**: Dùng `@ValidateIf((o) => !o.propertyId && o.name !== undefined && o.name !== null)` cho nested object tùy chọn theo chế độ; dùng `@Transform` trực tiếp từ `class-transformer` của service chuyển chuỗi rỗng `""` về `undefined`.
  3. **Gỡ Symlink `.next` An Toàn Trước & Sau Build**: Trên mọi Git Worktree Next.js `13.5.6`, bắt buộc chạy `rm -rf .next && ./node_modules/.bin/tsc --noEmit && npm run build && rm -rf .next` (và `unlink <worktree>/node_modules` trước khi `git worktree remove`).


## 74. Bẫy `pnpm run build:dev` (`"aot": false`) Bỏ Lọt Lỗi HTML Template Làm Đứt Gãy Scope Toàn Bộ `@NgModule` (`SettingModule`), `GlobalErrorHandler` Nuốt Lỗi Im Lặng & Mất Cụm Key `i18n` Khi Giải Quyết Merge Conflict (`ecom-admin`)
- **Anti-pattern**:
  1. *Chỉ chạy `pnpm run build` (`build:dev`) khi sửa template HTML trên `ecom-admin`*: Trong `angular.json`, cấu hình `"dev"` và `"local"` đặt `"aot": false` (JIT mode), chỉ đóng gói chuỗi HTML thô mà không biên dịch template lúc build. Một lỗi đóng nhầm thẻ duy nhất (ví dụ mở `<ng-template #nonRsaCryptoTpl>` nhưng đóng bằng `</ng-container>`) vẫn pass `build:dev` 100%, nhưng khi trình duyệt lazy-load `@NgModule` (như `SettingModule` chứa 31 routes), Angular JIT văng ngoại lệ ngay giữa vòng lặp `setScopeOnDeclaredComponents()`, bỏ lại `pipeDefs = null` / `directiveDefs = null` trên toàn bộ các component còn lại trong cùng Module.
  2. *Tin vào DevTools Console trống trơn khi debug `ecom-admin`*: `GlobalErrorHandler.handleError` hiện chỉ kiểm tra lỗi tải chunk (`Failed to fetch dynamically imported module`) mà không `console.error` các lỗi khác, khiến mọi lỗi `NavigationError`, `NG5002`, `NG0302` bị nuốt im lặng.
  3. *Giải quyết xung đột merge cuối file `vi.json` / `en.json` mà không kiểm tra diff với nhánh nền*: Khi nhiều nhánh tính năng cùng chèn cụm key ở cuối file JSON >7.100 dòng, thao tác resolve conflict dễ làm rơi nguyên cụm key của nhánh vừa merge trước đó dù commit gốc vẫn là ancestor của `dev`.
- **Hậu quả**:
  - Sập đồng loạt cả trang bị lỗi lẫn toàn bộ các màn hình cùng `@NgModule` (ví dụ 28/31 trang dưới menu **Thiết lập** văng `NG0302: The pipe 'translate' could not be found` khiến người dùng bấm menu không có phản hồi);
  - Hiển thị key thô (`productVariantGroup.mode-auto`) trên môi trường `dev`/`uat` sau các đợt merge nối tiếp.
- **Phòng ngừa**:
  1. **Bắt Buộc Chạy Build AOT (`pnpm run build:uat` hoặc `pnpm run build:pico`) Trước Khi Merge Vào `dev`**: Mọi thay đổi chạm tới `.html` hoặc `.module.ts` trên `ecom-admin` phải qua cổng `"aot": true` để trình biên dịch Angular bắt 100% lỗi `NG5002` / `NG0302` ngay tại máy local.
  2. **Hook `GlobalErrorHandler.handleError` & `Router.events` Khi Chẩn Đoán Runtime**: Đi từ `window.ng.getDirectives(document.querySelector('router-outlet'))[0]` lên root `R3Injector` để ghi nhận trực tiếp mọi `NavigationError` và exception bị nuốt.
  3. **Kiểm Tra Bảo Toàn Key `i18n` Sau Merge Conflict**: Chạy `JSON.parse` và đối chiếu `git diff <merge-parent-1>..HEAD -- src/assets/i18n/` đảm bảo `0` dòng key hợp lệ của nhánh nền bị xóa ngoài ý muốn.


## 75. Bẫy Gắn Cứng Nút Cổng Thanh Toán Riêng Lẻ (`ModalTcbEcomPayment`) Ngoài Luồng `paymentMethods` & Ẩn Nhầm Danh Sách Phương Thức Thanh Toán Phụ Trên Trang Chi Tiết Đơn Hàng `/orders/[orderId]` (`ecom-*-web`, `nk-*-web`, `cnow-web`)
- **Anti-pattern**:
  1. *Gắn cứng nút cổng thanh toán chuyên biệt trực tiếp trên JSX của `/orders/[orderId].tsx`*: Render khối nút đỏ `[T] Thanh toán online qua Techcombank (QR / App)` (`ModalTcbEcomPayment`) chỉ dựa vào trạng thái đơn hàng mà bỏ qua danh sách phương thức thanh toán hợp lệ của đơn (`order.paymentMethods` / `defaultMethods`).
  2. *Kiểm tra `order.paymentMethods.length > 0` hoặc truyền `systemConfig` (`payment-management`) làm mất danh sách phương thức mặc định*: Khi API chi tiết đơn trả về `paymentMethods: []` hoặc chỉ có 1 mục đơn lẻ, điều kiện `length > 0` chặn fallback về `defaultMethods`; đồng thời việc gọi trực tiếp `expandActiveMethodProviders` kèm `systemConfig` làm rơi baseline `COD` / `bankTransfer` khi không có chiến dịch `payment-management` active.
  3. *Ẩn khối đổi phương thức thanh toán khi `order.paymentMethod === 'COD'` hoặc lọc cứng `item.value !== order.paymentMethod`*: Trên đơn hàng thông thường không đặt cọc (`depositStatus: 'unDeposited'`), khối `<PaymentMethodDetail>` ở đầu trang bị ẩn nên nếu loại bỏ `BANK_TRANSFER` / `QR_CODE` / `CREDIT_CARD` trùng phương thức hiện tại, khách hàng mất hoàn toàn nút thanh toán trực tuyến; tương tự trên đơn `COD` chưa thanh toán sẽ mất toàn bộ danh sách phương thức thanh toán khác.
- **Hậu quả**:
  - Xuất hiện khối nút đỏ Techcombank lệch thiết kế trên Beta (`#B2CW2611068031`) và biến mất toàn bộ danh sách *"Chọn phương thức thanh toán khác"* so với Production (`#B2CW2610309945`).
- **Phòng ngừa**:
  1. **Sử Dụng Pure Helper SSOT `src/utils/order-detail-payment.ts` Trên Cả 4 Repo Next.js 13**:
     - `resolveAvailableOrderPaymentMethods(order.paymentMethods, defaultMethods)` chỉ dùng mảng từ API khi lọc ra **`>= 2` phương thức hợp lệ**; ngược lại fallback về `defaultMethods` theo thương hiệu.
     - `resolveOrderDetailSecondaryPaymentOptions` mở danh sách phương thức khác cho cả đơn `COD` chưa thanh toán, giữ `BANK_TRANSFER` / `QR_CODE` / `CREDIT_CARD` trên đơn `unDeposited`, và chỉ ẩn `BANK_TRANSFER` khi khối `.depositBlock` đã hiển thị QR đặt cọc ở trên.
  2. **Đồng Bộ `OrderDetailPaymentSection.tsx` Trên `cnow-web`**: Hiển thị mục *"Đổi phương thức thanh toán"* dẫn về `/checkout/confirm?orderNumberId=...` cho mọi đơn chưa thanh toán / chưa hủy (kể cả đơn `COD` có `installmentSupported = false`).
  3. **Khóa INV Static Guard Trong Unit Test (`order-detail-payment.test.ts`)**: Quét tĩnh nội dung `src/pages/orders/[orderId].tsx` đảm bảo không import `ModalTcbEcomPayment` và không chứa chuỗi hardcode `Thanh toán online qua Techcombank`.


## 76. Bẫy `new RegExp(query.code, 'gi')` Chặn Tìm Đa Mã Trước `remakeQuery()`, Ghi Đè `query.$or` Của SĐT, `URIError` Từ `decodeURIComponent` & Mất Điều Kiện `hasParent` Khi Nhập Khoảng Trắng (`core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`)
- **Anti-pattern**:
  1. *Ép `query.code = new RegExp(query.code, 'gi')` trong `Repository.paginate()` trước `super.paginate()` hoặc đẩy danh sách `refCode` vào top-level `query.$or`*: Biến chuỗi `"ORD1,ORD2"` thành 1 đối tượng `RegExp` làm vô hiệu hóa `multiValueFields`, biến `{ $in: [...] }` thành `/[object Object]/gi`, gây `COLLSCAN` và ghi đè mất điều kiện `query.$or` của bộ lọc số điện thoại (`shippingAddress.phone` / `alternatePhone`).
  2. *Gọi trực tiếp `decodeURIComponent(query.imei)` và kiểm tra `if (query.hasParent && !query.parentCode)` trước khi làm sạch chuỗi*: Tham số `imei` chứa ký tự `%` lẻ sẽ văng `URIError: URI malformed` (HTTP 500); chuỗi `parentCode = " , "` là truthy làm bỏ qua `{ parentCode: { $exists: true } }`, sau đó bị xóa rỗng khiến tab Đơn tách trả về lẫn toàn bộ đơn thường.
- **Hậu quả**:
  - Không thể tìm kiếm nhiều mã đơn hàng/mã tham chiếu hoặc lệch số liệu giữa Bảng danh sách, Thống kê trạng thái, Thống kê tài chính và Xuất báo cáo S3;
  - Lỗi HTTP 500 khi lọc IMEI có ký tự `%` và rò rỉ sai tập dữ liệu trên tab Đơn tách.
- **Phòng ngừa**:
  1. **Dùng Pure Helper SSOT `applyOrderMultiCodeFilters` & `filterOrderCodesByCodeQuery` (`@internal/core`)**: Gán `{ $regex }` / `{ $in: RegExp[] }` neo `^` trực tiếp lên từng trường (`MAX_MULTI_CODE_ITEMS = 200`, `MAX_SINGLE_CODE_LENGTH = 128`), đồng bộ trên cả `paginate`, `getStatistic`, `getFinanceStatistic` và `SaleOrderReportFilterService.build`.
  2. **Giải Mã & Kiểm Tra Sau Khi Parse**: Luôn dùng `safeDecodeURIComponent()` cho query params và kiểm tra `!parseMultiCodeInput(query.parentCode).length` trước khi quyết định gán `{ $exists: true }`.


## 77. Bẫy Tự Ý Giải Quyết Merge Conflict Khi Chưa Hỏi Người Dùng & Kéo `dev`/`uat` Vào Nhánh Chức Năng Để Sửa Conflict Gây Ô Nhiễm Lịch Sử (Toàn Bộ 18 Repos)
- **Anti-pattern**:
  1. *Kéo ngược `dev` hoặc `uat` về nhánh chức năng (`feat/*`, `fix/*`) hoặc tách nhánh chức năng từ `dev`/`uat` để giải quyết conflict*: Khi gộp nhánh chức năng vào `dev`/`uat` bị xung đột, chạy `git merge origin/dev` hoặc `git pull origin uat` ngay trên nhánh `feat/tungpt/<jira>` để sửa conflict rồi push lại nhánh chức năng.
  2. *AI Agent tự ý giải quyết conflict mà không hỏi trước người dùng*: Khi gặp dấu `<<<<<<<` (dù lúc merge vào `dev`/`uat` hay lúc rebase từ `origin/pico|nk|main`), Agent tự chọn `--ours`/`--theirs` hoặc tự gộp code và commit mà chưa báo cáo nguyên nhân xung đột hay hỏi chiến lược đích của người dùng.
- **Hậu quả**:
  - Nhánh chức năng `feat/*` bị ô nhiễm hàng trăm commit chưa nghiệm thu từ `dev`/`uat`, không còn neo sạch trên `origin/pico` (`origin/nk` / `origin/main`), dẫn tới nguy cơ đẩy nhầm code của 20+ lập trình viên khác lên Production;
  - Tự ý gộp sai logic nghiệp vụ của đồng nghiệp vừa merge trước đó hoặc sửa trực tiếp trên `dev`/`uat` khi dự án yêu cầu đi qua nhánh trung gian mở Merge Request.
- **Phòng ngừa**:
  1. **Luôn Tách Nhánh Từ Production & Cô Lập Nơi Sửa Conflict `dev`/`uat`**: Mọi nhánh `feat/*`/`fix/*`/`epic/*` luôn checkout từ `origin/pico`, `origin/nk`, hoặc `origin/main` (cưỡng chế cơ học bởi `.agents/scripts/agy-hook-guard.py`). Mọi conflict với `dev`/`uat` chỉ được xử lý trên **worktree tạm của `dev`/`uat`** hoặc trên **nhánh trung gian `merge/tungpt/<jira-code>-<env>`** tách từ `origin/<env>`.
  2. **Cổng Dừng Hỏi Ý Kiến Bắt Buộc (*Universal Conflict Approval Gate*)**: Dò trước bằng `git merge-tree --write-tree` (hoặc `--abort` ngay nếu trên nhánh chức năng), báo cáo danh sách file xung đột + commit/tác giả đối diện + hỏi người dùng chọn chiến lược đích và hướng gộp code trước khi chạm vào bất kỳ file conflict nào.


## 78. Bẫy Tự Đẻ Thư Mục Con `consumers`/`helpers`/`services` Phá Vỡ Cấu Trúc Sẵn Có Của Microservice, Khớp RegExp Trên `transCode` & Commit Mù Lệch Nhánh Ticket Chéo Repo (`ecom-*`, `core`)
- **Anti-pattern**:
  1. *Tự phát minh cấu trúc lồng cấp cục bộ (`src/modules/<domain>/{consumers,helpers,services}/`, `src/apis/*/helpers/`) trong microservice đã phân tầng phẳng ở cấp `src/`*: Khi tách service hoặc thêm consumer/helper mới, đặt file theo thói quen riêng thay vì đối chiếu các module sẵn có (`tcb`, `msb`, `onepay`), làm phân mảnh nơi đăng ký RabbitMQ consumer và trùng lặp helper.
  2. *Dùng `RegExp` cho `query.transCode` trong `PaymentTransactionRepository.remakeQuery()` & thiếu Pre-Create Inquiry trên Payoo*: Làm truy vấn `{ transCode: 'B2CW...' }` khớp nhầm sang bản ghi hậu tố `_1`, `_2` và cho phép Admin bấm tạo link mới ghi đè giao dịch Payoo khách vừa thanh toán thành công nhưng IPN về trễ.
  3. *Commit mù vào nhánh `HEAD` đang mở sẵn trên từng repo khi xử lý đa repo*: Không kiểm tra `git branch --show-current` đồng loạt khiến `core` bị commit nhầm vào nhánh của ticket trước (`feat/tungpt/IO-5505`) trong khi các repo khác commit vào `feat/tungpt/IO-4931-payoo-installment`.
- **Hậu quả**:
  - Phá vỡ tính đồng nhất kiến trúc của microservice, khó bảo trì và dễ đăng ký sót/trùng fanout consumer;
  - Nguy cơ tạo trùng link thanh toán hoặc tra cứu nhầm bản ghi giao dịch khi đơn hàng có nhiều lượt thanh toán lại;
  - Lệch nhánh Merge Request giữa `core` và các service phụ thuộc, phải cherry-pick khử nhiễm lại lịch sử Git.
- **Phòng ngừa**:
  1. **Soi Gương Bố Cục Host Repo & Khóa Bằng Invariant Test**: Đặt 100% RabbitMQ consumers tại `src/consumers/services/`, 100% stateless `*.helper.ts` phẳng tại `src/helpers/`, giữ `src/modules/<domain>/` phẳng và khóa bằng `*-architecture-invariants.spec.ts`.
  2. **Exact String Match Cho `transCode` & `assertOrInquireActivePayooSessions`**: Giữ `query.transCode = query.transCode.trim()` và gọi `GetOrderInfo` trước khi tạo link Payoo mới (`PAYOO_TRANSACTION_ALREADY_PAID` / `PAYOO_ACTIVE_SESSION_EXISTS`).
  3. **Kiểm Tra Đồng Nhất Nhánh Chéo Repo & Typecheck Worktree Với Detached `core` Cùng Môi Trường**: Chạy `git branch --show-current` trên mọi repo trước khi commit; khi verify merge `dev`/`uat` của `ecom-*`, ánh xạ `@internal/core` sang detached worktree `core` tương ứng (`origin/dev` / `origin/uat`) và gỡ symlink bằng `unlink`.


## 79. Bẫy Sót Đối Xứng 5 Storefront Khi Đồng Bộ `dev`/`uat`, Fallback Gọi Đúp Server Action Sang Client API (`cnow-web`) & Treo Prompt `npx jest` Tại `core`
- **Anti-pattern**:
  1. *Chỉ vá lỗi Storefront trên 1 thương hiệu/thế hệ rồi chỉ kiểm tra UAT bằng `git merge-base --is-ancestor`*: Vá trên `nk-*-web` nhưng quên `ecom-*-web` và `cnow-web` (hoặc khi port sang Pico gắn thêm guard ở `FormRadioGroup` nhưng không cập nhật ngược lại Nguyễn Kim); khi kiểm tra UAT chỉ nhìn Git ancestry nên không phát hiện các repo chưa từng có commit tính năng.
  2. *Viết `if (!actionRes?.ok)` để fallback từ Next.js Server Action sang Client API trên `cnow-web`*: Khiến mọi lỗi nghiệp vụ hợp lệ từ Backend (`{ ok: false, error }`) đều kích hoạt thêm một request `POST` thứ 2 trùng lặp từ trình duyệt.
  3. *Gọi `npx jest` trần trong thư mục `core`*: Làm tiến trình kiểm thử tự động bị treo vô hạn tại prompt tương tác `Need to install the following packages: jest... Ok to proceed? (y)`.
- **Hậu quả**:
  - Trải nghiệm thanh toán/trả góp bị lệch giữa Nguyễn Kim, Pico (Next.js 13) và Modern Web (`cnow-web` Next.js 16) ngay trên môi trường UAT;
  - Bắn đúp request khởi tạo link thanh toán, sinh log rác và chạm khóa phiên giao dịch khi có lỗi nghiệp vụ;
  - Treo pipeline `/verify` hoặc báo lỗi giả `TS2582` khi chạy Jest cho `core`.
- **Phòng ngừa**:
  1. **5-Storefront Symmetry & Kiểm Toán UAT 2 Tầng**: Đối chiếu đủ 5 repo (`nk-desktop-web`, `nk-mobile-web`, `ecom-desktop-web`, `ecom-mobile-web`, `cnow-web`) kèm mọi điểm gọi UI bằng cả `git merge-base --is-ancestor` và `git grep` ngữ nghĩa trên `origin/uat`.
  2. **Chỉ Fallback Client API Khi `actionRes === null`**: Tách bạch lỗi thiếu Next.js request context (`null`) với lỗi nghiệp vụ (`actionRes.ok === false`).
  3. **Chạy `core` Specs Qua Jest Binary Sẵn Có + `diagnostics: false`**: Chạy `npm run build` (`tsc`) tại `core`, sau đó gọi `{{WORKSPACE_ROOT}}/ecom-finance/node_modules/.bin/jest` với `ts-jest` `diagnostics: false`.


## 80. Bẫy Hiển Thị QR CASA Tĩnh Đè Lên QR Động VA (`paymentUrl`), Cắt Cụm `.slice(-6)` Làm Hỏng `singleId` 7 Chữ Số, Lệch Khóa Giải Mã TCB VA Đa Pháp Nhân & Đổi Thứ Tự Constructor DI Khi Merge (`core`, `ecom-finance`, `ecom-*-web`, `nk-*-web`)
- **Anti-pattern**:
  1. *Ưu tiên ảnh QR tài khoản CASA tĩnh từ cấu hình `paymentMethods` thay vì `order.paymentUrl` trên Storefront*: Khiến khách hàng quét mã hoặc bấm Copy số tài khoản CASA tĩnh (không kích hoạt webhook Virtual Account) hoặc quét nhầm tài khoản MSB Pico trên storefront Nguyễn Kim khi fallback.
  2. *Dùng `vaNumber.slice(-6)` để lấy `singleId` và throw lỗi khi thiếu mapping chi nhánh trong `PaymentHelper`*: Khi `Order.singleId` vượt mốc `1,000,000` (7+ chữ số), `.slice(-6)` cắt mất chữ số hàng triệu làm `verifyVA`/`receiveIpn` không tìm thấy đơn hàng.
  3. *Truyền `tranAmount`/`Amt.Value` dạng `string` vào queue, tra cứu `PaymentTransaction` của `BANK_TRANSFER` theo `{ orderCode, amount }` hoặc dùng nhầm config `ECOM_GATEWAY`/khóa Pico cho TCB VA Nguyễn Kim (`toNm="RETAILS"` / `""`)*: Làm lỗi giải mã AES-256-GCM trên IPN TCB VA, ghi nhận sai kiểu BSON `amount` hoặc nuốt giao dịch chuyển khoản nhiều lần cùng số tiền.
  4. *Chèn dependency mới vào giữa constructor của Service khi giải quyết merge conflict*: Làm lệch toàn bộ tham số vị trí (positional arguments) trong các unit test gọi `new Service(...)`.
- **Hậu quả**:
  - Khách hàng chuyển khoản thành công qua QR nhưng hệ thống không tự động gạch nợ đơn hàng, phải đối soát thủ công;
  - Vỡ unit test khi hợp nhất nhánh tính năng lên `dev`/`uat`.
- **Phòng ngừa**:
  1. **Sử Dụng `PaymentHelper.parseVirtualAccount` & `extractVaSingleId` (`@internal/core`)**: Tách prefix + branch 5 ký tự + `payType` (`99`/`98`/`96`) từ trái sang phải để lấy toàn bộ phần đuôi số `singleId` (hỗ trợ cả 6 và 7+ chữ số).
  2. **Định Tuyến Giải Mã Đa Pháp Nhân & Chuẩn Hóa Số Tiền Tại `ecom-finance`**: Lọc `'info.serviceType': { $ne: TechcombankServiceType.ECOM_GATEWAY }`, thử khóa EKS theo danh sách ứng viên khi `toNm` trống, fallback `PaymentDetail` khi đổi `providerId`, chuẩn hóa số tiền qua `parsePositivePaymentAmount`, phân bổ đơn cha-con qua `allocateVaPaymentAcrossOrders`, và tra cứu Idempotency `BANK_TRANSFER` theo `{ orderCode, provider, transCode }`.
  3. **Ưu Tiên `order.paymentUrl` Qua `qr-payment-display.ts` Trên Storefront**: Luôn hiển thị/copy STK từ `order.paymentUrl` kèm đồng bộ `amount = resolveOrderRemainingAmount(order)` và fallback đúng pháp nhân (`PICO` MSB `970426`/`PRC`, `NK` TCB `970407`/`M386`).
  4. **Đặt Dependency Mới Ở Cuối Constructor Kèm `@Optional()`**: Giữ nguyên thứ tự tham số cũ để tương thích ngược 100% với cả NestJS DI và các unit test hiện hữu.


## 81. Bẫy Đứt Chuỗi Định Tuyến Thẻ Quốc Tế Đa Cổng (`CYBERSOURCE` vs `TCB_ECOM`): `Object.entries` Trên `paymentConfiguration`, Mongoose Strip `gateways`, Gán Cứng `TCB_ECOM` & `router.push` Hủy Form POST (`core`, `ecom-iam`, `ecom-ecommerce`, `ecom-finance`, 5 Storefronts)
- **Anti-pattern**:
  1. *Dùng `Object.entries(parsed)` trên `paymentConfiguration` dạng `{ channels, rules }` và gọi đè `applyInstallmentProvider` hậu kỳ tại `ecom-iam`*: Sinh ra mục rác `{ method: 'rules', provider: [...] }`, làm mất `gateways: ['CYBERSOURCE']` theo pháp nhân và bật lại trả góp dù `rule.methods.installment = []`.
  2. *Khai báo thiếu `@Prop()` cho `gateways`, `activeGateway`, `activeProvider` trên `OrderPaymentMethodModel` (`core`) hoặc gán cứng `payment.gateway = 'TCB_ECOM'` khi `provider === 'techcombank'` (`ecom-ecommerce`)*: Mongoose strict mode âm thầm xóa sạch metadata cổng thẻ khi lưu đơn, khiến trang Xác nhận/Chi tiết đơn hàng bị mù cổng thực tế.
  3. *Gọi cứng `/user/api/payment/tcb-ecom/create` cho mọi giao dịch `creditCard` hoặc không `return` ngay sau `form.submit()` trên Storefront*: Văng lỗi `NotFoundException: Không tìm thấy cấu hình Techcombank Ecom Gateway kích hoạt cho pháp nhân: PICO` khi pháp nhân bật `CYBERSOURCE`; hoặc lệnh `router.push('/checkout/confirm')` chạy nối tiếp làm trình duyệt hủy request `POST` sang CyberSource Secure Acceptance.
- **Hậu quả**:
  - Khách hàng chọn thanh toán Thẻ Quốc Tế (Visa/Mastercard/JCB) trên Pico bị lỗi không thể chuyển sang cổng CyberSource dù Admin đã bật cấu hình đúng cho pháp nhân `PICO`.
- **Phòng ngừa**:
  1. **Đồng Bộ Hợp Đồng 4 Tầng (`ecom-iam` -> `core` -> `ecom-ecommerce` -> 5 Storefronts)**: Phân giải qua `resolveBasePaymentMethodsFromConfig`, khai báo đủ `@Prop()` cho `gateways`/`activeGateway`/`activeProvider` trên `OrderPaymentMethodModel`, suy diễn `payment.gateway` từ `activeGateway || gateways?.[0]`, và định tuyến qua `resolveCreditCardGateway()`.
  2. **Submit Form POST Cô Lập Cho CyberSource**: Chỉ render hidden inputs thuộc payload ký số CyberSource, gọi `form.submit()` rồi `return` ngay lập tức trước mọi lệnh điều hướng SPA (`router.push`), đồng thời hỗ trợ cả `cybersourceReturn=1` và `tcbReturn=1` trên `/checkout/confirm`.


## 82. Bẫy `return;` Sớm Trong RabbitMQ `autoAck` Consumer Mất Giao Dịch Tiền/Hoàn Tiền, Mã Hóa Bằng Khóa Cứng / Leo `../../../.env`, Quên Lọc `Object.keys(paymentConfiguration)` & Hồi Quy Baseline `pico` Khi Unify Nhánh (`core`, `ecom-worker`, `ecom-catalog`, `ecom-iam`, `ecom-ecommerce`, `ecom-finance` — `IO-4931-re-golive`)
- **Anti-pattern**:
  1. *Dùng `logger.error(...); return;` thay vì `throw Error` trong RabbitMQ consumer `autoAck: true`* (`PaymentTransactionConsumerService`, `RefundPaymentConsumerService`): `BaseMessageReceivedService` tự động `ACK` ngay khi `execute()` trả về bình thường, làm xóa vĩnh viễn message gạch nợ hoặc hoàn tiền khi `amount <= 0`, thiếu `provider?.info`, lỗi `JSON.parse(params)` hoặc thiếu `tcbOrderId`.
  2. *Fallback `resolveMasterKey()` về hằng số khóa cứng trong code khi `encrypt()` hoặc tìm `.env` leo lên `../../../.env`*: Cho phép ghi mới secret trong DB bằng khóa công khai trong source repo (thay vì fail-fast) hoặc đọc nhầm `.env` / `JWT_SECRET_KEY` của microservice khác nằm cùng thư mục cha trên server.
  3. *Bổ sung metadata key (`rules`, `channels`) vào `paymentConfiguration` nhưng sót điểm lặp `Object.keys` / `Object.entries` (hoặc đánh rơi `.filter()` khi merge/unify nhánh)*: Gây `Mongoose CastError` tại `ecom-ecommerce`, rò rỉ mảng `rules` giả làm payment method tại `ecom-iam` `systemConfig` và `ecom-catalog` PDP.
  4. *Làm rơi baseline `pico` khi gộp/unify nhiều nhánh và thiếu kiểm toán từng hunk `git diff origin/pico...HEAD`*: Xóa nhầm cron `autoAssignCenterWarehouse` (`ecom-worker`); nuốt báo lỗi `httpCode >= 500` lên Sentry (`core`); đổi mã phiếu thu `tranSeq` của MSB VA; `.trim()` secret HMAC & nới lỏng trạng thái `reconcile()` OnePay; thiếu lọc `'info.serviceType': { $ne: ECOM_GATEWAY }` + `status: { $ne: INACTIVE }` trên TCB VA fallback IPN; làm mất `paymentUrlVisa` trên POS hoặc ghi nhầm nguồn `legalEntityCode` theo hoàn cảnh (chẳng hạn dùng `order.legalEntityCode` thay cho `staffBranch.legalEntityCode` khi sinh QR VA nhân viên/POS theo `staffBranch.code` — tạo VA sai đầu prefix kiểu `M386KV02...` khiến TCB `verifyVA` từ chối `"Tài khoản không đúng"` — hoặc ngược lại dùng `staffBranch` cho link thanh toán Online/Visa của khách hàng).
- **Hậu quả**:
  - Mất dấu giao dịch tiền thật hoặc hoàn tiền không báo lỗi DLQ;
  - Hỏng đối soát kế toán MSB VA / OnePay, nổ `CastError` tạo đơn, mất cron kho vận, hoặc lỗi sinh QR VA thu hộ / sinh nhầm link thanh toán Online giữa PICO và NK.
- **Phòng ngừa**:
  1. **Throw-on-Error trong `autoAck` Consumers**: Chỉ `return;` khi đã `SUCCESS` idempotent hoặc đã ghi trạng thái `FAILED` cho lỗi không thể phục hồi; mọi lỗi dữ liệu/cấu hình cần đối soát **bắt buộc `throw new Error(...)`**.
  2. **Strict Fail-Fast Encrypt & Repo-Scoped `.env`**: Chiều `encrypt()` chỉ đọc `[cwd/.env, ../../.env]` và `throw Error` nếu thiếu khóa; chỉ dùng `LEGACY_DECRYPT_ONLY_KEY` trong `resolveCandidateKeys()` của `decrypt()`.
  3. **Quét `Object.keys` Toàn Workspace & Soi Từng Hunk `git diff origin/<prod>...HEAD`**: Mọi thay đổi config dict phải lọc `!['channels', 'rules'].includes(k)` ở tất cả consumers; trước khi chốt nhánh/amend bắt buộc đối chiếu hunk-by-hunk với `origin/pico` (`origin/nk`, `origin/main`).
  4. **Tách Rạch Ròi Pháp Nhân Theo Ngữ Cảnh (QR Nhân Viên/POS vs Khách Tự Thanh Toán Online)**: Sinh QR VA thu hộ trên `app-api` / `admin-api` (`generateQRUrl`, `findForBranch`) dùng cặp đồng bộ `staffBranch.code` + `staffBranch.legalEntityCode` (`order.legalEntityCode` làm fallback khi chưa có chi nhánh); thanh toán Online (`user-api`, `paymentUrlVisa`) giữ nguyên `order.legalEntityCode`.


## 83. Bẫy `git commit --amend` + `push --force-with-lease` Trên Nhánh ĐÃ Được Merge Sang `dev`/`uat`, Rồi Dùng `--theirs` / `-X theirs` Để Gỡ Xung Đột Làm Xóa Mất Code Của Team (`ecom-finance`, `ecom-catalog`, `ecom-ecommerce`, `ecom-admin` — `IO-4931-re-golive`)
- **Anti-pattern**:
  1. *Tiếp tục `--amend` và `--force-with-lease` một nhánh `feat/*` sau khi nhánh đó đã được promote sang `origin/dev` / `origin/uat`*: `dev`/`uat` giữ lại commit **cũ** (hash trước amend). Nhánh mới không còn quan hệ tổ tiên với bản đã merge, nên lần merge kế tiếp sinh ra hàng chục file xung đột **giả** giữa hai phiên bản của **cùng một công việc** (`ecom-finance` 51 file, `ecom-admin` 29 file).
  2. *Gỡ xung đột hàng loạt bằng `git checkout --theirs -- <file>` hoặc `git merge -X theirs`*: Những file này là nơi code nhánh feature và code team **cùng tồn tại**, nên lấy nguyên một phía sẽ **xóa thẳng** phần của team mà không để lại conflict marker nào. Thực tế đã xóa mất đăng ký `CanceledOrderPmhPaymentConsumerService` trong `consumer.module.ts` và lời gọi `productStockService.getStockStatusesByExportBranches()` ở `ecom-catalog`.
  3. *Ghi đè file i18n (`vi.json`, `en.json`, `app-code.json`) bằng bản của nhánh feature*: Xóa mất key của ticket khác đang chạy song song (PMH, `ISSUANCE_REQUEST_*`, `COMBO_QUANTITY_INVALID`, PO detail...).
  4. *Chạy `npm run build` trong worktree promote mà symlink `@internal/core` trỏ sang core của nhánh khác*: Sinh hàng loạt `TS2307 Cannot find module` / `TS2339` giả, dễ bị hiểu nhầm là merge hỏng rồi "sửa" sai hướng.
- **Hậu quả**:
  - Mất tính năng đang chạy của team khác ngay trên `dev`/`uat` mà build vẫn Exit 0 (vì import bị xóa cùng lúc với code dùng nó), rất khó truy ngược nguồn gốc.
- **Phòng ngừa**:
  1. **Ngừng `--amend` ngay khi nhánh đã promote**: Kiểm tra bằng `git branch -r --contains <sha>`; nếu nhánh đã nằm trong `dev`/`uat`, mọi sửa đổi tiếp theo phải là **commit mới**, không viết lại lịch sử.
  2. **Promote bằng DELTA, không merge lại toàn nhánh**: Tìm bản cũ qua parent thứ hai của commit sync (`git log -1 --format='%P' <sync>` → `$2`), rồi `git diff <bản-cũ> <bản-mới> -- <paths> | git apply --3way`. Cách này chỉ áp đúng phần chênh lệch và tự hợp nhất với thay đổi của team.
  3. **Trước khi lấy một phía, phải đo**: `comm -23 <(git ls-tree -r --name-only origin/dev) <(git ls-tree -r --name-only <nhánh-merge>)` để phát hiện file bị mất, và `git diff origin/dev <nhánh-merge> | grep '^-'` lọc theo từ khóa domain của team (`pmh`, `voucher`, `issuance`...).
  4. **i18n luôn hợp nhất 3 chiều, không ghi đè**: Union key theo quy tắc *giá trị khác base thì lấy nhánh feature, còn lại giữ nhánh đích*; sau đó kiểm `Object.keys().length` của cả hai phía.
  5. **Mỗi nhánh promote cần core worktree tương ứng**: `dev` build với core@`dev`, `uat` build với core@`uat`; không dùng chung core của nhánh feature.
  6. **Nhớ `.gitignore` đang chặn `*.spec.ts`**: Worktree checkout mới **không có file test nào**, nên `npx jest` báo "No tests found" và CI không hề chạy test — nghiệm thu promote chỉ có thể dựa vào `build`.


## 84. Bẫy Đóng Gói Tĩnh `@internal/core` Trong Docker Container, Lọc Khóa Cứng `resolvePaymentMethods()` Fail-Closed, Rỗng `line.price` Trên PDP & Gửi Nhầm Chữ Ký `payVA` Cho `verifyVA` (`core`, `ecom-finance`, `ecom-catalog`, `ecom-ecommerce`, Storefronts)
- **Anti-pattern**:
  1. *Merge/redeploy `core` nhưng không build và deploy đồng bộ toàn bộ consumer microservices*: Các image Docker của `ecom-catalog`, `ecom-ecommerce`, `ecom-finance`, `ecom-admin` đóng gói tĩnh `./dist` của `@internal/core` tại thời điểm build image. Nếu thiếu rebuild đồng bộ consumer khi thay đổi DTO/config/helper ở `core`, môi trường `dev`/`uat` sẽ chạy lệch schema ngầm giữa các service.
  2. *`resolvePaymentMethods()` khóa cứng toàn bộ danh sách phương thức thanh toán khi 1 phương thức (`installment` hoặc `creditCard`) không thỏa điều kiện, hoặc tắt luôn OnePay trả góp giỏ 1 sản phẩm $\ge 3.000.000$đ khi gói `onepayPackage` chưa bật*: Khiến khách hàng mất cả COD / QR chuyển khoản chỉ vì lỗi hoặc ngưỡng ở trả góp/thẻ.
  3. *Tính ngưỡng `minAmount` trên trang Chi tiết Sản phẩm (PDP) chỉ dựa vào `line.price` (có thể trống hoặc chưa qua bộ tính giá) thay vì `amountForMinCheck`* (`orderAmount` / `product.price`).
  4. *Dùng nhầm URL/hàm ký `payVA` khi gọi API `verifyVA` của Techcombank VA*.
- **Phòng ngừa**:
  1. Mỗi lần đổi runtime logic trong `core`, lập tức list và rebuild/redeploy đồng bộ tất cả consumer repos tiêu thụ thay đổi đó.
  2. Triển khai `resolvePaymentMethods()` theo nguyên tắc **fail-open cô lập theo từng phương thức** (bọc `try/catch` từng phương thức; lỗi phương thức nào chỉ loại/fallback phương thức đó) và hỗ trợ đủ 3 chế độ trả góp (`package`, `legacy`, `not_payoo` OnePay cho đơn 1 SKU $\ge 3.000.000$đ ngay cả khi `terms = []`).
  3. PDP dùng nhất quán `amountForMinCheck` để kiểm tra ngưỡng `minAmount` phương thức thanh toán.
  4. Tách biệt rạch ròi endpoint & hàm ký cho `verifyVA` và `payVA`.


## 85. Đứt Gãy `merge-base` Hậu Go-Live (`origin/pico` $\leftrightarrow$ `dev`/`uat`) Sinh Merge Request Rác 100+ File (`core`, `ecom-*`, `ecom-admin`)
- **Anti-pattern**:
  - Sau khi hoàn tất Go-Live (squash-merge ticket vào `origin/pico`, `origin/nk`, hoặc `origin/main`), bỏ qua bước đồng bộ ngược commit squash từ production về `uat` và `dev`. Hai nhánh môi trường chỉ chứa các commit pre-squash cũ và không có quan hệ tổ tiên với commit squash trên production $\rightarrow$ lần tạo MR kế tiếp từ production sang `dev`/`uat` bị Git hiểu nhầm toàn bộ lịch sử cũ thành diff mới, phình lên hàng trăm file rác (`112+` file trong sự cố thực tế).
- **Phòng ngừa**:
  - Sau mỗi đợt Go-Live lên production, thực hiện đồng bộ ngược có kiểm soát `origin/<prod>` $\rightarrow$ `uat` $\rightarrow$ `dev` để neo lại `git merge-base` (hoặc tạo nhánh promote sạch từ target và áp DELTA theo đúng phạm vi file của ticket).


## 86. Tin Tưởng Tuyệt Đối `git merge` ("0 conflicts") Bỏ Qua Cổng Biên Dịch Gây Lỗi `TS2300` / `TS6133` / `TS6138`
- **Anti-pattern**:
  - Git 3-way auto-merge thao tác thuần văn bản theo dòng nên không hiểu ngữ nghĩa TypeScript. Khi hai nhánh cùng thêm một symbol `import` ở hai vị trí khác nhau (đầu file vs cuối block import) hoặc thay đổi tham số constructor không trùng dòng, Git báo **"0 conflicts"** nhưng mã nguồn sau merge phát sinh `TS2300: Duplicate identifier`, `TS6133: declared but never read`, hoặc `TS6138`, làm gãy pipeline build sau khi đẩy lên remote.
- **Phòng ngừa**:
  - Mọi thao tác `git merge`, `cherry-pick`, `rebase` hoặc `git apply --3way` **bắt buộc phải chạy cổng biên dịch thực tế ngay sau khi hợp nhất** (`nest build` / `npm run build` cho backend, `tsc --noEmit` / `pnpm run build` cho frontend/admin) trước khi push.


## 87. Lạm Dụng Comment Rác, Thuyết Minh Lặp Lại Code & Ghi Chú Tạm Thời Theo Phiên Chat/Ticket (`Q1`/`G5`/`như trước golive`) Không Có Giá Trị Lâu Dài
- **Anti-pattern**:
  1. *Rải comment diễn giải lại mã nguồn hoặc tóm tắt nhánh `if/else`*: Viết chú thích kiểu `// Nếu không có chương trình thì...`, JSDoc liệt kê `1. ... 2. ... 3. ...` đọc lại đúng các câu lệnh bên dưới, hoặc comment phân đoạn (`// Bước 1`, `// 2b.`, `{/* Khối chọn kỳ hạn */}`), khiến file phình dài và loãng thông tin.
  2. *Ghi ký hiệu phiên chat / nhật ký PR tạm thời vào mã nguồn dài hạn*: Chèn mã Jira trơ trọi (`// IO-5479`), nhãn đánh số trong hội thoại (`(Q2)`, `(G1, G5)`), hoặc lối viết so sánh tương đối với quá khứ (`// Giữ nguyên như trước khi golive Payoo...`, `// Sửa lại thay vì hardcode như cũ`) vốn vô nghĩa với kỹ sư đọc code sau 6 tháng.
  3. *Nhân bản cùng một chú thích ở nhiều chỗ (copy-paste) hoặc lặp lại tiêu đề unit test (`// 1. Khi... -> thì...`)*: Gây nhiễu thị giác, nhanh chóng biến thành comment sai lệch (stale comment) khi logic thay đổi nhưng comment bị quên cập nhật.
- **Hậu quả**:
  - Người đọc sinh tâm lý lướt bỏ toàn bộ comment ("comment blindness"), vô tình bỏ qua cả những cảnh báo bẫy hạ tầng hoặc bất biến tài chính thực sự quan trọng; làm giảm khả năng bảo trì và mở rộng tính năng về sau.
- **Phòng ngừa**:
  - Tuân thủ triết lý **Silence by Default & Self-Documenting Code First** trong [`.agents/rules/cnow-engineering-rules.md` §10](file://{{WORKSPACE_ROOT}}/.agents/rules/cnow-engineering-rules.md): đặt tên biến/hàm tự giải thích hoặc tách hàm thuần cục bộ thay cho comment.
  - Chỉ viết comment (100% Tiếng Việt, thì hiện tại vĩnh cửu — linh động dùng `//` cho comment ngắn 1 dòng, `/** ... */` cho comment dài nhiều dòng) cho 4 trường hợp có giá trị dài hạn: bất biến nghiệp vụ ẩn & hệ quả, dị biệt đối tác/hạ tầng, hợp đồng đồng bộ chéo repo, hoặc đánh đổi hiệu năng có chủ đích.
  - Tự rà soát `git diff` qua bộ lọc 3 câu hỏi trước khi commit: *"Đổi tên để xóa được không?"*, *"6 tháng sau không cần mở chat/ticket có hiểu ngay không?"*, và *"Xóa đi có mất thông tin bẫy ngầm nào không?"*.


## 88. Bẫy Bỏ Qua `strictPhoneMatch` Khi Tạo Đơn Cho Voucher Gắn SĐT, Quên Xóa `CouponItem` Mồ Côi Khi Rollback, Rò Rỉ `znsImage`/Metrics Ra Public API & Lỗi `ES2019`/`TS2742` (`core`, `ecom-marketing`, `ecom-ecommerce`, `ecom-admin`)
- **Anti-pattern**:
  1. *Dùng chung điều kiện `phone && phone.trim()` và fallback `loggedInUser?.phone` cho cả Giỏ hàng tạm tính lẫn Tạo/Cập nhật đơn hàng*: Khách hoặc API caller gửi `shippingAddress.phone` rỗng sẽ vượt qua bước đối chiếu SĐT của voucher `AUTO_ISSUE_BY_CUSTOMER`, hoặc đối chiếu nhầm SĐT tài khoản đang đăng nhập thay vì SĐT người nhận đơn.
  2. *Chỉ giảm `issuedQuantity: -1` khi ghi `Submission` lỗi sau khi đã `CouponItem.insert`*: Để lại bản ghi `CouponItem` mồ côi trong DB, khiến khách hàng bị chặn `DUPLICATE_PHONE` ở lần thử lại dù chưa từng nhận được tin nhắn.
  3. *Trả nguyên object `PromoPopup` và `voucherConfig` ra `GET /user/api/promo-popups/active` hoặc dùng chung ảnh Storefront cho Zalo ZNS*: Làm lộ `couponId`, `znsImage` (16:9 ZBS) và các bộ đếm nội bộ (`impressionCount`, `submissionCount`, `uniqueSubmissionCount`, `messageSuccessCount`, `createdBy`) ra API công khai.
  4. *Gọi `Promise.allSettled`, check `!res.ok` khi `strictNullChecks: false`, hoặc trả trực tiếp `lodash.omit(...)` từ async method trong NestJS microservice `"lib": ["ES2019"]`*: Gây lỗi biên dịch `TS2550`, `TS2304`, `TS2339`, và `TS2742` (rò rỉ `@types/lodash` trong `declaration: true`).
- **Hậu quả**:
  - Voucher phát hành theo SĐT có thể bị áp sai SĐT khi `shippingAddress.phone` rỗng;
  - Hỏng trải nghiệm nhận mã lại khi ghi log tham gia gặp lỗi tạm thời;
  - Gãy `nest build` trên các service cấu hình `"lib": ["ES2019"]`.
- **Phòng ngừa**:
  1. **Tách `strictPhoneMatch = true` cho luồng Đặt/Sửa đơn**: Giỏ hàng & Admin preview giữ `strictPhoneMatch = false`; toàn bộ điểm tạo/cập nhật đơn hàng (`user-api`, `app-api`, `admin-api`) bắt buộc truyền `strictPhoneMatch = true` (không fallback `loggedInUser?.phone`, từ chối ngay `COUPON_PHONE_MISMATCH` nếu SĐT giao hàng trống).
  2. **Rollback trọn vẹn & Redis Lock ở cả Voucher lẫn Subscriber**: Nếu `createdItemId` đã được tạo trước khi lỗi, thực thi `deleteOne({ _id: createdItemId })` song song với `$inc: { issuedQuantity: -1 }`.
  3. **Tách `znsImage` & Sanitize `formatPublicPopup`**: Tách riêng trường `znsImage` cho Zalo ZBS (`PromoPopupVoucherConfigModel`) và xóa `couponId`, `znsImage`, các bộ đếm nội bộ khỏi response public.
  4. **An toàn kiểu ES2019**: Dùng `Promise.all` kết hợp `.then(() => ({ ok: true as const }), (reason) => ({ ok: false as const, reason }))` kèm `'reason' in res`, và khai báo return type tường minh (`Partial<T>`) thay cho `lodash.omit` ở public method.


## 89. Bẫy Xóa `providerId` PGW Khi Sửa Giao Dịch Chưa Tất Toán Để Gắn `partnerId`, Thiếu `isObjectIdOrHexString` Gây `CastError` 500, `Boolean('false')` Query DTO & Trùng Method `TS2393` Lọt ESLint (`core`, `ecom-iam`, `ecom-finance`, `ecom-ecommerce`, `ecom-admin`)
- **Anti-pattern**:
  1. *Dùng chung dropdown/cột `providerId` để gắn Nhà cung cấp (`Partner`) khi sửa mọi giao dịch có `status !== 'success'` trên Order Detail*: Giao dịch PGW đang `WAIT_TO_CONFIRM` / `INITIAL` / `PROCESSING` / `FAILED` (OnePay, Payoo, TCB, MSB) lưu `PaymentProvider._id` tại `providerId`. Nếu FE nạp `providerId` vào ô Nhà cung cấp rồi gửi `{ partnerId, providerId: null }`, và BE `updatePayment` ghi đè `providerId = null`, IPN webhook đến sau (`paymentProviderRepository.findById(trans.providerId)`) và cron đối soát sẽ gãy hoàn toàn.
  2. *Gọi `BaseRepository.findById(id)` / `list({ _id: { $in: ids } })` trực tiếp với chuỗi `partnerId` hoặc `providerId` chưa kiểm định*: Khi gặp input sai định dạng hoặc dữ liệu legacy/pseudo-id (`PAY_DEBT`), Mongoose ném `CastError` chưa bắt (HTTP 500).
  3. *Lọc `legalEntityCodes` trên dropdown `partnerId` cấu hình PGW hoặc dùng `@Type(() => Boolean)` trên Query DTO NestJS*: Làm mất Nhà cung cấp tài chính dùng chung đa pháp nhân (`['PICO', 'NK']`) hoặc biến `?isFinancialPartner=false` thành `true` (`Boolean('false')`).
  4. *Tin tưởng chỉ `pnpm exec eslint` trên `ecom-admin` mà bỏ qua `pnpm run build:uat` sau khi sửa file `.ts`*: ESLint có thể bỏ lọt lỗi `TS2393: Duplicate function implementation` khi method bị lặp trong class.
- **Hậu quả**:
  - Mất liên kết `PaymentProvider` trên giao dịch cổng thanh toán khiến IPN webhook và cron đối soát thất bại;
  - Phản hồi lỗi HTTP `500` không xử lý khi gặp mã tham chiếu không phải 24-hex ObjectId;
  - Bỏ sót lỗi trùng khai báo method cho tới bước build AOT.
- **Phòng ngừa**:
  1. **Tách rạch ròi `partnerId` vs `providerId` PGW**: FE giữ `editingOriginalPgwProviderId` cho `isGatewayManagedTransaction`; BE kiểm tra `existingIsPgw` và bật `preservePgwProviderId: true` để cập nhật `partnerId` độc lập mà không bao giờ xóa PGW `providerId`.
  2. **Guard `isObjectIdOrHexString` trước mọi `findById` / `$in` sang `Partner`/`PaymentProvider`**: Trả `400 BadRequestException` khi đầu vào ghi không hợp lệ và lọc bỏ ID không phải 24-hex ở các helper enrich đọc.
  3. **Dropdown `isFinancialPartner: true` không lọc `legalEntityCodes`** + parse query boolean bằng `@Transform(({ value }) => value === undefined || value === null || value === '' ? undefined : value === true || value === 'true')`.
  4. **Chạy `pnpm run build:uat` (`aot: true`) cho mọi thay đổi `.ts`/`.html` trên `ecom-admin`**, đặt pure formatter dùng chung (`formatPaymentPartnerLabel`, `resolvePaymentPartnerDisplay`) ở file model.




## 90. Bẫy Trùng `@Feature` Giữa 2 Controller Sinh Đôi Quyền RBAC, Cho Sửa Tự Do Nội Dung SMS Brandname & Push Merge `dev` Chưa Build Sau `add/add` / `modify/delete` (`ecom-marketing`, `ecom-admin`, `ecom-zns`, `ecom-notification`)
- **Anti-pattern**:
  1. *Gắn `@Restrict` trên 2 NestJS Controller có cùng `@Feature({ vi: 'Coupon' })`*: `PermissionService` sinh ra 2 mục quyền trùng tên trên Admin, khiến nhân viên dù có quyền sửa ở mục 1 vẫn bị `403` khi gọi API ở Controller 2.
  2. *Lưu nội dung mẫu SMS Brandname rỗng/chỉ khoảng trắng hoặc lệch mẫu đã đăng ký với nhà cung cấp đang chọn*: Khi vận hành đa nhà cung cấp (FPT/Vietguys/nhà cung cấp mới) và đa pháp nhân, nội dung mẫu SMS cần cấu hình riêng theo nhà cung cấp nhưng nếu thiếu kiểm tra chuỗi trắng, thiếu gợi ý biến `{{...}}` hoặc vượt giới hạn ký tự SMS sẽ khiến nhà cung cấp từ chối tin.
  3. *Khóa `@IsEnum(ZaloTemplateType)` khi dùng open template keys hoặc không kiểm tra `coupon.endTime > 0`*: Chặn mẫu tin chiến dịch mới hoặc gửi `<expire> = ""` khiến Zalo ZBS từ chối toàn bộ tin.
  4. *Push thẳng kết quả `git merge` lên `origin/dev` sau khi gặp conflict `add/add` / `modify/delete` mà không chạy build trên worktree merge*: Auto-merge có thể chèn trùng `import` (`TS2300` ở `setting.module.ts`) hoặc sót file DTO đã bị xóa trên `dev` (`TS2307`).
- **Hậu quả**: Lỗi 403 RBAC trên UAT, Jenkins build `dev` thất bại, hoặc tin nhắn ZNS/SMS bị đối tác từ chối.
- **Phòng ngừa**:
  1. Gom các route dùng chung quyền về 1 Controller gốc duy nhất (giữ nguyên URL).
  2. Modal SMS Template trên `ecom-admin` cho phép cấu hình nội dung `<textarea>` theo từng nhà cung cấp/pháp nhân kèm nút chèn biến `{{...}}`, bộ đếm `/459` ký tự, chặn chuỗi rỗng/chỉ khoảng trắng ở cả FE & BE và cảnh báo người vận hành khớp mẫu đã duyệt với nhà cung cấp.
  3. Giữ `type: string` cho Zalo template, bắt buộc `coupon.endTime > 0` (không chặn `endTime < now` khi Update), lưu `refreshToken` xoay vòng Vietguys v2 và chặn HTTP `2xx` lỗi qua `getVietguysError()`.
  4. Sau khi giải quyết conflict `add/add` hoặc `modify/delete` khi merge vào `dev`/`uat`, bắt buộc chạy `nest build` / `ng build --configuration=dev` ngay trên worktree merge trước khi `git push`.

## 91. Bẫy URL Thiếu Scheme (`127.0.0.1:80`), Nhầm Host/Timeout MobileBranding Report OTT, Form Admin Thiếu Inline Error & Bỏ Qua ESLint Trước Khi Push `uat` (`ecom-zns`, `ecom-notification`, `ecom-admin`)
- **Anti-pattern**:
  1. *Lưu hoặc gọi URL đối tác thiếu scheme (`api.mobilebranding.vn`) qua Axios*: Axios xử lý URL thiếu `http://`/`https://` như đường dẫn tương đối và gọi vào `http://127.0.0.1:80`, gây lỗi `connect ECONNREFUSED 127.0.0.1:80`.
  2. *Dùng nhầm host SMS Report (`report-api.mobilebranding.vn`) cho OTT Report API hoặc dùng chung timeout `10s`*: 3 endpoint OTT (`ReportDetailOA`, `ReportTemplateZnsList`, `ReportTemplateZnsDetail`) chỉ hoạt động trên `report-ott.mobilebranding.vn` và proxy trực tiếp sang Zalo (latency thường `7–15s`, dễ timeout ở `10s`). Ngoài ra, điền username API thay vì brandname OA cho trường `from` gây lỗi `[904] BrandnameNotValid`; đặt `ZaloTemplateModel.messageType = 2` gửi OTT Quảng cáo thay vì CSKH (`1`).
  3. *Truyền `requestLog`/`responseLog` thô qua HTTP header hoặc thiếu che `otp`/`voucher_code` ở nhánh fallback*: Header quá lớn dễ vượt ngưỡng buffer của Nginx/proxy; nhánh fallback gateway khi `ecom-zns` lỗi 401/timeout có thể lưu plaintext `otp`/`voucher_code` nếu `sanitizeExchangeLog` chưa che đủ khóa.
  4. *Form trên `ecom-admin` chỉ bắn toast lỗi chung, thiếu `*` (`[nzRequired]`) ở cặp trường bắt buộc có điều kiện, hoặc chỉ chạy `ng build:uat` mà bỏ qua `npx eslint`*: Gây lỗi UX bị QC trả lại và gãy pipeline Jenkins UAT do `@typescript-eslint/no-shadow`; merge `vi.json`/`en.json` có UTF-8 BOM (`\ufeff`) bằng script đọc `utf-8` thường gây `JSONDecodeError`.
- **Hậu quả**: Gọi sai đối tác / timeout hàng loạt trên UAT, nguy cơ lộ dữ liệu nhạy cảm trong log fallback, QC reject form thiếu dấu `*`/inline error và gãy pipeline Jenkins UAT.
- **Phòng ngừa**:
  1. Chuẩn hóa mọi base URL đối tác qua `normalizeHttpBaseUrl()` (tự thêm `https://`, chỉ cho phép `http:`/`https:`, tránh lặp path) và áp allowlist host khi cho phép override từ query.
  2. Cấu hình MobileBranding tách riêng `api-ott.mobilebranding.vn` (send) và `report-ott.mobilebranding.vn` (report, timeout riêng `MOBILE_BRANDING_REPORT_TIMEOUT_MS = 30000`); lấy đúng `brandname` từ `ReportDetailOA`.
  3. Nén `x-zns-request-log`/`x-zns-response-log` sang base64 giới hạn `<= 1500` bytes và che đầy đủ `phone`, `token`, `pwd`, `secret`, `otp`, `voucher_code` ở cả adapter lẫn `DeliveryLogService`.
  4. Mọi form `ecom-admin` bắt buộc có `[nzRequired]` động + `[nzValidateStatus]`/`[nzErrorTip]`; luôn chạy cả `pnpm exec eslint` lẫn `pnpm run build:uat` trước khi push `dev`/`uat`; đọc file i18n bằng `utf-8-sig`.

## 92. Bẫy Đẻ Collection Binding Thừa, Lọc `''`/`null` Qua `BaseRepository.remakeQuery`, Xóa Trường `nzAllowClear` (`null` vs `undefined`) & Bỏ Qua `tsc --noUnusedLocals` Sau Refactor (`core`, `ecom-zns`, `ecom-notification`, `ecom-admin`)
- **Anti-pattern**:
  1. *Tạo thêm collection binding/routing song song khi collection mẫu sẵn có đã đáp ứng*: Đẻ thêm `zaloTemplateBinding`/`smsTemplateBinding` làm phình endpoint, màn hình quản trị và rủi ro lệch dữ liệu migration thay vì gắn phạm vi tùy chọn + cờ `replaceConflicting` trực tiếp trên `zaloTemplate`/`smsTemplate`.
  2. *Truy vấn `{ field: '' }` hoặc `{ field: null }` qua `BaseRepository.remakeQuery`, hoặc lọc cứng `status: Status.ACTIVE` trên collection có dữ liệu legacy*: `remakeQuery` âm thầm bỏ điều kiện `''`/`null` khiến truy vấn khớp nhầm cả bản ghi có phạm vi; còn `status: Status.ACTIVE` (hoặc `item.status === Status.ACTIVE` trên FE) làm gãy bản ghi legacy FPT/Zalo không có `status`.
  3. *Gọi `.trim()` trực tiếp trên trường tùy chọn xóa từ `<nz-select nzAllowClear>` (`null`) hoặc đổi `null -> undefined` trong payload JSON*: Gây `TypeError: Cannot read properties of null (reading 'trim')` (HTTP 500) hoặc bị `JSON.stringify` loại bỏ key nên không thể xóa trắng giá trị đã lưu.
  4. *Chỉ chạy Jest (`ts-jest` với `isolatedModules: true`) sau khi refactor ở bước `/code-review` mà không chạy `tsc --noEmit --noUnusedLocals --noUnusedParameters`*: Bỏ lọt import/biến thừa làm Jenkins CI `nest build` thất bại với lỗi `TS6133`.
- **Hậu quả**: Thiết kế dư thừa khó bảo trì, lỗi 500 khi bỏ chọn nhà cung cấp/OA trên Admin, fallback sai bản ghi hoặc mất hoạt động mẫu FPT legacy, và gãy pipeline build CI sau khi vừa push `dev`/`uat`.
- **Phòng ngừa**:
  1. Ưu tiên mở rộng trực tiếp collection chuẩn với trường phạm vi tùy chọn + `activeOrLegacyFilter()` + `replaceConflicting` nguyên tử (0 collection mới, 0 migration).
  2. Luôn dùng `LegalEntityHelper.unscopedFilter(...)` (`{ $in: [null, '', []] }`) cho truy vấn dùng chung, `LegalEntityHelper.activeOrLegacyFilter()` trên BE và `isConfigActive()` thống nhất trên FE.
  3. FE gửi tường minh `''` khi xóa giá trị `nzAllowClear` (hydrate `'' -> undefined` lúc mở modal); BE chuẩn hóa `(val ?? '').trim()` và kiểm tra `isObjectIdOrHexString` trước khi truy vấn.
  4. Bắt buộc chạy `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` trên mọi repo NestJS có thay đổi (nhất là sau `/code-review` refactor) và xác nhận 0 lỗi trước khi commit/push.

## 93. Vòng Lặp Vô Hạn Angular Change Detection Gây OOM Crash Trên Ng-Zorro `nz-select`/`nz-table` & Thiếu Guard Đệ Quy Cây Danh Mục (`ecom-admin`)
- **Anti-pattern**:
  1. *Dùng getter trả mảng/object mới hoặc literal inline trong template Ng-Zorro*: Getter như `get zaloTemplateOptions()`, `get smsTemplateOptions()`, `get filteredBranches()`, `get selectedCategories()` gắn với `<nz-option *ngFor>` không có `trackBy`, cùng `[nzData]="paging.data || []"`, `[nzScroll]="{ x: '...' }"`, `[nzShowTime]="{ nzFormat: 'HH:mm' }"`.
  2. *Đệ quy cây danh mục thiếu guard vòng lặp & ghép parent $O(N^2)$*: Duyệt `catList.find(...)` trong vòng lặp dựng cây và gọi đệ quy `getCategoryPath(cat)` không kiểm tra `visited: Set<string>`.
  3. *Upload file tự đóng gói `FormData` với key `'file'`*: Sai contract so với `UploadService.upload(file)` (gửi field `'files'`, trả mảng `data[0].fullPath`).
- **Hậu quả**: Mỗi chu kỳ Change Detection Angular hủy và tạo lại toàn bộ `<nz-option>`, kích hoạt `@ContentChildren.changes` của `NzSelectComponent` lặp vô hạn làm tab trình duyệt treo 100% CPU rồi crash OOM ngay khi mở màn chi tiết; chức năng tải ảnh giải thưởng/sản phẩm không hoạt động.
- **Phòng ngừa**:
  1. Cache danh sách/tùy chọn vào plain class property + lookup map và chỉ tính lại bằng `rebuild*()` trong `ngOnChanges`/event handler; tách object cấu hình sang `readonly` field và gắn `trackBy` cho `*ngFor`; bảo đảm `paging.data` luôn là array trong TypeScript.
  2. Dùng `Map<id, node>` để gắn `parent` ($O(N)$ kèm `parentId !== _id`) và truyền `visited = new Set<string>()` trong mọi hàm đệ quy đường dẫn cây.
  3. Mọi tác vụ tải ảnh chuẩn trong `ecom-admin` phải gọi `uploadService.upload(file)` và lấy URL theo thứ tự `data[0]?.fullPath || first?.url || first?.path`.

## 94. Bỏ Sót Bỏ Dấu VietGuys SMS `type=0`/`'auto'`, Trùng Cảnh Báo `HttpService`, Lộ Kết Quả Quay Sớm & Hiện Raw ObjectId Mẫu SMS Trên `delivery-log` (`ecom-notification`, `ecom-admin`)
- **Anti-pattern**:
  1. *Gửi nguyên văn tiếng Việt có dấu khi VietGuys `type=0`, hoặc ở chế độ `'auto'` xét dấu trên chuỗi đã ghép biến động (`400.000đ`), hoặc dùng `LanguageHelper.nonAccentVietnamese` / `StringHelps.removeVietnameseTones` cho SMS*: Lỗi font nhà mạng, nhảy cước `type=8` (70 ký tự/SMS), hoặc hỏng chữ hoa/URL.
  2. *Gọi thêm `modalService.error({ nzContent: res.message })` sau khi `HttpService` đã xử lý phản hồi lỗi `statusCode`*: Hiện đồng thời 2 hộp thoại lỗi chồng nhau.
  3. *Cập nhật badge/kết quả trúng thưởng ngay khi nhận response API trước khi hiệu ứng quay kết thúc*: Lộ kết quả sớm khi vòng quay đang quay.
  4. *Chỉ khớp `tpl.type === log.template` và khóa tải mẫu SMS theo quyền `SmsConfiguration:SHOW` trên `delivery-log`*: Khi log lưu `_id` của mẫu SMS đích danh, bảng và bộ lọc hiển thị raw ObjectId thay vì tên mẫu.
- **Phòng ngừa**:
  1. Dùng `stripVietnameseDiacritics` khi `smsType === 0`; chế độ `'auto'` xét dấu trên văn bản tĩnh của mẫu (đã bỏ `{{...}}`); fallback `pid` về `template.type` khi gửi theo `_id`.
  2. Sau lời gọi `HttpService` có `res?.statusCode`, chỉ gán `errors` inline và `return`.
  3. Tách trạng thái kết quả đang quay và chỉ công bố khi animation dừng hẳn (`onSpinComplete`).
  4. Tải mẫu SMS trên `delivery-log` bằng `listSmsTemplateOptions({})`, index `smsTemplateById`, đăng ký cả `_id`/`type` vào bộ lọc và hiển thị `name` + subtext `type` đồng nhất với Zalo ZBS.

## 95. Phát Topic Trước Khi Ghi DB / Gây Tác Dụng Phụ Chéo Domain & Khóa Cứng Cron Nhắc Bằng Cờ One-Shot `remindedAt` (`ecom-ecommerce`, `ecom-marketing`, `ecom-worker`)
- **Anti-pattern**:
  1. *Gọi `sendToTopic(...)` trước `await orderRepository.updateOne(...)` (như `updateOrderWithCost`) hoặc quên phát topic ở các luồng đổi trạng thái trả hàng/hoàn tác/hoàn thành (`goods-receipt-received`, `refunded`, `customerNotTaking`, `clear-staff-debt`, `completeWithoutQuantity`)*: Consumer đọc dữ liệu cũ hoặc hoàn toàn không thu hồi/kích hoạt mã dự thưởng.
  2. *Phát nhầm `TopicEcommerceSaleOrderRefundMessage` hoặc trùng `TopicEcommerceSaleOrderCompletedMessage` chỉ để báo sang `ecom-marketing`*: Kích hoạt tác dụng phụ tạo phiếu hoàn tiền bên `ecom-finance` hoặc cộng trùng `spendAmount` bên `ecom-iam`.
  3. *Đọc `totalAmount` cho đơn `PARTIAL_RETURNED`/`PARTIAL_COMPLETED` hoặc kích hoạt sớm mã ở `OrderStatus.SHIPPED`*: Sai giá trị còn lại sau trả một phần (`totalRevenue`) và kích hoạt mã sai bảng quy ước trạng thái.
  4. *Dùng `remindedAt: { $exists: false }` làm khóa cứng 1 lần duy nhất ở cấp chương trình trong cron nhắc lịch quay*: Khi cron chạy ở thời điểm chưa có mã `ACTIVE`, thiếu template, hoặc Admin thay đổi `drawAt`/`remindBeforeHours` sau đó, toàn bộ mã mới và lịch quay mới bị bỏ qua vĩnh viễn.
- **Phòng ngừa**:
  1. Luôn `await` cập nhật MongoDB xong mới `sendToTopic`; rà soát đủ mọi điểm đổi trạng thái liên quan và chỉ dùng topic không gây tác dụng phụ chéo domain (`Returned`, `Undo`, `UpdatedOrderInfo`).
  2. Ưu tiên `totalRevenue` cho `PARTIAL_RETURNED`/`PARTIAL_COMPLETED`, chỉ kích hoạt mã tại `OrderStatus.COMPLETED`, bọc `evaluateOrderById` bằng Redis lock theo `orderId` (`finally` release) và nạp cả `programId` của các mã `PENDING`/`ACTIVE` hiện có.
  3. Bỏ cổng chặn cứng `remindedAt: { $exists: false }`; kiểm tra kênh/template trước khi lấy Redis lock theo `programId`; tăng `remindRevision` (giữ `remindedDrawAt`) khi sửa lịch quay/thời gian nhắc và dedup nguyên tử trên `ticket.sentTriggers` theo khóa phiên bản lịch (`remindKey` / `rescheduleKey`) kèm guard `$nin` cho chương trình legacy.

## 96. Sync HTTP Backfill N+1 Gây 504, Bỏ Quên Khóa Đổi Phạm Vi Khi Đã Có Mã / Đang Quét, Nhầm `product-cat` Thay `product-cat-bus`, Và `nz-input-group` Đẩy Tràn `<nz-select>` (`ecom-marketing`, `ecom-admin`)
- **Anti-pattern**:
  1. *Chạy quét cấp bù hàng chục nghìn đơn đồng bộ trong 1 HTTP `POST`, gọi N+1 `findOne` từng đơn và `.sort({ _id: 1 })` trên tập lọc `createdAt`*: Gây 504 Gateway Timeout (>60s), nghẽn DB và hết hạn Redis lock giữa chừng; không chặn sửa điều kiện sản phẩm/quay thưởng khi đang quét hoặc sau khi đã phát sinh mã dự thưởng.
  2. *Dùng `ProductCatRepository` / `<cat-filter>` cho ngành hàng kinh doanh hoặc chỉ đối chiếu `_id` thay vì `mappingCode` 3 cấp `catBus`/`subCatBus`/`segmentSubCatBus`*: Chọn sai cây danh mục và không khớp được sản phẩm trên đơn hàng.
  3. *Bọc `<nz-select>` nhãn dài trong `<nz-input-group nzSearch [nzAddOnAfter]>`*: `display: table` tự kéo giãn đẩy tràn và đè lên các nút thao tác kế bên.
  4. *Gọi `Promise.allSettled` trên microservice có `tsconfig` target < ES2020*: Pass trên Jest/Node 24 nhưng fail `TS2550` khi `nest build`.
- **Phòng ngừa**:
  1. Tách `POST .../backfill` chạy nền trả `{ status: 'running' }` + `GET .../backfill/status` (tự phát hiện mất lock); diệt N+1 bằng 1 query `$in`/batch 500 + keyset `(createdAt, _id)` + heartbeat TTL Redis lock; chặn sửa/quay thưởng khi đang quét (`409 Conflict`) và chặn đổi sản phẩm áp dụng khi đã phát sinh mã (`400 Bad Request` + khóa UI).
  2. Dùng `ProductCatBusRepository` / `productCatBusService.filter({})` lấy đủ 3 cấp, mở rộng `mappingCode` vào `productCatApplyIds` và đối chiếu case-insensitive trên `catBus`/`subCatBus`/`segmentSubCatBus`.
  3. Dùng Flex `w-0 min-w-0 flex-1` + `shrink-0` thay `<nz-input-group>` cho `<nz-select>` + nút; dùng `Promise.all` bọc `.then(fulfilled, rejected)` trên repo target < ES2020.

## 97. Sinh QR Chéo Pháp Nhân (`NK` $\rightarrow$ `MSB PICO`), Thiếu Chốt Chặn `VerifyVA`/`IPN`, Thiếu Audit Log `/payment/link` & Dùng Chung Durable Queue Cho Broadcast Invalidation (`core`, `ecom-finance`, `ecom-ecommerce`)
- **Anti-pattern**:
  1. *Sinh QR theo `staffBranch.legalEntityCode` + `staffBranch.code` cho mọi đơn hàng (hoặc ép `staffBranch.code` đi cùng `order.legalEntityCode` khác pháp nhân)*: Khi nhân viên chi nhánh `HO` (`PICO`) thao tác đơn `NK`, hệ thống sinh VA `MSB PICO` và gạch nợ chéo pháp nhân, hoặc bị TCB từ chối `"Tài khoản không đúng"` do `HO` không đăng ký trên TCB `NK`.
  2. *`MsbPaymentService.processVerifyVa` trả mặc định `responseCode: '0'` không kiểm tra đơn hàng, `processIpn` không đối chiếu `order.legalEntityCode` với pháp nhân cổng, và truy vấn `paymentDetail` không lọc `branchSegment`*: Mở cửa cho dòng tiền đơn `NK` chảy vào tài khoản `MSB PICO` và map nhầm `HO` $\rightarrow$ `NT`.
  3. *API `POST /payment/link` hoàn toàn stateless không ghi log `userId`, hoặc dùng chung 1 durable queue cố định cho broadcast vô hiệu hóa cache RAM giữa các pod*: Mất dấu truy vết khi xảy ra sự cố tài chính, hoặc chỉ 1 pod nhận được message invalidation còn các pod khác giữ key cũ.
- **Phòng ngừa**:
  1. Luôn xác định pháp nhân theo đơn hàng (`order.legalEntityCode`); chỉ dùng `staffBranch.code` khi cùng pháp nhân, ngược lại chuyển sang `order.branchCode` đã xác minh `paymentDetail` hợp lệ.
  2. `processVerifyVa` và `processIpn` bắt buộc tách `singleId`, kiểm tra `order.legalEntityCode` khớp pháp nhân cổng và lọc `paymentDetail` theo `branchSegment`.
  3. Ghi `PaymentGatewayLog`/audit log cho `/payment/link`, dùng **ephemeral auto-delete queue** cho broadcast invalidation giữa các pod, và đặt route tĩnh (như `stream-export`) trước route `:id` trong NestJS Controller.

## 98. `.forEach(async ...)` Nuốt Lỗi Consumer + Âm Bộ Đếm Flash Sale, Và `Set-Cookie` Trong `middleware.ts` Phá CDN Cache + Popup Cướp LCP/CLS (`ecom-marketing`, `nk-*-web`, `ecom-*-web`)
- **Anti-pattern**:
  1. *Dùng `.forEach(async ...)` trong RabbitMQ consumer (`order-created` / `order-canceled`), trừ bộ đếm không atomic, nhầm `=` thay `===` khi đối chiếu `branchCode`, hoặc trừ đơn hủy hôm qua vào `soldQuantity` ngày hôm nay*: Consumer bỏ qua `await` và nuốt lỗi; bộ đếm `soldQuantity` âm (`-1`); copy đè số bán giữa các chi nhánh.
  2. *`middleware.ts` tự gắn `Set-Cookie: sale-region` cho khách vãng lai, preload ảnh popup `fetchpriority="high"`, mở `<Dialog>` scroll-lock ngay khi load, hoặc truyền `width='0' height='0'` trên `ModuleBanner`*: CDN `BYPASS` 100% HTML cache, ảnh popup cướp Mobile LCP (`>6s`), Desktop CLS bùng nổ (`>0.8`), và `__NEXT_DATA__` phình quá `150 KB`.
- **Phòng ngừa**:
  1. Dùng `for ... of` + `await` trong consumer; trừ bộ đếm bằng MongoDB Pipeline Update `$max: [0, { $subtract: [...] }]` kèm guard `order.createdAt < startOfTodayVN` cho rule `EACH_DAY_*`, và cộng bằng `$inc` + `arrayFilters`.
  2. Không `Set-Cookie` cho khách vãng lai trong `middleware.ts` (trả `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`, tách `private, no-store` khi có `token`); gỡ preload ảnh popup, thêm `scrollbar-gutter: stable`, truyền `priority` + kích thước thực cho banner đầu trang và strip props thừa khỏi `__NEXT_DATA__`.
