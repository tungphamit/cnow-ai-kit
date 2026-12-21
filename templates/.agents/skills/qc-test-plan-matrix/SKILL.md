---
name: qc-test-plan-matrix
description: "Xây dựng Test Plan và Ma trận Test Case Happy/Unhappy Path theo rủi ro cho tính năng Cnow (IO-XXXX-qa-report.md)."
upstream_source: "obra/superpowers + Risk-Based QA & AI Evals"
version: "2.0.0"
role: "qc"
---

# QC Test Plan & Risk-Based Test Matrix (Cnow)

_Last updated: 2026-12-21 (v2.0.0 — Distilled & Adapted from Risk-Based QA)_

## 1. Quy trình lập Test Plan từ PRD & Technical Plan
1. Đọc `IO-XXXX-prd.md` (BA) và `IO-XXXX-plan.md` (TechLead) để ánh xạ 1-1 mọi `AC-xx` sang Test Case `TC-xx`.
2. Phân tầng độ ưu tiên rủi ro:
   - **P0 (Blocker)**: Thanh toán, trừ/cộng tồn kho, xuất hóa đơn CQT, phân quyền RBAC, đặt hàng Checkout.
   - **P1 (Critical)**: Luồng chính nghiệp vụ, đồng bộ đơn sàn TMĐT, lọc/tìm kiếm, báo cáo thống kê.
   - **P2 (Normal)**: UI polish, responsive phụ, xuất Excel nhỏ.
3. Xuất báo cáo theo template `.agents/artifacts/io-qa-report-template.md`.

## 2. Ma trận Unhappy Path bắt buộc kiểm thử trên Cnow
- **Concurrency / Double Submit**: Bấm thanh toán/tạo đơn/duyệt phiếu 2 lần liên tiếp trong 1 giây (kiểm tra Redis lock & idempotency).
- **RBAC Security**: Dùng tài khoản không có quyền gọi thẳng API endpoint Admin (phải trả `403 Forbidden`, không chỉ ẩn nút trên UI).
- **Dữ liệu biên**: Chuỗi rỗng, ký tự đặc biệt Regex (`.*`, `(`, `[`), số âm, số lượng vượt tồn khả bán, ngày bắt đầu > ngày kết thúc.
- **Đa thương hiệu**: Kiểm thử chéo trên cả **Pico** và **Nguyễn Kim** nếu thay đổi chạm `core` / `ecom-*` / `cnow-web`.
