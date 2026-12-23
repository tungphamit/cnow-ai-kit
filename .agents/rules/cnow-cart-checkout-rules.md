---
trigger: model_decision
description: "Kích hoạt khi làm việc với Giỏ hàng (Cart), Khuyến mãi/Voucher, Sản phẩm Combo, License Key, Checkbox/Date Input hoặc Thủ tục Thanh toán (Checkout) trên Storefront (ecom-*-web, nk-*-web, cnow-web), ecom-ecommerce và ecom-admin."
---

# Quy tắc Giỏ Hàng, Voucher & Checkout Storefront (Pico & Cnow Cart & Checkout Rules)

_Last updated: 2026-11-14 (v12 — Bổ Sung Chế Độ Trả Góp Đa Mô Hình package/legacy/not_payoo, OnePay Cấp 1 Sản Phẩm & Guard amountForMinCheck PDP)_

Tài liệu này xác lập bộ quy chuẩn kỹ thuật cho Giỏ hàng (Cart), Khuyến mãi/Voucher, Sản phẩm Combo, Xác thực OTP và Thanh toán (Checkout) trên các Storefront (`ecom-desktop-web`, `ecom-mobile-web`, `nk-desktop-web`, `nk-mobile-web`, `cnow-web`), Backend (`ecom-ecommerce`) và Admin Portal (`ecom-admin`).

---

## 1. Quy Tắc Nhân Số Lượng Sản Phẩm Thành Phần Combo (Component Quantity Multiplier)

