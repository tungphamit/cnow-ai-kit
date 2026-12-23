---
trigger: model_decision
description: "Kích hoạt khi làm việc với tích hợp Sàn TMĐT (Shopee, Lazada, TikTok Shop, Tiki), Webhook HMAC, đồng bộ đơn hàng sàn, ánh xạ sản phẩm erpSku hoặc đẩy đơn To-Shipper trong ecom-market, core và ecom-worker."
---

# Quy tắc Tích hợp Sàn TMĐT Pico & Cnow (Pico & Cnow Marketplace Integration Rules)

_Last updated: 2026-10-14 (v2 — Tối ưu hóa Progressive Disclosure trigger: model_decision)_

Tài liệu này là quy chuẩn kỹ thuật chuyên biệt cho việc tích hợp, vận hành và đồng bộ dữ liệu với các sàn thương mại điện tử (Shopee, Lazada, TikTok Shop, Tiki) trong microservice `ecom-market` và các worker liên quan của hệ sinh thái Cnow.

---

## 1. Bảo Mật Webhook & Xác Thực Chữ Ký HMAC (Webhook Security)

- **Xác thực HMAC bắt buộc**: Mọi endpoint Webhook nhận sự kiện từ các sàn TMĐT (Shopee, Lazada, TikTok Shop, Tiki) BẮT BUỘC phải thực hiện xác thực chữ ký số HMAC (SHA256) trước khi xử lý payload.
- **Cấm tắt HMAC Guard**: Tuyệt đối không bao giờ được comment out, bypass hoặc vô hiệu hóa các HMAC guards/interceptors trên môi trường Production hay Staging.
- **Từ chối ngay lập tức**: Nếu chữ ký HMAC không hợp lệ hoặc thiếu timestamp hợp lệ (chống replay attack), lập tức từ chối với HTTP 401/403 và ghi nhận cảnh báo bảo mật.

---

## 2. Đồng Bộ Đơn Hàng Sàn TMĐT (Marketplace Order Sync)

### 2.1. Chặn Đơn Đã Hủy / Chưa Thanh Toán (Status Guard)
- **Kiểm tra trạng thái ở đầu hàm**: Mọi service kéo và tạo đơn hàng từ sàn (`shopee`, `tiktokshop`, `lazada`) BẮT BUỘC phải đặt Guard kiểm tra trạng thái ngay ở đầu hàm `createOrder`.
- **Ném lỗi nghiệp vụ chuẩn**: Nếu đơn sàn đang ở trạng thái đã hủy (`CANCELLED` / `IN_CANCEL`), chưa thanh toán hoặc chưa sẵn sàng xử lý, ném ngay:
  `throw ReturnErrorModel(SYSTEM_CODE.MARKET_ORDER_SKIPPED_BY_STATUS)`.
