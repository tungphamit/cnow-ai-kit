---
name: wms-logistics-engineering
description: "Sử dụng cho phát triển hệ thống Kho vận WMS (ecom-inventory, ecom-warehouse-desktop-web, ecom-warehouse-mobile-web) và tích hợp đối tác vận chuyển GHTK."
---

# Kỹ nghệ Kho vận WMS & Logistics (Pico WMS & Logistics Engineering)

_Last updated: 2026-10-20 (v2 — Bổ Sung Quy Chuẩn Chống Tạo Trùng Phiếu Xuất Kho Đa Pod & Cô Lập Timestamp GIR theo Anti-pattern #63)_

## Khi nào cần sử dụng
- Phát triển nghiệp vụ Kho trong `ecom-inventory` (Nhập kho, Xuất kho, Kiểm kê, Điều chuyển, Tồn kho tức thời).
- Phát triển giao diện quản lý kho trên `ecom-warehouse-desktop-web` và `ecom-warehouse-mobile-web`.
- Tích hợp vận đơn và đồng bộ trạng thái giao hàng GHTK.
- Xử lý đối soát IMEI và serial sản phẩm.

## Quy trình Tích hợp GHTK
1. **Lấy thông tin địa chỉ**: Ưu tiên `fullAddressPlatform` (được đồng bộ từ sàn TMĐT) thay vì địa chỉ thô.
2. **Kiểm tra địa chỉ ẩn**: Không cập nhật địa chỉ nếu chứa chuỗi `***`.
3. **Đồng bộ COD thông minh**:
   - Tính toán `totalAmount - paidAmount`.
   - So sánh với snapshot `codAmount` hiện tại của vận đơn.
   - Chỉ gọi API cập nhật của GHTK nếu số tiền COD thực sự thay đổi.
4. **Lưu vết Audit**: Lưu snapshot vào `DeliveryOrderVersion`.

## Quy chuẩn Xử lý Quét Barcode & IMEI trên WMS Mobile
- Bổ sung debounce (300ms) khi quét mã liên tục.
- Validate định dạng Barcode/IMEI trước khi gửi API.
- Hỗ trợ phản hồi âm thanh (Beep) và rung khi quét thành công / thất bại.
- Xử lý cache offline tạm thời nếu mất kết nối mạng đột ngột.

## Quy chuẩn Tạo & Tái Tạo Phiếu Xuất Kho (`GoodsIssueReceipt`) Trên Đa Pod (Anti-pattern #63)
1. **Mutual Exclusion Lock**: Mọi điểm tạo phiếu xuất (`createGIFromConfirmOrder`, `createVirtualReceiptFromOrder`) bắt buộc dùng chung khóa Redis `lock:inventory:create-gir:${order.code}` (`setIfNotExists`, TTL `30000ms`), kiểm tra `count({ orderCode: order.code, status: { $ne: Canceled }, type: ExportForSale }) > 0` bên trong khóa (khi `needValidate = true`) và giải phóng trong `finally`.
2. **Consumer Reliability**: Consumer `ConfirmedOrderService` và `SaleOrderCreatedService` bắt buộc `await createGIFromConfirmOrder(order)` bên trong `try/catch` và đặt `{ prefetch: 10 }` trên controller.
3. **Cronjob Quét Bù (`AutoCreateGoodsIssueReceipt`)**: Giữ độ trễ `AUTO_CREATE_GIR_DELAY_MINUTES >= 3` phút trong `ecom-worker` để tránh chồng lấn với Consumer.
4. **Cô Lập Timestamp**: Luôn đưa `'createdAt', 'updatedAt'` vào `omit(receipt, [...])` khi tách phiếu, đổi ngày giao hoặc tạo phiếu con `SOGIR`.