- **Tầng Shared Core (`core`)**: Bắt buộc trường `quantity: number` (`required: true`, `@IsInt()`, `@Min(1)`) trong `ComponentProductModel`. Cấm dùng trường `code` để lưu số lượng.
- **Toàn bộ luồng bóc tách đơn hàng (Giỏ hàng, Đơn Storefront, Đơn Admin, Đơn sàn TMĐT, Kho vận WMS)**:
  $$\text{componentQuantity} = \text{parentQuantity} \times (cp.quantity \parallel 1)$$
  Áp dụng nhân hệ số cho cả việc tính toán phân bổ giá net (`netPrice`). Luôn fallback `(cp.quantity || 1)` để bảo vệ dữ liệu cũ (Tránh Anti-pattern #49).
- **Tầng Frontend Admin (`ecom-admin`)**: Khi cập nhật số lượng combo cha, bắt buộc tự động nhân và đồng bộ số lượng các dòng con (`syncComponentQuantities`).

---

## 2. Phòng Vệ Null Guard & Graceful Error Cho Voucher Giỏ Hàng (Cart Voucher Null Safety)

- **Bảo vệ Null Guard cho Coupon Raw**: Khi gửi mã coupon raw chưa có `targetId`, `coupons.find(...)` sẽ trả về `undefined` nếu mã không hợp lệ. Backend `ecom-ecommerce` BẮT BUỘC kiểm tra `if (!originalCoupon)` trước khi truy cập `originalCoupon.target`, tránh ném `TypeError` làm sập HTTP 500 (Tránh Anti-pattern #52).
- **Graceful Error Handling tại nhánh `couponApplyForOrder`**: Nếu `!couponObject`, truy vấn fallback `couponRepository.find({ code: coupon.couponCode })` và trả về HTTP 200 kèm `mes: COUPON_INVALID` thay vì lỗi 500.

---

## 3. Thu Thập Email Khách Hàng & Ràng Buộc License Key (Storefront Checkout Standard)

- **Thu thập & Bảo vệ Email**: Hiển thị ở hàng riêng biệt trên form nhận hàng (`disabled={false}`). Email nhập tại Checkout chỉ map vào `shippingAddress.email` của đơn hàng, cấm gọi API `updateUser` làm thay đổi thông tin định danh tài khoản.
- **Phòng thủ 3 tầng nhận diện sản phẩm License Key**: Tầng 1 (Sync trên `cart.products.type`) $\rightarrow$ Tầng 2 (Async fallback `GET /api/product/:id`) $\rightarrow$ Tầng 3 (RAM Cache `productTypeCache` chống N+1).
- **Dynamic Validation & Auto-Scroll Viewport Centering**: Bọc Yup schema trong `useMemo(() => schema({ hasLicenseKey }), [hasLicenseKey])`. Khi lỗi validation, tự động cuộn `scrollIntoView({ behavior: 'smooth', block: 'center' })` và focus vào `id="checkout-email-input"` (Tránh Anti-pattern #51).

---

## 4. Chuẩn Hóa Giao Diện & Vận Hành Voucher Giỏ Hàng (Storefront Smart Voucher Override Standard)

- **Pre-flight Cô Lập**: Khi nhập mã tay `rawCode`, chỉ gửi duy nhất `params.append('coupon', rawCode)` lên `api/shopping-cart` để thẩm định. Cấm gửi kèm `stagedSelected` khi pre-flight để chống lây nhiễm lỗi chéo (Tránh Anti-pattern #53).
- **Smart Override Engine**:
  - *Order Voucher*: Ghi đè mã đơn hàng cũ trong `stagedSelected`, giữ nguyên các mã cấp sản phẩm.
  - *Product Voucher*: Chỉ ghi đè mã cũ của chính sản phẩm thỏa mãn điều kiện, giữ nguyên mã đơn hàng và sản phẩm khác.
- **Staging 2 Pha & Safe Revert (`committedManualVouchers`)**:
  - Khi nhập mã tay thành công, inject vào `manualVouchers` và giữ mở modal (No Premature Close).
  - Đóng modal bằng nút `[X]` hoặc backdrop mà không bấm "XÁC NHẬN" bắt buộc hoàn nguyên `stagedSelected` về `appliedSelected` và `manualVouchers` về `committedManualVouchers` (Tránh Anti-pattern #55).
  - Nút `[x]` trong ô input chỉ xóa text input (`clearInputCoupon`), cấm xóa voucher giỏ hàng.
- **Phòng Vệ 3 Tầng (`activeCoupons`)**: Cấm xóa voucher khi `!token` hoặc trong `useEffect([router])`. Luôn dùng:
  $$\text{activeCoupons} = \text{couponApply (RAM)} \parallel \text{voucherApply (LocalStorage)} \parallel \text{validCartCoupons (Server Data)}$$

---

## 5. Chuẩn Hóa Checkbox Kiểm Soát, Input Date Safari & Combobox Quốc Tịch

- **Controlled Checkbox & Loại Trừ Tương Hỗ**: Bắt buộc truyền `checked={Boolean(checked)}` (cấm `defaultChecked` trong form context). Ràng buộc loại trừ 2 chiều giữa Xuất hóa đơn công ty (`vat`) và Hoàn thuế GTGT (`taxRefund`) cả ở handler lẫn điều kiện render (Tránh Anti-pattern #57).
- **Input Date iOS Safari / WebKit**: Dùng `[&::-webkit-date-and-time-value]:min-h-[1.5em] [&::-webkit-date-and-time-value]:text-left`, phủ indicator `inset-0 opacity-0 cursor-pointer`, và ẩn text nội tại khi rỗng `!value && 'text-transparent'`.
- **Searchable Nationality Combobox (`NationalityCombobox`)**: Tải từ `/api/countries`, hỗ trợ tìm kiếm bỏ dấu Tiếng Việt (`NFD`) + tên tiếng Anh + mã quốc gia, điều hướng bàn phím (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`).

---

## 6. Chuẩn Hóa Unified Storefront Client, Xác Thực OTP, 7 Quy Tắc PDP/Cart & Đa Cổng Thanh Toán (`cnow-web` — ADR-0015)

- **Bất biến Chuyển giao Giỏ hàng Khách vãng lai (Guest-to-User Cart Handover Invariant)**:
  - Trong `storefrontLiveRequest` (`@cnow/shared`), khi đã có `accessToken`, **CHỈ gửi `Authorization: Bearer <token>` và TUYỆT ĐỐI KHÔNG gửi kèm header `uuid`**. Chỉ gửi `uuid` khi chưa đăng nhập, trừ duy nhất bước `POST /api/login` và `POST /api/register` (truyền cả `uuid` để Backend merge giỏ hàng khách vãng lai vào tài khoản) (Tránh Anti-pattern #61).
- **Đăng ký Tài khoản Kép reCAPTCHA (Dual-reCAPTCHA Registration)**:
  - Bước 1 (`POST /api/otp`): Gửi `{ phone, captchaToken: token1 }` $\rightarrow$ Bước 2 (`POST /api/register`): Bắt buộc sinh `captchaToken: token2` mới gửi kèm `{ phone, fullName, otp, password, captchaToken: token2 }` (token Google reCAPTCHA chỉ dùng 1 lần).
- **Tra cứu Đơn hàng OTP & Hủy Đơn 2 Bước**:
  - Khách vãng lai tra cứu đơn bắt buộc xác thực OTP (`POST /api/orders/otp` $\rightarrow$ `GET /api/orders/public?phone=...&code=...&otp=...`).
  - Hủy đơn (`PUT /api/orders/:id/cancel`): Nếu đơn đã thanh toán (`paymentStatus === 'PAID'`), bắt buộc mở `ModalRefund` thu thập thông tin tài khoản ngân hàng hoàn tiền (`GET /api/banks`).
- **7 Quy Tắc Sản Phẩm & Khuyến Mãi (PDP & Cart)**:
  1. *Quà tặng kèm (`GiftModel`)*: Lọc theo `remainingQuantity > 0` và thời gian hiệu lực; phân biệt nhóm chọn 1 (`single-choice` radio) vs nhận tất cả (`all-gifts`).
  2. *Mua kèm giá sốc (`AddOnDeal`)*: Chỉ kích hoạt khi sản phẩm chính còn trong giỏ; tự động gỡ ưu đãi mua kèm nếu xóa sản phẩm chính.
  3. *Combo (`ProductType.COMBO`)*: Bắt buộc kiểm tra tồn kho thành phần theo công thức nhân `parentQty * (cp.quantity || 1)`.
  4. *Dịch vụ lắp đặt (`ServiceModel`)*: Tự động ẩn/gỡ phí dịch vụ lắp đặt tại nhà khi chọn phương thức Nhận tại siêu thị (`AT_STORE`).
  5. *Trả góp (`Installment`)*: Giao thoa gói trả góp pháp nhân với `InstallmentTermReport`; trên **PDP**, bắt buộc **ẩn hoàn toàn** hộp thông báo khi SKU không thuộc chính sách trả góp (`unsupported` / `unsupported_lines` — không hiện câu `"Sản phẩm không thuộc chính sách trả góp."`), chỉ hiện thông báo khi `below_min_amount` trên PDP và giữ `disabledNote` ở bước chọn thanh toán trong Giỏ hàng.
     - *Hard Override Lock Kỳ Hạn Bằng 0 (`term = 0`)*: Đề xuất kỳ hạn sản phẩm `InstallmentTermProposedProductModel` hỗ trợ `term = 0` (@Min(0)) đóng vai trò là **Khóa tắt trả góp có thời hạn**. Khi phiếu đề xuất `term = 0` đang hiệu lực `[startTime <= now < endTime]`, `UpdateInstallmentTermReportConsumerService` upsert `term: 0` vào `InstallmentTermReport`. Toàn bộ luồng thẩm định trả góp (`arePrimaryProductsInstallmentEligible`, PDP CTA, Giỏ hàng) lập tức tắt mua trả góp cho sản phẩm. Khi hết `endTime`, consumer tự động loại bỏ dòng `term = 0`, khôi phục gói danh mục hoặc đề xuất cũ mà không cần can thiệp thủ công.
     - *Phân Biệt Giỏ 0 SP Chính Thuộc Chính Sách vs Giỏ Hỗn Hợp (`hasAnySupportedPrimaryLine`)*: Khi giỏ hàng hoặc PDP **không có bất kỳ sản phẩm chính nào** hiệu lực trong `InstallmentTermReport` (ví dụ giỏ chỉ chứa gói dịch vụ/BHMR `BT111`), Backend (`ecom-ecommerce` / `ecom-catalog`) BẮT BUỘC trả `installmentPlan: null` (`installmentPackage: null`) và lọc bỏ `{ method: 'installment' }` khỏi `paymentMethods`; trên Storefront ưu tiên `cart.paymentMethods` đã thẩm định theo SKU kèm điều kiện `provider.length > 0`. Chỉ trả `{ supported: false, reason: 'unsupported_lines' | 'below_min_amount' }` khi có $\ge 1$ SP chính thuộc chính sách trả góp để kích hoạt popup tách giỏ hỗn hợp hoặc thông báo thiếu giá trị tối thiểu.
     - *Chốt Chặn 3 Lớp `"Sản Phẩm Lưu Kho"` Cho Đề Xuất Trả Góp (`ProductTypeHelper.isStockManaged`)*: Chỉ sản phẩm thuộc loại `"Sản phẩm lưu kho"` (`!product.type || product.type === ProductType.PRODUCT`, gồm cả bản ghi cũ khuyết `type` và Combo có `type = 'product'`; chặn toàn bộ `otherService`, `shippingAndInstall`, `installationService`, `shippingService`, `expressService`, `licenseKey`, `purchaseVoucher`) mới được phép đưa vào `InstallmentTermProposed` và `InstallmentTermReport` xuyên suốt 3 lớp: (1) UI tìm kiếm & Excel Partial Import trên `ecom-admin`, (2) API `POST`/`PUT` tại `InstallmentTermProposedService` (miễn trừ các dòng cũ đã nằm sẵn trong phiếu khi `PUT` để vận hành vẫn sửa được `endTime`/`name`), và (3) Consumer `UpdateInstallmentTermReportConsumerService` tự động dọn sạch các mã phi lưu kho khỏi báo cáo trả góp.
     - *Phân Bổ Voucher Giỏ Hàng Pro-Rata (`distributeCartProductsVoucherAndDiscount`) & Ephemeral Overrides (`applyEphemeralCartQueryOverrides`)*: Mọi response `GET / POST /user/api/shopping-cart` và `/app/api/shopping-cart` bắt buộc đính kèm `discount` (`amount`, `discountItems`), `voucherDistribution` và `voucherProductDistribution` (mặc định `0` trên mọi dòng sản phẩm, phân bổ pro-rata theo tỷ lệ `(linePriceAfterDiscount * quantity) / totalOrderPriceForVoucher` không làm tròn khớp 1:1 với `OrderModel`). Khi client truyền tham số preview (`productIds`, `quantity`, `selectedGiftIds`, `unselectedBundleIds`, `services`), chỉ áp dụng trên bản sao trong bộ nhớ qua `applyEphemeralCartQueryOverrides` trước khi tính khuyến mãi và gói trả góp, tuyệt đối không ghi đè ngược vào DB `ShoppingCartModel`.
     - *Đặt Đơn Trả Góp Một Phần Trên Giỏ Hàng Hỗn Hợp (`Mixed-Cart Partial Installment`) & Tự Động Tính Lại Khi Giỏ Hàng Thay Đổi*: Khi giỏ hàng có cả sản phẩm được trả góp và sản phẩm không được trả góp (hoặc đơn giá sau KM $< \text{minAmount}$ của gói) nhưng có $\ge 1$ sản phẩm chính đủ điều kiện (`installmentPlan.supported === true`, `installmentPlan.amount > 0`), hệ thống **cho phép đặt đơn trả góp một phần trực tiếp trên cùng 1 đơn hàng** (`payment.method = INSTALLMENT`, `payment.installment.amount = installmentPlan.amount`, `nonInstallmentAmount = totalRevenue - installmentAmount`), hiển thị cảnh báo inline trong giỏ hàng và chi tiết đơn hàng, tuyệt đối không mở popup tách thành giỏ hàng mới. Sau mỗi lần giỏ hàng thay đổi (thêm/xóa/đổi số lượng sản phẩm, chọn/bỏ chọn dòng hàng, áp/gỡ voucher, đổi dịch vụ/quà tặng/bundle), cả Backend và Storefront (`cnow-web`, `nk-*-web`, `ecom-*-web`) bắt buộc tính lại `installmentPlan.amount` tối đa, `nonInstallmentAmount` và danh sách kỳ hạn `terms` (`term <= min(maxTerms)`), đồng thời tự động kẹp lại kỳ hạn đang chọn nếu kỳ hạn cũ không còn hợp lệ.
     - *Cô Lập 3 URL Thanh Toán Trên `OrderPaymentModel`*: `paymentUrl` (VietQR), `paymentUrlVisa` (`payment.visa.paymentUrl` — TCB `TCB_ECOM`), và `installmentPaymentUrl` (`payment.installment.paymentUrl` — Payoo/OnePay) phải độc lập hoàn toàn; khi một phiên hết hạn chỉ gán `null` cho đúng URL của kênh đó.
  6. *Đặt trước (`PreOrder`)*: Kiểm tra cửa sổ `preOrderStartAt <= now <= preOrderEndAt` và hạn mức `orderedQuantity < maxPreOrderQuantity`; hiển thị tiền cọc `depositAmount`.
  7. *Voucher 2-Phase*: Tuân thủ mục 4 (Pre-flight cô lập + Smart Override + Safe Revert).
- **Đa Cổng Thanh Toán & Phân tách Pháp nhân (`pico` vs `nk`)**:
  - **VietQR Virtual Account (`PRC...`)**: Gọi `POST /api/payment-transactions` sinh tài khoản ảo định danh `PRC...` và render ảnh QR `https://img.vietqr.io/image/{bankBin}-{accountNo}-qr_only.png?amount={amount}&addInfo={description}`.
  - **Techcombank Ecom PGW v1.2.5**: Hỗ trợ Direct QR (`QR_DIRECT`) và Deeplink (`DEEPLINK`).
  - **Auto-Polling & Bảo Vệ ReturnURL Callback (`Anti-pattern #71`)**: Trang `/checkout/confirm` & `/checkout/[provider]/[type]` tự động kiểm tra trạng thái đơn hàng (`PENDING_IPN` 60s đầu poll `3s`, sau đó `15s`) và dừng ngay khi `paymentStatus === 'PAID'`; xóa tham số callback tạm thời bằng `window.history.replaceState` một lần (cấm `router.replace('?' + query)` gây loop SSR trên dynamic route) và trong `CartContainer` chỉ chuyển hướng `/search-order` khi HTTP `404` thực sự.
  - **Ràng buộc Thương hiệu (`Brand Payment Filtering`)**: Trên Nguyễn Kim (`brand === 'nk'`), bắt buộc ẩn phương thức `creditCard` (Quẹt thẻ/Thẻ tín dụng thường), chỉ giữ lại các phương thức hợp lệ (`cod`, `qrCode`, `vietqr`, `alePay`, `kredivo`, `homePayLater`, `momo`, `zalopay`, `vnpay`, `atm`).
  - **SSOT Phương Thức Thanh Toán Phụ Trên Chi Tiết Đơn Hàng (`/orders/[orderId]` — `Anti-pattern #75`)**:
    - **CẤM tuyệt đối** gắn cứng nút cổng thanh toán riêng lẻ (ví dụ `ModalTcbEcomPayment` / `[T] Thanh toán online qua Techcombank`) trực tiếp lên trang `/orders/[orderId]` hoặc `/checkout/confirm` bỏ qua danh sách phương thức thanh toán hợp lệ.
    - Bắt buộc dùng pure helper SSOT `src/utils/order-detail-payment.ts`: `resolveAvailableOrderPaymentMethods(order.paymentMethods, defaultMethods)` chỉ dùng mảng từ API khi có **`>= 2` phương thức hợp lệ** (ngược lại fallback về `defaultMethods` theo thương hiệu; không truyền `systemConfig` của `payment-management` làm mất baseline `COD`/`bankTransfer`).
    - `resolveOrderDetailSecondaryPaymentOptions` hiển thị các phương thức thanh toán khác cho cả đơn `COD` chưa thanh toán; giữ `BANK_TRANSFER` / `QR_CODE` / `CREDIT_CARD` khi trùng phương thức hiện tại đối với đơn thường (`depositStatus: 'unDeposited'` đang ẩn khối `<PaymentMethodDetail>` ở trên), và chỉ ẩn `BANK_TRANSFER` khi khối `.depositBlock` đã hiển thị QR đặt cọc ở trên.
    - Trên `cnow-web` (`OrderDetailPaymentSection.tsx`), hiển thị mục *"Đổi phương thức thanh toán"* dẫn sang `/checkout/confirm?orderNumberId=...` cho mọi đơn chưa thanh toán / chưa hủy (kể cả đơn `COD` có `installmentSupported = false`).

---

## 7. Chuẩn Hóa Phân Giải Tên Sản Phẩm Đa Tầng & Lọc Ẩn/Hiện Theo Vùng Bán Hàng (`sale-region` — ADR-0018)

- **Thứ tự ưu tiên phân giải tên sản phẩm thường (3 tầng tại `PriceManagementService.buildProductData`)**:
  $$\text{product.name} = \text{names}[\text{saleRegion}].\text{name.vi} \parallel \text{entityOverrides}[\text{legalEntityCode}].\text{name} \parallel \text{ProductModel.name}$$
  - Bắt buộc chạy `ProductEntityOverrideResolver.applyToProducts([product], legalEntityCode)` **trước**, sau đó mới gọi `ProductNameHelper.applyResolvedName(product, saleRegion, 'vi', true)` để xóa mảng `product.names` khỏi JSON trả về Storefront (`stripNames = true`) (Tránh Anti-pattern #67).
- **Thứ tự ưu tiên phân giải tên sản phẩm mua kèm (`ProductBundle` — 4 tầng tại `ProductBundleService.getProductBundlesAllowForProduct`)**:
  $$\text{bundle.name} = \text{Custom Bundle } e.\text{productName} \parallel \text{names}[\text{saleRegion}].\text{name.vi} \parallel \text{entityOverrides}[\text{legalEntityCode}].\text{name} \parallel \text{ProductModel.name}$$
  - Khi `displayOnWebsite && e.showOnWebsite && e.productName?.trim()`, ưu tiên tuyệt đối tên gói mua kèm do Admin cấu hình; bắt buộc xóa `names` và `entityOverrides` trước khi đẩy qua `PriceManagementService.buildProductData`.
- **Tự động bảo toàn trường `,names` & Lọc `viewWeb: false` tại tầng MongoDB (`ProductRepository`)**:
  - Trong `ProductRepository.listOpenForSale()` và `paginateOpenForSale()`, nếu `query.fields` có chứa `name` nhưng thiếu `names`, tự động nối thêm `,names` trước khi `.select()`.
  - Áp dụng `ProductRepository.applySaleRegionFilter(cond, saleRegion)` đẩy điều kiện lọc `viewWeb: false` trực tiếp vào MongoDB query; khai báo Standard (non-sparse) B-tree Index (`{ background: true }`) cho `articleCode`, `names.name.vi`, `entityOverrides.name.vi` kèm cơ chế tự phục hồi `ensureNonSparseIndex()` (`OnModuleInit`) và `buildRegexFallbackQuery` trong `BaseRepository` để tìm kiếm an toàn trong `$or` kết hợp `$text` mà không cần rebuild Compound Text Index (Zero-Downtime).
- **Bảo toàn tên gốc ERP trong DB Đơn hàng & Phân giải động trên `user-api` (`ecom-ecommerce`)**:
  - Khi tạo đơn (`OrderService.create`), **giữ nguyên tên gốc ERP** trong DB `OrderModel.products[].name` để không ảnh hưởng Kế toán, Hóa đơn điện tử, Odoo và WMS.
  - Khi trả lịch sử/chi tiết đơn hàng cho khách (`OrderInfoService.paginate` & `getDetail`), phân giải động tên sản phẩm theo `saleRegion` của đơn (hoặc header `sale-region`) và bảo toàn tên custom bundle.


---

## 8. Chuẩn Hóa Mobile Shell Layout, Header 2 Hàng & Semantic Design Tokens Đa Thương Hiệu (`cnow-web` — Anti-pattern #68)

- **Header Mobile 2 Hàng Cố Định Độc Lập 1:1 (`MobileShellLayout`)**:
  - *Hàng 1 (`h-[47px]` relative)*: Hamburger Menu 3 vạch trắng bên trái (`w-[47px] h-[47px] absolute left-0 top-0`), Logo thương hiệu căn giữa, Cụm Tài khoản & Giỏ hàng (`absolute right-0 top-0 h-[47px] flex gap-2`) với avatar tròn và giỏ hàng có badge cam (`bg-[#E89700]`). CẤM dồn tất cả vào 1 hàng duy nhất gây co rút chữ khu vực đè lên icon (`Mi... am 👤 🛒`).
  - *Hàng 2*: Ô tìm kiếm nền trắng chiếm 80% (icon kính lúp màu thương hiệu `stroke="var(--brand-primary)"` bên trái) + Nút chọn khu vực bo mờ `bg-white/30` chiếm 20% bên phải.
- **Loại Bỏ Mã Màu Hex Cố Định & Dùng Semantic Design Tokens**:
  - CẤM hardcode các mã màu hex cụ thể (như `bg-[#BC0000]`, `stroke="#F00000"`) trong các component chia sẻ `@cnow/views-mobile`.
  - Bắt buộc dùng Semantic CSS Tokens: `bg-[var(--brand-primary-hover)]` cho nút giỏ hàng nổi khối trên nền header, `stroke="var(--brand-primary)"` cho icon tìm kiếm, để giao diện tự động thích ứng với `[data-legal-entity="NK"]` và `[data-legal-entity="PICO"]`.
- **Tôn Trọng Dữ Liệu Marketing Gốc Của QuickMenu (`home-view`)**:
  - Chỉ render `QuickMenu` khi `quickMenu && quickMenu.length > 0`. Cấm tuyệt đối ép fallback từ `megaMenu` nếu API không trả về để tránh chèn 10 ô danh mục lớn giữa Banner Slider và Flash Sale.
- **Thanh Mua Hàng PDP Bám Sát Đáy `bottom-0` & Ẩn Nút Chat Tròn Nổi Trên Mobile**:
  - Cố định thanh Sticky Action Bar (Thêm vào giỏ, Trả góp 0%, Mua ngay) trên PDP tại `bottom-0` (`fixed right-0 bottom-0 left-0 z-40`), triệt tiêu khoảng hở đáy 48px (`bottom-12`).
  - Ẩn nút Chat tròn nổi trên Nguyễn Kim Mobile (`legalEntity === 'NK'`) để không che khuất màn hình và thanh CTA Mua ngay.
- **Phòng Vệ Coercion Chuỗi Trước Khi Thao Tác (Defensive String Coercion)**:
  - Khi bóc tách trường cấu hình ngân hàng hoặc BFF payload (`bankName`, `bankAccount`, `accountName`), luôn bọc: `typeof val === 'string' ? val.trim() : (val != null ? String(val).trim() : '')` để chống sập SSR/RSC do `Runtime TypeError: ... is not a function`.

---

## 9. Chế Độ Trả Góp Đa Mô Hình (`package` / `legacy` / `not_payoo`), OnePay Cấp 1 Sản Phẩm & Guard `amountForMinCheck` PDP

- **Ba chế độ trả góp song hành theo Pháp nhân (`package` vs `legacy` vs `not_payoo`)**:
  - Khi pháp nhân chưa cấu hình `InstallmentPackage` ACTIVE hoặc cấu hình gói OnePay không gắn kỳ hạn (`terms = []` để khách tự chọn ngân hàng/kỳ hạn trực tiếp trên cổng OnePay), hệ thống vận hành ở chế độ `not_payoo` / `legacy` (`INSTALLMENT_PACKAGE_DEFAULT_MIN_AMOUNT = 3_000_000`, `LEGACY_INSTALLMENT_TERM_CAP = 12`).
  - Ở chế độ `not_payoo` / `legacy`, **CẤM fail-closed theo `installmentTermReport`**. Đối với OnePay không gắn kỳ hạn (`terms = []`), chỉ kích hoạt trả góp khi giỏ hàng có **đúng 1 sản phẩm** (`products.length === 1`; giỏ hàng `> 1` sản phẩm tự động ẩn phương thức trả góp OnePay).
  - Trên Storefront (`ecom-desktop-web`, `ecom-mobile-web`, `nk-desktop-web`, `nk-mobile-web`, `cnow-web`), `canPayOrderByInstallment()` khi `installmentPlan == null` phải kiểm tra fallback `hasActiveOnepayInstallmentMethod` tường minh thay vì khóa cứng nút thanh toán lại trả góp.
- **`resolvePaymentMethods` Fail-Open Theo Từng Phương Thức**:
  - `PaymentManagementRepository.resolvePaymentMethods` chỉ áp dụng allow-list cho đúng phương thức mà chương trình `paymentManagement` có khai báo (`fail-open` cho các phương thức khác), tránh làm rỗng sạch `provider` của Thẻ/QR khi collection rỗng hoặc chương trình chỉ cấu hình riêng một phương thức.
- **Chống Dead-Code Hạn Mức Tối Thiểu Trên PDP (`amountForMinCheck`)**:
  - Trong `installment-amount-calculator.ts`, khi PDP gọi thẩm định chỉ truyền `productId`/`catId` mà chưa truyền `price` trên từng dòng hàng, bắt buộc đối chiếu `minAmount` dựa trên `fallbackTotalAmount` (`amountForMinCheck`) để không làm tê liệt điều kiện hạn mức `>= 3.000.000đ` (Anti-pattern #84).
