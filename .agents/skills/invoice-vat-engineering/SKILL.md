---
name: invoice-vat-engineering
description: "Sử dụng cho phát triển hệ thống Hóa đơn Điện tử (E-Invoice) trong ecom-invoice, ecom-ecommerce, ecom-admin và ecom-worker, bao gồm tích hợp Odoo/VNPT/MobiFone/Viettel, định dạng XML/PDF chuẩn Tổng cục Thuế, mã cơ quan thuế (macqt), và xử lý hóa đơn điều chỉnh/thay thế/hủy."
---

# Kỹ thuật Hóa đơn Điện tử (Invoice & VAT Engineering)
_Last updated: 2026-08-27 (v2 — Tiêu chuẩn Hóa đơn Điện tử Pico)_

## Khi nào cần sử dụng
- Tích hợp và phát hành Hóa đơn Điện tử (HĐĐT) tự động hoặc thủ công từ đơn hàng.
- Xử lý các nghiệp vụ: Tạo hóa đơn mới, Ký số điện tử, Gửi Tổng cục Thuế (TCT), Nhận mã CQT (`macqt`).
- Xử lý hóa đơn điều chỉnh (tăng/giảm giá, tiền hàng, thuế suất), hóa đơn thay thế hoặc hủy hóa đơn.
- Đồng bộ dữ liệu hóa đơn với hệ thống ERP / Odoo / VNPT / Viettel / MobiFone Invoice.

## Tiêu chuẩn Kỹ thuật Bắt buộc
1. **Điều kiện Phát hành Thành công**:
   - Một hóa đơn điện tử chỉ được coi là phát hành thành công khi `is_success = 1` và có mã xác thực cơ quan thuế (`macqt` không rỗng).
2. **Tính Độc lập & Chống trùng lặp (Idempotency)**:
   - Mọi request tạo hóa đơn bắt buộc phải có `idempotencyKey` (thường gắn liền với `orderId` hoặc `orderCode`).
   - Tuyệt đối không phát hành nhiều hóa đơn hợp lệ cho cùng một đơn hàng trừ trường hợp hóa đơn điều chỉnh có chủ đích.
3. **Lưu trữ & Truy vết Hóa đơn Gốc**:
   - Khi phát hành hóa đơn điều chỉnh hoặc thay thế, BẮT BUỘC lưu `originInvoiceId`, `adjustType` (INCREASE / DECREASE / INFORMATION), và `reason`.
   - Lưu trữ đầy đủ file XML ký số gốc và file PDF thể hiện của hóa đơn.

## Quy trình làm việc (Workflow)
1. **Kiểm tra Dữ liệu Đầu vào**: Xác thực mã số thuế (MST), tên công ty, địa chỉ, email nhận hóa đơn, danh sách chi tiết mặt hàng, đơn giá trước thuế, thuế suất VAT (0%, 5%, 8%, 10%, không chịu thuế) và tổng tiền thanh toán.
2. **Ký số & Phát hành**: Gửi payload sang dịch vụ HĐĐT đối tác (Odoo / Nhà cung cấp dịch vụ HĐĐT).
3. **Cập nhật Trạng thái**: Lưu mã tra cứu, mã CQT, link tra cứu hóa đơn trực tuyến vào database.
4. **Thông báo**: Gửi email đính kèm hóa đơn PDF/XML cho khách hàng.

## Các lệnh nhanh (Quick Commands)
```bash
rg -n "invoice|macqt|is_success|vat|odoo|adjustInvoice" src
pnpm run build   # hoặc npm run build trong ecom-invoice
```
