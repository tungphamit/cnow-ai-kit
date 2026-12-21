---
name: cnow-multi-repo
description: "Sử dụng cho việc phát triển và review trong stack đa repo của Cnow (Pico & Nguyễn Kim: core, ecom-*, nk-*, ecom-admin, Next.js frontends). Bao gồm các hợp đồng chéo repo (cross-repo contracts), background job/queue, an toàn phân quyền, bảo mật báo cáo, tính tương thích kiến trúc và kiểm soát sức khỏe code."
---

# Kỹ năng Làm việc Đa Repo Cnow (Pico & Nguyễn Kim Multi-Repo Skill)
_Last updated: 2026-11-14 (v7 — Bãi Bỏ Trần God Object Sang Minimal File Footprint, Bản Đồ 20 Repos & Quy Tắc Rebuild Đồng Bộ `@internal/core`)_

## Khi nào cần sử dụng
- Bất kỳ yêu cầu nào chạm đến nhiều hơn một repo trong hệ thống 20 repos của Cnow (Pico & Nguyễn Kim).
- Bất kỳ thay đổi nào liên quan đến hợp đồng `core`, shared DTO, hoặc payload của RabbitMQ.
- Các tính năng báo cáo/export, tác vụ nền (async job), hóa đơn điện tử, thanh toán hoặc kiểm tra phân quyền.
- Xử lý webhook sàn TMĐT trong `ecom-market`, đồng bộ kho trong `ecom-inventory`, hoặc xử lý nền trong `ecom-worker`.

## Quy trình làm việc bắt buộc (Required Workflow)
1. **Xác định các repo bị ảnh hưởng & Tra cứu Harness² Library** — Liệt kê tất cả các repo bị tác động trong 20 repos và đọc `.agents/library/<domain>/INDEX.md` tương ứng (`finance-payment`, `marketplace`, `inventory-wms`, `cart-checkout`, `admin-portal`, `git-governance`).
2. **Truy vết đường đi của request** đầu cuối trước khi chỉnh sửa:
   `UI (Admin / Web) → API endpoint → queue → consumer → persistence/notification`.
