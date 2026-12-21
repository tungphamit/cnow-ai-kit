# Các Kịch bản Xử lý Tiêu chuẩn Cnow (Cnow Standard Workflows)

_Last updated: 2026-11-14 (v3 — Quy trình Toàn diện 20 Repositories Cnow)_

## Kịch bản A: Thêm trường mới vào Đơn hàng Sàn TMĐT
1. **`core`**: Thêm field vào `MarketOrder` schema, model interface và DTOs liên quan trong `core/src/message-broker/dto/`.
2. **`ecom-market`**: Cập nhật Shopee/Lazada/TikTok parser service để trích xuất trường mới và gán vào message payload.
3. **`ecom-ecommerce`**: Cập nhật consumer và Order service để lưu trữ trường mới vào DB đơn hàng.
4. **`ecom-admin`**: Cập nhật giao diện chi tiết đơn hàng (`ecom-admin`) để hiển thị trường mới (kèm i18n key trong `vi.json` và `en.json`).
5. **Validation**: Chạy `npm run build` / `pnpm run build` trên tất cả các repo bị ảnh hưởng.

## Kịch bản B: Tác vụ Xuất Báo cáo Nền (Async Report Export)
1. **`core`**: Định nghĩa DTO payload cho export job trong `core/src/message-broker/dto/queue/report/`.
2. **`ecom-*` Producer**: Endpoint API tiếp nhận request, tạo bản ghi lịch sử `PROCESSING`, publish job vào RabbitMQ qua `MessageBrokerService`.
3. **`ecom-worker` Consumer**:
   - Khóa Redis `setIfNotExists` kèm TTL.
   - Truy vấn dữ liệu theo batch với `.lean()`, tạo file Excel bằng S3 Multipart Streaming.
   - Lưu trữ S3 và cập nhật trạng thái `SUCCESS` kèm `fileKey`.
   - Giải phóng lock trong khối `finally`.
   - Nếu lỗi: cập nhật trạng thái `FAILED` và gửi thông báo.
4. **`ecom-admin`**: Client Angular gọi API tạo job, hiển thị polling `history/:id`, khi `SUCCESS` hiển thị nút tải với presigned URL (thời hạn 5-15 phút).

## Kịch bản C: Tích hợp Đồng bộ Vận đơn GHTK
1. Lấy thông tin đơn hàng hiện tại từ `ecom-ecommerce`.
2. Ưu tiên sử dụng `fullAddressPlatform` thay cho địa chỉ thô.
3. Kiểm tra địa chỉ có bị ẩn (`***`) không trước khi cập nhật.
4. Tính `totalAmount - paidAmount` và đối chiếu với snapshot `codAmount`, chỉ gọi API GHTK nếu số tiền thực sự thay đổi.
5. Lưu snapshot vào `DeliveryOrderVersion`.

## Kịch bản D: Phát hành & Đối soát Hóa đơn Điện tử (`ecom-invoice`)
1. **`ecom-ecommerce`**: Khi đơn hàng hoàn tất hoặc thanh toán thành công, phát sự kiện MQ tạo hóa đơn điện tử.
2. **`ecom-invoice` Consumer**:
   - Nhận payload đơn hàng, kiểm tra tính toàn vẹn (thông tin người mua, MST, danh sách hàng hóa, thuế suất VAT).
   - Kiểm tra `idempotencyKey` để chống phát hành hóa đơn trùng lặp.
   - Gửi payload sang hệ thống HĐĐT (Odoo / VNPT / MobiFone / Viettel).
   - Tiếp nhận kết quả trả về từ Tổng cục Thuế: lưu trữ `is_success = 1` và mã cơ quan thuế (`macqt`).
3. **Hóa đơn Điều chỉnh/Thay thế**:
   - Lưu trữ `originInvoiceId`, phân loại lý do điều chỉnh (sai tên, tiền hàng, thuế suất).
   - Phát sinh biên bản điều chỉnh/thay thế đính kèm ký điện tử.
4. **`ecom-admin`**: Cung cấp nút xem trước PDF, tải file XML gốc và xem lịch sử trạng thái CQT.

## Kịch bản E: Xử lý Giao dịch Thanh toán & Công nợ Khách hàng (`ecom-finance`)
1. **Khách hàng thanh toán / Nạp tiền**:
   - Tạo bản ghi `PaymentTransaction` trạng thái `PENDING`.
   - Xác thực chữ ký webhook từ cổng thanh toán (VNPAY, ZaloPay, VietQR, Chuyển khoản ngân hàng).
   - Cập nhật số dư công nợ khách hàng qua Atomic operation (`$inc: { balance: ... }`).
   - Ghi nhận `CustomerFinanceLog` phục vụ mục đích kiểm toán và đối soát.
2. **Yêu cầu chi trả (Payment Request) & Hoàn tiền (Refund)**:
   - Áp dụng quy trình phê duyệt đa cấp trên `ecom-admin`.
   - Khi hoàn tiền: kiểm tra số dư khả dụng, tạo transaction hoàn, cập nhật trạng thái đơn hàng trong `ecom-ecommerce`.

## Kịch bản F: Đồng bộ Tồn kho & IMEI giữa WMS và Sàn TMĐT (`ecom-inventory`, `ecom-market`)
1. **`ecom-inventory`**: Nhập kho (Goods Receipt), Xuất kho (Goods Issue) hoặc Điều chỉnh tồn (Adjustment).
2. Khi số dư tồn kho thay đổi: publish sự kiện `StockChangedEvent` qua RabbitMQ topic.
3. **`ecom-worker` / `ecom-market`**:
   - Nhận sự kiện thay đổi tồn kho, áp dụng debounce Redis 3s để gom nhóm batch (tránh spam API sàn).
   - Đẩy tồn kho mới lên Shopee, Lazada, TikTok Shop theo từng nhóm 50 items.
   - Ghi log kết quả đồng bộ vào `marketLog`.
4. **Job Đối soát Hàng ngày**: Worker chạy lúc 02:00 sáng đối soát toàn diện 100% SKU để bù đắp bất kỳ gói tin nào bị nghẽn mạng.

## Kịch bản G: Quản trị Phân quyền RBAC & Hồ sơ Nhân sự (`ecom-auth`, `ecom-iam`)
1. **`ecom-auth`**: Cung cấp cơ chế phân giải token JWT, kiểm tra thiết bị và hạn chế brute-force bằng rate limiting.
2. **`ecom-iam`**:
   - Quản lý cây phòng ban, chức danh (`JobTitle`), hồ sơ nhân viên (`EmployeeProfile`).
   - Gán vai trò (`Role`) và bộ quyền (`PermissionApp`) cho tài khoản.
   - Khi cập nhật quyền của Role/Account: tự động phát tín hiệu flush cache phân quyền trên Redis.
3. **`ecom-admin`**: Áp dụng `PermissionService` để ẩn/hiện menu điều hướng và bảo vệ UI actions.
