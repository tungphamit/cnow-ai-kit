---
name: qc-regression-checklist
description: "Checklist kiểm thử hồi quy đa thương hiệu (Pico, Nguyễn Kim, Admin Portal, WMS) trước khi phát hành lên production."
upstream_source: "addyosmani/agent-skills + Cnow Release QA"
version: "2.0.0"
role: "qc"
---

# QC Multi-Brand Regression Checklist (Cnow)

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Xác định phạm vi hồi quy theo repo thay đổi
- Chạm **`core`**: Chạy smoke test trên toàn bộ microservices phụ thuộc + kiểm tra tương thích ngược DTO với bản ghi DB lịch sử.
- Chạm **`ecom-ecommerce` / `ecom-marketing`**: Kiểm tra Giỏ hàng → Áp Voucher/Combo → Chọn địa chỉ → Đặt đơn COD & Thanh toán Online → Hủy đơn trên cả Pico & Nguyễn Kim.
- Chạm **`ecom-finance` / `ecom-invoice`**: Kiểm tra tạo giao dịch PGW, callback webhook, hoàn tiền, xuất hóa đơn điện tử & mã CQT (`macqt`).
- Chạm **`ecom-inventory`**: Kiểm tra giữ tồn, trừ tồn, kho cách ly (`HOLD`), điều chuyển kho, quét IMEI trên WMS Web.
- Chạm **`ecom-admin`**: Kiểm tra đăng nhập phân quyền RBAC, bộ lọc thời gian, phân trang + thống kê KPI, xuất Excel.
- Chạm **Storefront (`cnow-web` / `ecom-*-web` / `nk-*-web`)**: Kiểm tra Desktop 1440px & Mobile 390px, không lỗi console/hydration, kiểm tra LCP/CLS cơ bản.

## 2. Quy chuẩn báo lỗi (Bug Report)
Mọi bug gửi lại Dev bắt buộc kèm: Mã Jira, Môi trường (`dev`/`uat`), Brand (`Pico`/`NK`), Bước tái hiện tối giản, Kết quả thực tế vs Mong đợi, Request/Response JSON hoặc ảnh chụp Console/Network.