- **Cấm tạo đơn rác**: Tuyệt đối không tạo đơn nội bộ ở trạng thái `CANCELED` và không ghi bản ghi rác vào collection `marketOrderMissingRepository` khi đơn bị bỏ qua do trạng thái hợp lệ từ sàn (Tránh Anti-pattern #36).

### 2.2. Chuẩn Hóa Ánh Xạ Sản Phẩm 2 Tầng (Two-Tier Product Resolution)
Khi phân giải sản phẩm từ đơn hàng sàn TMĐT sang sản phẩm nội bộ trong Catalog:
- **Ưu tiên 1 (Mapping sàn)**: Tìm trong bảng mapping `MarketProduct` theo đúng sàn và khớp pháp nhân (`legalEntityId`).
- **Ưu tiên 2 (Fallback Catalog strictly erpSku)**: Fallback tìm trực tiếp trong Catalog **chỉ theo `erpSku`** (`x.erpSku === normalizedSku || x.erpSku === item.sku`) và khớp đúng pháp nhân.
- **Cấm tuyệt đối fallback sang `model` hay `code` của Catalog**: Không được dùng model hoặc code để đoán SKU, tránh việc ghép nhầm sản phẩm khác loại hoặc sai quy cách đóng gói.
- **Xử lý thiếu mapping**: Khi không tìm thấy sản phẩm sau 2 tầng, ném ngay `ReturnErrorModel(SYSTEM_CODE.MARKET_ORDER_PRODUCT_NOT_MAPPED)` để lưu vết vào `marketOrderMissingRepository` và thông báo quản trị viên map thủ công (Tránh Anti-pattern #37).

---

## 3. Đẩy Đơn Người Bán Tự Vận Chuyển Trên Sàn (Non-integrated To-Shipper Dispatch)

Đối với các đơn hàng sàn sử dụng kênh vận chuyển do người bán tự giao (Non-integrated / Seller Own Fleet, ví dụ Shopee kênh 59000, 59999):

### 3.1. Quy Trình 2 Pha Bắt Buộc (Two-Phase Dispatch)
- **Pha 1 (Read-only Pre-flight Inspection)**: `GET .../to-shipped/check` — kiểm tra tính hợp lệ của đơn hàng nội bộ và trạng thái đơn sàn, trả về danh sách cảnh báo hoặc xác nhận đủ điều kiện giao, không làm thay đổi trạng thái dữ liệu.
- **Pha 2 (Execution with Re-check)**: `POST .../to-shipped` — thực thi đẩy đơn. BẮT BUỘC phải re-check tức thì trạng thái đơn trước khi gọi API sàn đối tác để chống race condition.

### 3.2. Cổng Kiểm Soát Điều Kiện Đẩy Đơn
- **Trạng thái nội bộ**: Chỉ áp dụng cho đơn nội bộ ở các trạng thái hợp lệ (`CONFIRMED`, `PROCESSING`, `SHIPPING`).
- **Trạng thái sàn**: Sàn TMĐT phải ở trạng thái `READY_TO_SHIP` hoặc `RETRY_SHIP`.
- **Kiểm tra 100% kiện hàng**: Toàn bộ kiện hàng (`packages.every(...)`) phải thuộc kênh người bán tự vận chuyển (`59000`, `59999`). Cấm tự động đẩy đơn do Shopee/ĐVVC liên kết giao hoặc đơn bị chia làm nhiều kiện (`packageCount > 1`).

### 3.3. Chuẩn Hóa Dữ Liệu & Audit Log
- **Mã vận đơn (`trackingNumber`)**: Chuẩn hóa mã vận đơn gửi sang sàn theo đúng mã đơn hàng nội bộ Cnow (`order.code`).
- **Audit Log**: Ghi nhận toàn bộ thông tin kiểm toán vào `MarketLogRepository` gồm: actor, payload request, response sàn, và thời gian thực thi (execution time ms).
- **Phân loại lỗi mạng an toàn (Network Resilience)**: Nếu API sàn TMĐT đã phản hồi nhận lệnh thành công (HTTP 200), bước đồng bộ trạng thái nội bộ tiếp theo nếu gặp lỗi mạng chập chờn chỉ được ghi `logger.warn`, tuyệt đối không đánh fail toàn bộ request khiến người dùng thao tác lại gây duplicate call (Tránh Anti-pattern #50).

---

## 4. Định Tuyến Vùng Bán & Nhất Quán Thuộc Tính Chi Nhánh (Routing & Branch Consistency)

- **Định tuyến Địa giới Hành chính ($or Dual-Province)**: Khi truy vấn `SaleRegion` hoặc tìm chi nhánh/kho phụ trách theo tỉnh thành cho đơn hàng sàn TMĐT, bắt buộc dùng truy vấn song song:
  `$or: [{ provinceCodes: province?.code }, { provinceCodesV2: province?.code }]`
  nhằm tương thích cả 2 bộ mã địa giới hành chính (63 tỉnh cũ `OLD` và đơn vị mới `NEW`), tránh sót kho phụ trách khiến đơn không gán được kho.
- **Nhất quán tên trường Branch**:
  - `SaleRegionModel` sử dụng `saleBranchCode`.
  - `MarketWarehouseModel` và `OrderModel` sử dụng `branchCode`.
  - Cấm ép kiểu `any` (`(region as any).branchCode`) gây ra giá trị `undefined` tại runtime. Luôn map rõ ràng: `branchCode = region.saleBranchCode`.
