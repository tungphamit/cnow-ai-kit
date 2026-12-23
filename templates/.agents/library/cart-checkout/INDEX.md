# Library — cart-checkout

Each entry is an earlier task in THIS domain whose harness was chosen, stored with its FULL component tree and why it was picked. Browse this index, then open the entries that look relevant to the matter in front of you.

## `harnesses/voucher-guard-1/`
- harness: `harnesses/voucher-guard-1/harness/` — 1 skills, 1 scripts; 304 always-on chars
- why:     `harnesses/voucher-guard-1/EXPERIENCE.md`
- cue:     Khi tính toán lại giỏ hàng và danh sách activeCoupons ở màn Checkout Storefront

## `harnesses/product-regional-name-1/`
- harness: `harnesses/product-regional-name-1/harness/` — 1 guardrails; 304 always-on chars
- why:     `harnesses/product-regional-name-1/EXPERIENCE.md`
- cue:     Khi truy vấn, hiển thị hoặc đồng bộ tên sản phẩm theo vùng bán hàng (`sale-region`) trên Storefront (PLP, Search, Flash Sale, Khuyến mãi, Mua kèm `ProductBundle`, Giỏ hàng, Lịch sử đơn hàng)

## `harnesses/cnow-web-invariants-1/`
- harness: `harnesses/cnow-web-invariants-1/harness/` — 1 guardrails; 304 always-on chars
- why:     `harnesses/cnow-web-invariants-1/EXPERIENCE.md`
- cue:     Khi tái cấu trúc hoặc phát triển module/component, điều hướng SPA (`StorefrontSpaNavigationBoundary`), bộ lọc danh mục, kho trưng bày PDP, trang so sánh `/compare`, đồng bộ 4 apps (`pico-web`/`pico-mobile`/`nk-web`/`nk-mobile`), cấu hình CSP `<script type="speculationrules">`, tối ưu độ nét ảnh `<MediaImage>` hoặc tối ưu SSR/SEO/`'use cache'` trong monorepo 6 tầng `cnow-web` (`@cnow/config`, `@cnow/shared`, `@cnow/modules`, `@cnow/views-web`, `@cnow/views-mobile`, `apps/*`)

## `harnesses/mobile-shell-multibrand-1/`
- harness: `harnesses/mobile-shell-multibrand-1/harness/` — 1 rules; 304 always-on chars
- why:     `harnesses/mobile-shell-multibrand-1/EXPERIENCE.md`
- cue:     Khi phát triển, sửa lỗi giao diện hoặc tối ưu trải nghiệm Mobile Web Storefront (`@cnow/views-mobile`, `apps/nk-mobile`, `apps/pico-mobile`), cấu trúc Header, Chân trang, QuickMenu trang chủ hoặc thanh Mua ngay bám đáy (Sticky Action Bar PDP) trong hệ sinh thái đa pháp nhân (Multi-Brand Pico & Nguyễn Kim)

## `harnesses/unified-confirm-callback-guard-1/`
- harness: `harnesses/unified-confirm-callback-guard-1/harness/` — 1 guardrails; 304 always-on chars
- why:     `harnesses/unified-confirm-callback-guard-1/EXPERIENCE.md`
- cue:     Khi phát triển hoặc sửa lỗi luồng đặt hàng từ `/checkout/cart`, khởi tạo phiên thanh toán cổng đối tác (Payoo, OnePay, Techcombank), màn hình xác nhận đơn `/checkout/confirm`, route callback `/checkout/[provider]/[type]` hoặc khối đổi phương thức thanh toán phụ trên trang chi tiết đơn `/orders/[orderId]` trên Storefront Pico & Nguyễn Kim (`cnow-web`, `ecom-*-web`, `nk-*-web`)

