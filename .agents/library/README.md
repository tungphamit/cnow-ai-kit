# Thư Viện Kinh Nghiệm Đệ Quy Cnow (Cnow Harness² Experience Library `R`)

_Last updated: 2026-10-23 (v1 — Khởi tạo 6 miền nghiệp vụ theo kiến trúc `harness2/core/library.py`)_

Thư mục này lưu trữ **Persistent Experience Library (`R`)** ở cấp độ **Harnessing-Level Recursion** theo kiến trúc [Google Research Harness² (`arXiv:2610.14224`)](https://github.com/google-research/harness2).

## 1. Cấu Trúc Lưu Trữ Trên Đĩa
Mỗi miền nghiệp vụ (`<domain>`) được quản lý độc lập theo đúng chuẩn `Library` của `harness2/core/library.py`:
- `<domain>/INDEX.md`: Danh mục tra cứu nhanh các tác vụ mẫu đã được chọn trong miền nghiệp vụ đó kèm `cue` nhận diện.
- `<domain>/harnesses/<task-id>/EXPERIENCE.md`: Hồ sơ phản tư thực nghiệm chứa 3 trường bắt buộc:
  - **`cue`**: Dấu hiệu/tình huống kích hoạt bài học.
  - **`lesson`**: Quy tắc/cơ chế kỹ thuật cần áp dụng.
  - **`evidence`**: Bằng chứng đối sánh hành vi (behavioral contrast) giữa trajectory gốc (`base`) và bản tinh chỉnh (`INV`/`DOM`/`COMPOSE`).
- `<domain>/harnesses/<task-id>/harness/`: Cây thành phần `c1..c8` đầy đủ đã được chọn của tác vụ đó.

## 2. Danh Sách 6 Miền Nghiệp Vụ Cốt Lõi (6 Core Domains)
1. [`finance-payment`](file:///Users/tungpham/cnow-ai-kit/.agents/library/finance-payment/INDEX.md) — Cổng thanh toán ngân hàng Techcombank Ecom PGW v1.2.5, đối soát API v2, hoàn tiền `REFUND` & cô lập `AMOUNT_MISMATCH`.
2. [`marketplace`](file:///Users/tungpham/cnow-ai-kit/.agents/library/marketplace/INDEX.md) — Kết nối sàn TMĐT Shopee/Lazada/TikTok/Tiki, chặn sớm đơn hủy & ánh xạ 2 tầng `erpSku`.
3. [`inventory-wms`](file:///Users/tungpham/cnow-ai-kit/.agents/library/inventory-wms/INDEX.md) — Quản lý kho WMS, loại trừ kho cách ly `isHold` & trừ tồn ảo bộ nhớ (`in-memory deduction`).
4. [`cart-checkout`](file:///Users/tungpham/cnow-ai-kit/.agents/library/cart-checkout/INDEX.md) — Giỏ hàng, Combo & phòng vệ 3 tầng `activeCoupons` / `committedManualVouchers`.
5. [`admin-portal`](file:///Users/tungpham/cnow-ai-kit/.agents/library/admin-portal/INDEX.md) — Cổng quản trị Angular 19 `ecom-admin`, Drawer 720px, i18n & bảo toàn mã gốc Master Data.
6. [`git-governance`](file:///Users/tungpham/cnow-ai-kit/.agents/library/git-governance/INDEX.md) — Quy trình Safe Squash Protocol v4 cho đội ngũ >20 devs & quản trị Canonical SSOT.
