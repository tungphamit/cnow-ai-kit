# Guardrail — Cart Latency Elimination, Client Request Dedup & Mobile Installment CTA Parity

1. **Compound B-Tree Indexes & Short-Circuit Empty `listByProductIds` (`core`)**:
   - Mọi truy vấn giá khu vực (`ProductPriceItemRepository.listByProductIds`), Flash Sale (`FlashSaleProductRepository.listByProductIds`) và kỳ hạn trả góp (`InstallmentTermReportRepository`) bắt buộc có compound index `{ background: true }` khởi tạo an toàn qua `OnModuleInit.ensureIndexes()` (`try/catch`), đồng thời short-circuit trả về `{}` / `[]` ngay lập tức khi danh sách `productIds` rỗng hoặc không có `branchCode` (cấm đẩy `$in: []` xuống MongoDB gây `COLLSCAN`), và lọc trực tiếp trên mảng `branchCodes: normalizedBranchCode` ở `$match` đầu tiên thay vì `$unwind` tốn CPU.
2. **Khử Truy Vấn Lặp & Cấm Write-on-Read Không Đổi Giá Trị Trong `ShoppingCartService` (`ecom-ecommerce`)**:
   - Phân giải `paymentMethods` và `installmentPlan` trong **1 lượt duy nhất** qua `OrderPaymentMethodService.resolveCartPaymentAndInstallment` (chia sẻ `prefetchedPaymentManagements`), và short-circuit `ShoppingCartController.attachPaymentMethods` khi `Array.isArray(cart.paymentMethods)` đã có sẵn.
   - Trong `_mappingGiftItems`, bắt buộc return sớm `[]` khi `!activeGifts?.length` để tránh bắn 5 truy vấn DB rỗng.
   - Chỉ gọi `cartProductRepository.updateMany` cập nhật `shippingMethod` khi thực sự có dòng sản phẩm mang `shippingMethod` khác giá trị yêu cầu; cấm lặp `N` lệnh `updateOne` nối tiếp trong endpoint đọc `GET /shopping-cart`.
3. **Browser-Only Request Dedup, Cart Write-to-Read Hydration & Lazy Modal Fetch (`nk-*-web`)**:
   - Chỉ kích hoạt dedup in-flight `GET` và snapshot `POST -> GET api/shopping-cart` (TTL `2500ms`, xóa tức thì khi có bất kỳ mutation `POST/PUT/DELETE` vào `api/shopping-cart` hoặc `api/order`) khi `typeof window !== 'undefined'` (cấm tuyệt đối lưu state cấp module trên tiến trình Node SSR).
   - Các popup phụ trên PDP và Giỏ hàng (`ModalBranchExhibition`, `FormDiscount` / `ModalVoucherList`) bắt buộc trì hoãn gọi API (`store-inventory`, `shopping-cart/coupons`) tới khi popup thực sự mở (`isOpen === true` / `showListCoupons === true`).
4. **Đồng Bộ Nút Trả Góp Thanh Đáy PDP & Popup `ModalPaymentStatus` Nhỏ Gọn (`nk-mobile-web`)**:
   - Thanh đáy PDP (`FooterProductDetail`) chỉ hiển thị nút `"Trả góp 0%"` khi `state.status === 'legacy_onepay' && state.canClickInstallment && channel === SaleChannel.B2C` (ẩn khi đã render bảng chọn kỳ hạn `package_supported` trực tiếp trên trang).
   - `ModalPaymentStatus` hiển thị dạng hộp thoại căn giữa nhỏ gọn (`max-w-[360px]`, nền mờ `bg-dark-900/40`, không `pointer-events-none` chặn nút đóng, không nhúng lặp `InstallmentTermPicker`, và không coi `status='0'` của Payoo là giao dịch thành công).

