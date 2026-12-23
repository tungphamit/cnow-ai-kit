---
name: marketplace-lazada-shopee-tiktok
description: "Sử dụng cho phát triển connector sàn TMĐT (Shopee, Lazada, TikTok Shop, Tiki) trong ecom-market và core: xác thực đa app, đồng bộ sản phẩm ERP, đồng bộ tồn kho, tiếp nhận đơn hàng và xử lý webhook HMAC."
---

# Phát triển Sàn TMĐT Lazada-Shopee-TikTok-Tiki (Pico Marketplace Development)

_Last updated: 2026-09-22 (v5 — Cancelled Order Guard & Strict ERPSku Mapping)_

## Khi nào cần sử dụng
- Triển khai hoặc sửa lỗi API sàn TMĐT trong `ecom-market` và `core`.
- Xây dựng cơ chế xác thực/refresh token, quản lý **Multi In-House App (TikTok Shop 1:1)** & **Publish App (1:N)**, đồng bộ sản phẩm ERP, đồng bộ đơn hàng, cập nhật tồn kho.
- Xử lý các sự kiện webhook từ sàn (Shopee Push Notification, Lazada webhook, TikTok Shop webhook, Tiki webhook).
- Xử lý chênh lệch tài chính đơn hàng (voucher, phí ship, đồng tài trợ Co-sponsorship, LPI Rebate).
- Bổ sung hoặc tối ưu hoá việc in/tải Phiếu giao hàng (Waybill) sàn TMĐT.

## Quy trình làm việc (Workflow)
1. **Kiến Trúc Multi In-House & Publish App**:
   - `MarketplaceConfig`: Sử dụng composite index `{ type: 1, appKey: 1 }` và trường `isDefault: boolean`.
   - `MarketAuthentication` & `MarketInfo`: Bắt buộc lưu kèm `appKey` để định danh chính xác credentials của từng gian hàng khi refresh token hoặc gọi Open API.
2. **Tách biệt Adapter & Base Hierarchy**:
   - Thừa kế từ `BaseMarketOrderService` và `BaseMarketApiClient`. Không trộn lẫn logic giữa các sàn.
3. **Chuẩn Hóa Đơn Hàng & Thích Ứng Schema Cnow**:
   - **Chặn Đơn Hủy / Chưa Thanh Toán (Status Guard)**:
     - Trước khi khởi tạo đơn hàng (`createOrder`), BẮT BUỘC kiểm tra trạng thái đơn trên sàn. Nếu thuộc `['CANCELED', 'CANCELLED', 'FAILED', 'UNPAID', 'ON_HOLD']`, ném ngoại lệ dừng tạo đơn ngay (`MARKET_ORDER_SKIPPED_BY_STATUS`).
     - Khi đồng bộ theo mã đơn (`syncOrderByCode`), nếu phát hiện đơn hủy trên sàn, cập nhật thông báo rõ ràng vào `MarketOrderMissing`: `"Đơn {orderCode} đang ở trạng thái {status} trên sàn nên không đồng bộ"`.
   - **Gán Pháp Nhân**: Luôn lấy `legalEntityCode` từ `MarketInfo` gán vào `OrderModel`.
   - **Địa Giới Hành Chính**: Sử dụng `AreaRepository` phân giải ID theo `version: AreaVersionEnum.OLD (1)` hoặc `version: AreaVersionEnum.NEW (2)`.
   - **Phân Bổ Kho & Chi Nhánh**: Truy vấn `SaleRegion` theo cấu trúc `$or: [{ provinceCodes: province?.code }, { provinceCodesV2: province?.code }]` để lấy `saleBranchCode` (gán vào `branchCode` của `OrderModel`), đảm bảo tương thích cả 2 chuẩn phân cấp tỉnh thành (OLD/NEW) và tránh ép kiểu `any` sai trường.
   - **Khớp SKU ERP (Nguyên Tắc Khớp Bắt Buộc - Không Fallback Bừa Bãi)**:
     - **Ưu tiên 1**: Tìm trong bảng mapping sàn `MarketProduct` (khớp `sku` hoặc `model` của mapping) $\rightarrow$ lấy `productId` và kiểm tra pháp nhân `legalEntityCode`.
     - **Ưu tiên 2 (Fallback Catalog)**: Nếu không có trong `MarketProduct`, fallback tìm trực tiếp trong Catalog **chỉ theo `erpSku`** (`product.erpSku === item.sku`).
     - **Tuyệt đối KHÔNG** fallback tìm theo `model` hay `code` trong Catalog (tránh gán nhầm sang sản phẩm khác có cùng ký hiệu model nhưng khác mã ERP).
     - **Chặn Tạo Đơn Khi Thiếu Mapping**: Nếu không tìm thấy sản phẩm hợp lệ, BẮT BUỘC ném ngoại lệ `ReturnErrorModel(SYSTEM_CODE.MARKET_ORDER_PRODUCT_NOT_MAPPED, { orderCode, sku })` để dừng tạo đơn ngay và lưu vào `MarketOrderMissing`, không để lọt đơn rỗng/lỗi vào hệ thống OMS.
   - **Bắn 3 Queue Messages Chuẩn**:
     - `QueueFinanceCreatePaymentTransactionMessage`
     - `QueueMarketOrderUpdateVoucherDistributionMessage` (`{ _id: order._id }`)
     - `QueueMarketUpdateGIRInformationMessage` (`{ orderCode, storeCode, type: 'branchOut' }`)
