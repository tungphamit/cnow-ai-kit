---
name: crm-domain-implementation
description: "Sử dụng cho phát triển domain CRM & Quản lý Khách hàng: vòng đời khách hàng, phân khúc khách hàng (segmentation), công nợ, lịch sử tương tác và luồng tài chính khách hàng trong ecom-iam, ecom-finance, ecom-admin."
---

# Triển khai Domain CRM & Khách hàng (CRM Domain Implementation)
_Last updated: 2026-08-27 (v2 — Tiêu chuẩn CRM & Customer Pico)_

## Khi nào cần sử dụng
- Thêm các logic liên quan đến hồ sơ khách hàng (`CustomerDetail`), phân khúc khách hàng, số dư công nợ (`CustomerFinance`), lịch sử biến động (`CustomerFinanceLog`).
- Xây dựng dashboard cấp độ khách hàng, lịch sử mua hàng và các bộ lọc vận hành trong `ecom-admin`.
- Tích hợp luồng đồng bộ khách hàng giữa các kênh (Web, App, Sàn TMĐT, POS).

## Quy trình làm việc (Workflow)
1. **Trạng thái & Vòng đời**: Định nghĩa các trạng thái vòng đời khách hàng và quy tắc chuyển đổi trạng thái rõ ràng.
2. **Chiến lược Chống trùng lặp (Dedup Strategy)**: Xác thực danh tính khách hàng dựa trên Số điện thoại / Email / Mã số thuế, tránh phân mảnh hồ sơ.
3. **Biến động Tài chính & Công nợ**:
   - Mọi thay đổi về hạn mức, số dư công nợ phải ghi bản ghi vào `CustomerFinanceLog`.
   - Sử dụng Atomic update (`$inc`) trên document chính `CustomerFinance` để tránh race condition.
4. **Phân quyền & Bảo vệ Dữ liệu**: Che giấu thông tin nhạy cảm (số CMND/CCCD, thông tin ngân hàng) khi hiển thị trên các màn hình danh sách chung.

## Các hạng mục Không được bỏ qua (Do Not Skip)
- Tránh gộp hồ sơ khách hàng mà không có sự kiểm tra trùng khớp đầy đủ.
- Tránh ghi đè trực tiếp số dư tài chính mà không qua log giao dịch.
- Lưu trữ snapshot lịch sử thay đổi để phục vụ kiểm toán đối soát.

## Các lệnh nhanh (Quick Commands)
```bash
rg -n "customer|finance-log|debt|balance|customerDetail" src
pnpm run build
```
