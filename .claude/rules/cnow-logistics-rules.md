---
trigger: model_decision
description: "Kích hoạt khi làm việc với tích hợp đối tác vận chuyển GHTK, vận đơn (DeliveryOrder), đồng bộ COD hoặc các ứng dụng Kho vận WMS (ecom-inventory, ecom-warehouse-desktop-web, ecom-warehouse-mobile-web)."
---

# Quy tắc Tích hợp GHTK, WMS & Logistics Pico (Pico Logistics & WMS Rules)

_Last updated: 2026-10-20 (v3 — Bổ Sung Quy Chuẩn Chống Tạo Trùng Phiếu Xuất Kho Đa Pod & Cô Lập Timestamp GIR theo Anti-pattern #63)_

## 13. Quy tắc Tích hợp GHTK & Logistics

- **Ưu tiên Địa chỉ tham chiếu (`fullAddressPlatform`)**: Khi tạo mới hoặc cập nhật thông tin vận đơn gửi sang GHTK, phải ưu tiên sử dụng `fullAddressPlatform` được đồng bộ từ sàn TMĐT thay vì sử dụng địa chỉ thô `address` nhằm đảm bảo tính đồng bộ địa chỉ giao hàng.
- **Đồng bộ COD thông minh**: Khi đồng bộ số tiền COD (`paidAmount`) sang đối tác vận chuyển GHTK, bắt buộc phải tải thông tin đơn hàng hiện tại từ `orderRepository`, tính số tiền COD thực tế mới (`totalAmount - paidAmount`) và so sánh với snapshot `codAmount` được lưu trong vận đơn. Chỉ thực hiện cập nhật GHTK API nếu số tiền COD thực sự thay đổi.
- **Kiểm tra Địa chỉ bị ẩn (`***`)**: Khi nhận dữ liệu cập nhật đơn hàng từ các sàn TMĐT (Shopee, Lazada, TikTokShop, Tiki) trong `ecom-market`, chỉ thực hiện đồng bộ và cập nhật địa chỉ nếu địa chỉ mới không bị ẩn (`***`). Tránh việc ghi đè thông tin ẩn lên địa chỉ cũ hợp lệ của đơn hàng.
- **Ghi nhận lịch sử thay đổi (Audit Log)**: Mỗi khi cập nhật thành công thông tin vận đơn (địa chỉ, số tiền COD, trạng thái), phải lưu trữ snapshot vào bảng `DeliveryOrderVersion` để hỗ trợ mục đích giám sát và đối soát.

## 14. Quy tắc cho Ứng dụng Kho vận (WMS Frontends & Services)

- **`ecom-warehouse-desktop-web` & `ecom-warehouse-mobile-web`**:
  - Xây dựng trên Next.js 13 (Pages Router), React 18, Tailwind CSS.
  - Các thao tác quét mã vạch (Barcode/QR code) và quét IMEI phải có debounce, xử lý ngoại lệ khi mất kết nối mạng và hỗ trợ phản hồi âm thanh/haptic trên mobile.
  - Phân tách rõ ràng giữa Nhập kho (Goods Receipt), Xuất kho (Goods Issue), Kiểm kê (Stocktake) và Điều chuyển (Transfer).
  - Tồn kho hiển thị trên UI phải đồng bộ với `ecom-inventory` thông qua API phân trang nhẹ (`.lean()`).

## 15. Quy chuẩn Chống Tạo Trùng Phiếu Xuất Kho (`GoodsIssueReceipt`) Trên Đa Pod & Cô Lập Timestamp (Anti-pattern #63 — IO-4883)

- **Khóa Phân Tán Redis Bắt Buộc Khi Tạo Phiếu Xuất Kho (`BaseGoodsIssueReceiptService`)**:
  - Cả `createGIFromConfirmOrder` và `createVirtualReceiptFromOrder` bắt buộc dùng chung khóa `lock:inventory:create-gir:${order.code}` (`setIfNotExists`, TTL `30000ms`), kiểm tra `count({ orderCode: order.code, status: { $ne: Canceled }, type: ExportForSale }) > 0` bên trong vùng khóa (khi `needValidate = true`) và giải phóng khóa trong `finally`.
  - Mọi RabbitMQ Consumer gọi `createGIFromConfirmOrder` (`ConfirmedOrderService`, `SaleOrderCreatedService`) bắt buộc có `await`, bọc `try/catch` và đặt `{ prefetch: 10 }` trên controller.
- **Tách Biệt Thời Gian Cronjob Quét Bù (`AutoCreateGoodsIssueReceipt`)**:
  - Độ trễ quét bù `AUTO_CREATE_GIR_DELAY_MINUTES` trong `ecom-worker` tối thiểu là `3` phút để tách biệt hoàn toàn với thời gian xử lý của Consumer thời gian thực.
- **Cô Lập Timestamp Khi Nhân Bản / Tách Phiếu Xuất**:
  - Mọi thao tác nhân bản/tách phiếu (`createServiceGRfromGIReceipt`, `split`, `changeExpectedShippedDateAndRefund`, `reNewReceiptFromCancelReceipt`) bắt buộc đưa `'createdAt', 'updatedAt'` vào danh sách `omit(receipt, [...])`.