## `harnesses/cart-perf-dedup-installment-cta-1/`
- harness: `harnesses/cart-perf-dedup-installment-cta-1/harness/` — 1 guardrails; 304 always-on chars
- why:     `harnesses/cart-perf-dedup-installment-cta-1/EXPERIENCE.md`
- cue:     Khi tối ưu hiệu năng truy vấn PDP / Giỏ hàng (`POST/GET /shopping-cart`, `/shopping-cart/coupons`, `ProductPriceItem`, `FlashSaleProduct`), khử waterfall gọi API trùng lặp trên Storefront, hoặc đồng bộ nút Trả góp thanh đáy PDP & popup kết quả callback `ModalPaymentStatus` trên `nk-mobile-web` và `nk-desktop-web`

## `harnesses/promo-popup-phone-voucher-1/`
- harness: `harnesses/promo-popup-phone-voucher-1/harness/` — 1 guardrails; 0 always-on chars added
- why:     `harnesses/promo-popup-phone-voucher-1/EXPERIENCE.md`
- cue:     Khi triển khai Promo Popup đa chế độ (Voucher/Subscriber/Banner), phát hành mã voucher động gắn SĐT khách hàng (`autoIssueByCustomer`), gửi tin Zalo ZNS 16:9 kèm SMS fallback, hoặc kiểm tra khớp SĐT nhận hàng khi đặt đơn

## `harnesses/devtools-mcp-and-modern-web-guidance-1/`
- harness: `harnesses/devtools-mcp-and-modern-web-guidance-1/harness/` — 2 skills, 2 subagents; 0 always-on chars added
- why:     `harnesses/devtools-mcp-and-modern-web-guidance-1/EXPERIENCE.md`
- cue:     Khi cấu hình, gỡ lỗi hoặc tối ưu giao diện/hiệu năng Web Storefront (`cnow-web`, `ecom-*-web`, `nk-*-web`) và Admin Portal (`ecom-admin`) bằng `chrome-devtools-mcp` (`--autoConnect`, `--categoryNetworkMocks`, `--workspace`) hoặc tra cứu chuẩn web mới nhất qua `modern-web-guidance`

## `harnesses/nk-perf-cdn-cls-and-flash-sale-atomic-1/`
- harness: `harnesses/nk-perf-cdn-cls-and-flash-sale-atomic-1/harness/` — 2 updated skills (`nextjs-web-application` Mục `15`, `nestjs-microservice-delivery` Mục `10`), anti-pattern `#98`; `0` always-on chars added
- why:     `harnesses/nk-perf-cdn-cls-and-flash-sale-atomic-1/EXPERIENCE.md`
- cue:     Khi tối ưu hiệu năng Storefront Next.js 13 (`middleware.ts` không `Set-Cookie` phá CDN cache, `ModalChooseLocation` CLS/LCP, `__NEXT_DATA__ < 150 KB`, `ModuleBanner`), chặn âm bộ đếm Flash Sale (`IO-5062`, Pipeline Update `$max: [0, ...]`, cấm `.forEach(async ...)`), hoặc khóa vòng đời chống TOCTOU (`findOneAndUpdate`)

## `harnesses/flash-sale-counter-1/`
- harness: `harnesses/flash-sale-counter-1/harness/` — 1 skills, 1 scripts; 365 always-on chars
- why:     `harnesses/flash-sale-counter-1/EXPERIENCE.md`
- cue:     Khi cộng/trừ bộ đếm `soldQuantity`/`realSoldQuantity` của Flash Sale trong `order-created`/`order-canceled` consumer với quy tắc theo ngày `EACH_DAY_*` (`IO-5062`)

## `harnesses/nk-cdn-cache-guard-1/`
- harness: `harnesses/nk-cdn-cache-guard-1/harness/` — 1 skills, 1 scripts; 365 always-on chars
- why:     `harnesses/nk-cdn-cache-guard-1/EXPERIENCE.md`
- cue:     Khi cấu hình `middleware.ts` và header `Cache-Control` / `Set-Cookie` cho Storefront Next.js 13 đứng sau CDN NexG (`IO-5768`)
