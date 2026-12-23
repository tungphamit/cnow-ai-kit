# Bản đồ Kiến trúc Hệ thống Pico (Pico Architecture Map)

_Last updated: 2026-11-14 (v5 — Chuẩn Hóa Hệ Thống 20 Repositories Đa Thương Hiệu Pico & Nguyễn Kim)_

## 1. Bản đồ Repositories & Vai trò

| Repo | Tầng | Framework & Công nghệ Thực Tế | Trách nhiệm chính |
| :--- | :--- | :--- | :--- |
| `core` | Shared Core | NestJS `^9.4.0`, Mongoose `7.1.0`, TS `^5.0.4`, amqplib `^0.10.3` | Schemas, DTOs, Enums, Subscribers, Message Broker, Repositories |
| `ecom-admin` | Admin Portal | Angular `~19.2.18`, Ng-Zorro `^18.2.1`, Tailwind `^3.3.3`, TS `~5.8.3`, pnpm | Cổng quản trị vận hành toàn hệ thống, báo cáo, phân quyền (Node `v24.0.0`) |
| `ecom-auth` | Auth Service | NestJS `^9.4.0`, Mongoose `7.1.0`, JWT, Session, TS `^5.0.4` | Đăng nhập/ký, OTP, phiên làm việc, thiết bị, phân giải token |
| `ecom-iam` | IAM & HR | NestJS `^9.4.0`, Mongoose `7.1.0`, RBAC, TS `^5.0.4` | Tài khoản người dùng, vai trò, quyền hạn, nhóm quyền, nhân sự HR |
| `ecom-catalog` | PIM API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Quản lý Sản phẩm, Danh mục, Thương hiệu, Thuộc tính, Bảng giá |
| `ecom-ecommerce` | OMS API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.11.3`, TS `^5.0.4` | Quản lý Đơn hàng, Giỏ hàng, Checkout, Vận đơn, Hoàn tất đơn cũ |
| `ecom-finance` | Finance API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Giao dịch thanh toán, Phiếu thu/chi, Yêu cầu hoàn tiền, Công nợ |
| `ecom-inventory` | WMS API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Quản lý Kho, Số dư Tồn kho, Lịch sử Nhập/Xuất, IMEI, Phiếu điều chỉnh |
| `ecom-invoice` | E-Invoice API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Hóa đơn điện tử, Tích hợp Odoo/VNPT/MobiFone/Viettel, Mã CQT (`macqt`) |
| `ecom-market` | Marketplace API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Kết nối sàn TMĐT (Shopee, Lazada, TikTok, Tiki), Webhook HMAC |
| `ecom-marketing` | Marketing API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Quản lý Khuyến mãi, Voucher, Coupon, Flash Sale, Combo |
| `ecom-statistic` | Statistic API | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull `^4.10.4`, TS `^5.0.4` | Thống kê Doanh thu, Báo cáo Bán hàng, Hoa hồng Sản phẩm, Đối soát KPI |
| `ecom-worker` | Worker Service | NestJS `^9.4.0`, Mongoose `7.1.0`, RabbitMQ, Bull, TS `^5.0.4` | Xử lý Cron job, Hàng đợi nền, Xuất báo cáo dung lượng lớn |
| `ecom-desktop-web` | Storefront Pico | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.2`, TS `^4.9.5` | Website bán hàng Pico người dùng cuối giao diện Desktop |
| `ecom-mobile-web` | Storefront Pico | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.3`, TS `^4.9.5` | Website bán hàng Pico người dùng cuối giao diện Mobile Web |
| `nk-desktop-web` | Storefront Nguyễn Kim | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.2`, TS `^4.9.5` | Website bán hàng Nguyễn Kim người dùng cuối giao diện Desktop |
| `nk-mobile-web` | Storefront Nguyễn Kim | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.3`, TS `^4.9.5` | Website bán hàng Nguyễn Kim người dùng cuối giao diện Mobile Web |
| `ecom-warehouse-desktop-web` | WMS Web | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.2`, TS `^4.9.5` | Cổng quản lý kho vận, nhập/xuất/kiểm kê/điều chuyển desktop |
| `ecom-warehouse-mobile-web` | WMS Mobile | Next.js `13.5.6` (Pages), React `^18.2.0`, Tailwind `^3.3.3`, TS `^4.9.5` | Ứng dụng kho trên thiết bị cầm tay, quét mã vạch/IMEI |
| `cnow-web` | Modern Web | Next.js `^16.4.1`, React `^19.3.0`, Turbo `^2.6.0`, Vitest `^3.2.0`, pnpm | Nền tảng web hiện đại hóa Monorepo 4 apps (Node `>=22.14.0`) |
| `ecom-env-web` | Frontend Config | Shared Frontend Environment Params | Cấu hình biến môi trường triển khai web |

## 2. Luồng Dữ liệu Chính (Primary Data Flows)

```
[Shopee/Lazada/TikTok/Tiki] ──Webhook (HMAC)──> [ecom-market] ──MQ──> [ecom-ecommerce] (Tạo đơn)
                                                                             │
                                                                             ├──MQ──> [ecom-inventory] (Trừ tồn kho)
                                                                             │
                                                                             ├──API──> [GHTK] (Tạo vận đơn)
                                                                             │
                                                                             ├──MQ──> [ecom-finance] (Ghi nhận thanh toán/công nợ)
                                                                             │
                                                                             └──MQ──> [ecom-invoice] (Xuất HĐĐT & lấy macqt)

[ecom-admin] ──REST API (JWT + RBAC)──> [ecom-* backend] ──Mongoose 7 (.lean())──> [MongoDB]
                                               │
                                               └──MQ──> [ecom-worker] ──S3 Stream──> [Presigned URL]
```