3. **Triển khai theo thứ tự nghiêm ngặt**:
   - Hợp đồng dùng chung (contract DTO/Schema/Enum/Helper) trong `core`. Lưu ý Docker image các microservice đóng gói tĩnh `node_modules/@internal/core` vào `./dist`, nên sửa `core` phải **rebuild & redeploy đồng bộ** đủ các consumer services liên quan (như `ecom-catalog`, `ecom-ecommerce`, `ecom-finance`, `ecom-worker` — Anti-pattern #84).
   - Producer service (API endpoint + publish message lên queue).
   - Consumer service (xử lý queue + Redis lock + persistence).
   - Tích hợp UI/client (`ecom-admin` Angular 19 hoặc Next.js 13/16 web: `ecom-*-web`, `nk-*-web`, `cnow-web`).
4. **Xác thực theo từng repo & Kiểm toán Governance**: chạy build và test tương ứng trên từng repo; chạy `bash .agents/scripts/check-governance.sh` nếu có cập nhật quy tắc/kỹ năng.
5. **Tóm tắt rủi ro, phản tư bài học mới vào `.agents/library/<domain>/` (nếu có) và bàn giao**.

## Ma trận Đối xứng 5 Storefront & Kiểm toán Độ Đầy Đủ `dev` / `uat` 2 Tầng (Anti-pattern #79)
- **Quy tắc 5-Storefront Symmetry**: Mọi thay đổi nghiệp vụ dùng chung ở tầng Storefront (PDP, Giỏ hàng, Voucher, Checkout, Cổng thanh toán, Chi tiết đơn hàng) **BẮT BUỘC** rà soát đồng bộ trên đủ **5 repo Storefront** thuộc 2 thế hệ công nghệ:
  1. `nk-desktop-web` & `nk-mobile-web` (Nguyễn Kim — Next.js 13 Pages Router).
  2. `ecom-desktop-web` & `ecom-mobile-web` (Pico — Next.js 13 Pages Router).
  3. `cnow-web` (Unified Monorepo — Next.js 16 App Router phục vụ cả 4 apps `nk-web`, `nk-mobile`, `pico-web`, `pico-mobile`).
- **Đồng bộ Điểm Gọi Hai Chiều (Bi-directional Call-Site Parity)**: Khi port một bản vá từ thương hiệu A sang thương hiệu B mà phát hiện thêm điểm gọi phụ cần bảo vệ (ví dụ ngoài `UnifiedOrderConfirmView` và `OrderInstallmentSection` còn có `FormRadioGroup`), bắt buộc đối chiếu ngược lại thương hiệu A để không tạo lệch hành vi mới.
- **Kiểm toán độ đầy đủ trên `dev` / `uat` bắt buộc qua 2 tầng**:
  1. *Tầng 1 — Git Ancestry*: Kiểm tra `git merge-base --is-ancestor origin/<feature-branch> origin/<env>` trên toàn bộ tập repo tham gia (`core`, `ecom-*`, `ecom-admin`, và đủ 5 repo Storefront).
  2. *Tầng 2 — Semantic Capability Matrix*: Dùng `git grep` trực tiếp trên `origin/<env>` để xác nhận mã lỗi hợp đồng / helper nghiệp vụ mới thực sự hiện diện tại mọi điểm gọi UI trên cả 5 Storefront (tránh báo "đủ" giả tạo khi một repo chưa từng tạo commit cho nhánh tính năng đó).

## Kiểm Toán Mở Rộng Cấu Hình Động & Bảo Toàn Baseline `pico`/`nk`/`main` Khi Gộp Nhánh (Anti-pattern #82)
- **Quét Toàn Cục `Object.keys` / `Object.entries` Khi Thêm Metadata Vào Config Dictionary**: Khi bổ sung khóa điều phối mới (`rules`, `channels`, `version`) vào một JSON setting phẳng từng được duyệt như map đồng nhất (như `paymentConfiguration`), **BẮT BUỘC** `rg` toàn bộ 20 repos theo key setting để lọc bỏ khóa metadata (`!['channels', 'rules'].includes(k)`) tại mọi consumer (`ecom-iam`, `ecom-catalog`, `ecom-ecommerce`, Storefronts), và kiểm tra lại không đánh rơi filter khi rebase/unify nhánh.
- **Rà Soát Từng Hunk `git diff origin/<prod>...HEAD` Trước Khi Squash / Amend**: Trước khi chốt nhánh hoặc giải quyết conflict đa repo, bắt buộc rà toàn bộ hunk xóa/sửa so với `origin/pico` (`origin/nk`, `origin/main`) để đảm bảo không làm rơi `@Cron` job (`ecom-worker`), điều kiện báo lỗi `httpCode >= 500` lên Sentry (`core`), mã phiếu thu ERP, hoặc trộn lẫn pháp nhân nhân viên đang thao tác vào đơn hàng khách (`paymentUrlVisa` theo `order.legalEntityCode` vs QR nhân viên thu hộ theo `staffBranch.legalEntityCode`); đồng thời kiểm tra `git status` sau `turbo build` đối với các đoạn auto-generated (như `<!-- BEGIN:turborepo-agent-rules -->` trong `cnow-web/AGENTS.md`).

## Các hạng mục Không được bỏ qua (Do Not Skip)
- Cơ chế khóa nguyên tử cho các job chạy lâu (`setIfNotExists` kèm TTL trên Redis).
- Xử lý lỗi đưa job vào hàng đợi (đánh dấu `FAILED`, giải phóng lock trong `finally`).
- Kiểm tra quyền sở hữu (owner) hoặc quyền admin trước khi trả về URL tải file.
- Không trả về URL S3 công khai tĩnh cho các file báo cáo — bắt buộc dùng presigned URL ngắn hạn (5-15p).
- Xác thực HMAC trên tất cả các endpoint nhận webhook sàn TMĐT trong `ecom-market`.
- Định nghĩa các enum/hằng số dùng chung trong `core`, không định nghĩa locally trong `ecom-*`.
- Không sử dụng `origin: true` trong cấu hình CORS — whitelist từ biến môi trường `ALLOWED_ORIGINS` (kèm `http://localhost:6486` cho debug admin).
- Luôn khai báo middleware `helmet()` trong mỗi file `main.ts`.
- Bắt buộc dùng `.lean()` trên tất cả các truy vấn đọc của Mongoose 7.
- Không sử dụng RegExp không neo (`new RegExp`) — sử dụng khớp tiền tố `^` hoặc Text Index.
- Giữ phạm vi file thay đổi tối thiểu (*Minimal File Footprint*), không tự ý tách nhỏ file/sub-service làm phình diff khi chưa được yêu cầu.
- Không import các repository chéo dịch vụ trong tầng API service.
- Phương thức `execute()` của consumer phải được bọc trong `try/catch`.
- Sử dụng nghiêm ngặt `kebab-case` cho tên file và thư mục.
- Sử dụng Mongoose subscribers trong `core/src/subscribers` với cơ chế Dedup & Collapse trong 1000ms.
- So sánh mảng trong tiện ích diff bằng `JSON.stringify`, không dùng `!==`.
- Dựa vào `RequestLoggerMiddleware` trong `core` để tự động ghi lỗi HTTP 500 vào collection `errorLog`.
- Hóa đơn điện tử (`ecom-invoice`): Chỉ coi là thành công khi `is_success = 1` và có `macqt`.
- Ưu tiên sử dụng `fullAddressPlatform` thay vì địa chỉ thô `address` cho các vận đơn GHTK.
- Tính toán số tiền COD mới (`totalAmount - paidAmount`) và đối chiếu với snapshot `codAmount` trước khi đồng bộ sang GHTK.
- Chỉ cho phép đồng bộ địa chỉ không bị ẩn (không chứa `***`) từ các sàn TMĐT.
- Không commit các chuỗi text tĩnh hiển thị cho người dùng; mọi text phải qua `TranslateService` (`vi.json`, `en.json`).

## Các tệp tham chiếu (Reference Files)
- Bản đồ kiến trúc: [references/architecture-map.md](references/architecture-map.md)
- Kịch bản thực thi: [references/workflows.md](references/workflows.md)
- Cổng chất lượng và checklist: [references/quality-gates.md](references/quality-gates.md)
