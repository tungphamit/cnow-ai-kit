---
name: dashboard-analytics-delivery
description: "Kỹ thuật xây dựng Dashboard, KPI, Biểu đồ và Báo cáo Phân tích hiệu năng cao: tách Global Statistic khỏi Paginate, lọc thời gian nhất quán kiểu dữ liệu và xuất dữ liệu lớn an toàn (Project-Agnostic)."
---

# Dashboard & Analytics Delivery (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Analytics & Reporting Patterns)_

## 1. Tách Biệt API Thống Kê Toàn Cục & API Phân Trang
- **Không** tính KPI tổng hợp toàn cục bên trong endpoint danh sách phân trang (`GET /api/<resource>?page=1&limit=20`).
- Tách thành 2 endpoint độc lập:
  1. `GET /api/<resource>`: bảng dữ liệu phân trang (dùng projection/lean, index theo bộ lọc).
  2. `GET /api/<resource>/statistic`: tổng hợp KPI toàn tập dữ liệu (bỏ `page`/`limit`, tái sử dụng đúng điều kiện lọc chung, áp cache TTL ngắn khi phù hợp).

## 2. An Toàn Bộ Lọc Thời Gian, Kiểu Dữ Liệu & Xuất Báo Cáo Lớn
- Kiểm tra kiểu trường thời gian thực tế trong DB (Unix timestamp số vs `Date`/`TIMESTAMPTZ`) và múi giờ nghiệp vụ nhất quán trước khi xây dựng `$match`/`WHERE` (tránh lệch ngày biên 00:00).
- Luôn đặt giới hạn khoảng thời gian mặc định hoặc tối đa cho báo cáo nặng; sử dụng bảng tổng hợp định kỳ (pre-aggregation / materialized view) thay vì quét bảng giao dịch thô hàng triệu dòng theo thời gian thực.
- Mọi thao tác xuất file Excel/CSV lớn đẩy sang job nền streaming lên Object Storage để tránh timeout và OOM.
