---
name: dashboard-analytics-delivery
description: "Sử dụng cho phát triển các tính năng bảng điều khiển và phân tích (KPI, biểu đồ, bộ lọc, xu hướng doanh thu/đơn hàng) trên tầng admin và microservices của Cnow (ecom-admin, ecom-finance, ecom-ecommerce, ecom-worker)."
---

# Phát triển Bảng Điều khiển & Phân tích (Dashboard Analytics Delivery)
_Last updated: 2026-08-27 (v2 — Tiêu chuẩn Dashboard & Analytics Pico)_

## Khi nào cần sử dụng
- Xây dựng các thẻ KPI, biểu đồ xu hướng doanh thu, đơn hàng và các trang thống kê có bộ lọc trong `ecom-admin`.
- Thiết kế các MongoDB Aggregation Pipeline tối ưu trong `ecom-finance`, `ecom-ecommerce`, `ecom-worker`.
- Điều tra các vấn đề suy giảm hiệu năng của dashboard / biểu đồ phân tích.
- Cấu hình phân quyền truy cập dashboard theo từng vai trò.

## Quy trình làm việc (Workflow)
1. Định nghĩa ngữ nghĩa của KPI và câu truy vấn nguồn gốc (source-of-truth query - dùng collection nào, trường nào).
2. Đảm bảo các truy vấn tổng hợp (aggregate query) được phân trang và đánh compound index đầy đủ (đặc biệt là dữ liệu đơn hàng/doanh thu theo ngày).
3. Bắt buộc dùng `.lean()` và cấu trúc dữ liệu ổn định phù hợp cho các chart component (ECharts / Chart.js / Ant Design Charts).
4. Thêm đầy đủ các trạng thái loading (skeleton/spinner), error, và empty trên giao diện UI.
5. Xác thực các con số thống kê với dữ liệu mẫu và các khoảng biên thời gian.

## Quy tắc Hiệu năng & Múi giờ
- **Múi giờ**: Luôn lưu trữ và truy vấn backend theo chuẩn **UTC**, chỉ convert sang múi giờ hiển thị (`GMT+7`) ở frontend.
- **Biên thời gian**: Làm rõ khoảng thời gian bao gồm (inclusive: `gte / lte`) để không bị sót đơn hàng cuối ngày.
- **Tránh N+1 queries**: Gom nhóm trước bằng `$group` / `$facet` hoặc in-memory map lookup thay vì query lặp trong vòng for.
- **Định dạng số/tiền tệ**: Thống nhất hợp đồng format `VND` và số nguyên/thập phân trước khi trả về client.

## Các lệnh nhanh (Quick Commands)
```bash
rg -n "dashboard|statistic|summary|chart|aggregate|kpi|finance" src
pnpm run build
```