4. **Hàng Đợi & Background Jobs Đa Nền Tảng**:
   - Background scan sử dụng **Redis Distributed Lock 20 phút** (`setIfNotExists`).
   - Quét song song đa sàn bằng `Promise.allSettled` kết hợp timeout per-platform cô lập (10 phút).
5. **Bắt buộc xác thực HMAC**:
   - Shopee: `X-Shopee-Signature`
   - TikTok Shop: `sha256_hmac(app_secret, timestamp + path + body)`
   - Lazada: `sha256_hmac(app_secret, sorted_params)`
6. **Quản Lý Vòng Đời Đơn Hàng Chưa Mapping (`MarketOrderMissing` Lifecycle)**:
   - **Ghi nhận lỗi**: Khi đơn hàng sàn không tìm thấy SKU mapping (`MarketProduct`) hoặc thiếu cấu hình kho/vùng bán, ghi nhận vào `marketOrderMissingRepository` với `{ orderId, type, shopId, legalEntityCode, message, status: PENDING }`.
   - **Tự động giải phóng (Auto-Resolve Invariant)**: Khi đơn hàng được tạo mới (`createOrder`), hoặc duplicate key fallback (đơn đã tồn tại), hoặc đồng bộ thành công (`syncOrderByCode` / `updateOrder`), **BẮT BUỘC** phải gọi:
     ```typescript
     await this.marketOrderMissingRepository
       .deleteOne({ orderId: <orderNumber>, type: <MarketType> })
       .catch(() => {});
     ```
   - **Đồng bộ từ Admin**: Khi người dùng mapping sản phẩm trên Admin Portal và kích hoạt `autoSyncOrder: true`, luồng gọi `manual-sync` $\rightarrow$ giải phóng bản ghi missing trong DB $\rightarrow$ làm mới bảng theo dõi `market-order-missing`.

## Quy tắc đặc thù theo Sàn
- **Shopee**:
  - Đối soát tài chính: `shopeeVoucherAmount = totalAmount - buyerTotalAmount` (Tự động cân bằng).
  - Bảo vệ địa chỉ: Không ghi đè địa chỉ chứa ký tự ẩn `***` lên địa chỉ hợp lệ hiện có.
- **Lazada**:
  - Đối soát tài chính LPI Rebate: `itemPrice = salePrice - lpiRebate - cosponsorVoucher`.
  - Phân bổ voucher đồng tài trợ theo từng item (`adjustCoSponsorshipBatch`).
- **TikTok Shop**:
  - Mô hình Multi In-House: Hỗ trợ nhiều In-House App (mỗi App $\leftrightarrow$ 1 Seller) và Publish App.
  - Return / Reverse Logistics: Bắt `reverse_order_id` hoặc webhook `RETURN_OR_REFUND` để kích hoạt phiếu trả hàng.
  - **Chặn Đơn Hủy**: Chặn các trạng thái `['CANCELED', 'CANCELLED', TiktokShopOrderStatus.CANCELED, TiktokShopOrderStatus.FAILED, TiktokShopOrderStatus.UNPAID, TiktokShopOrderStatus.ON_HOLD]` ở đầu `createOrder`, ném `MARKET_ORDER_SKIPPED_BY_STATUS`.
  - **Khớp Biến Thể Ghép (`splitTikTokModelSku`)**: Khi xử lý SKU biến thể ghép, bắt buộc kiểm tra theo thứ tự: (1) `MarketProduct` mapping, (2) Fallback Catalog **chỉ theo `erpSku`**. Ném lỗi `MARKET_ORDER_PRODUCT_NOT_MAPPED` ngay lập tức nếu thiếu bất kỳ sản phẩm chính hoặc quà tặng kèm (`extraProduct`).

## Audit và Ghi log
- Lưu trữ payload thô của sàn trong `MarketLog` kèm các chỉ số đo lường (status code, thời gian xử lý, header chữ ký).
- Mọi thao tác đều log structured, che giấu các trường nhạy cảm (`appSecret`, `authToken`).

## Các lệnh nhanh (Quick Commands)
```bash
rg -n "shopee|lazada|tiktok|tiki|webhook|token|sync|hmac|signature" src
npm test
npm run build
```
