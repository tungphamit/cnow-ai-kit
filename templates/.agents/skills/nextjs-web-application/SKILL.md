---
name: nextjs-web-application
description: "Sử dụng cho phát triển ứng dụng Next.js trong Cnow (ecom-desktop-web, ecom-mobile-web, nk-desktop-web, nk-mobile-web, ecom-warehouse-desktop-web, ecom-warehouse-mobile-web, cnow-web), bao gồm Pages Router (Next 13), App Router (Next 16), React 18/19, Tailwind CSS, tối ưu hiệu năng và UX."
---

# Ứng dụng Web Next.js (Next.js Web Applications - Pico & Nguyễn Kim)

_Last updated: 2026-12-11 (v13 — Tích Hợp Chrome DevTools MCP & Modern Web Guidance)_

## Khi nào cần sử dụng
- Phát triển tính năng mới cho Storefront (`ecom-desktop-web`, `ecom-mobile-web`, `nk-desktop-web`, `nk-mobile-web`).
- Phát triển ứng dụng Kho vận WMS (`ecom-warehouse-desktop-web`, `ecom-warehouse-mobile-web`).
- Phát triển nền tảng Storefront Hợp nhất 4 Apps (`cnow-web`).
- Tối ưu hóa UI/UX, SEO, Web Vitals, SSR, CSR và responsive cho web.

## Lưu ý về Công nghệ (Stack Notes)
1. **Storefront & WMS Legacy (`ecom-*-web`, `nk-*-web`)**:
   - **Framework**: Next.js `13.5.6`, React `^18.2.0`, Tailwind CSS `^3.3.2`-`^3.3.3`, TypeScript `^4.9.5`.
   - **Kiến trúc Routing**: Pages Router (`src/pages/`, `src/components/`, `src/containers/`, `src/hooks/`, `src/layouts/`, `src/utils/`).
   - **Package Manager**: `yarn` / `npm` (Node `>=18`).
2. **Modern Unified Storefront Monorepo (`cnow-web`)**:
   - **Framework**: Next.js `^16.4.1` (App Router + `'use cache'`), React `^19.3.0` (React 19), Tailwind CSS v4 (`@tailwindcss/postcss`), Radix UI / `AdaptiveModal`, TanStack Query v5, Zod `^3.25.0`, Zustand `^5.0.5`.
   - **Monorepo Engine**: Turborepo `^2.6.0`, Vitest `^3.2.0`, Knip `^5.85.0`.
   - **Package Manager**: **`pnpm@10.12.1`** (Node **`>=22.14.0`**).

## Quy tắc Phát triển Cốt lõi
1. **Kiến trúc Thành phần (Component Structure)**:
   - Exported Component -> Sub-components -> Helpers -> Types/Interfaces.
   - Luôn sử dụng Functional Components và Hooks. Không dùng Class Components.
2. **Định dạng & Date Handling**:
   - Sử dụng `dayjs` hoặc helper chuẩn từ `utils/` để format ngày tháng.
   - Tránh hydration mismatch bằng cách đảm bảo render server và client có cùng timestamp hoặc render date sau khi mount.
3. **Thiết kế Giao diện (Tailwind CSS)**:
   - Sử dụng Tailwind CSS cho toàn bộ styling.
   - Thiết kế Responsive theo phương pháp **Mobile-First**.
4. **Tối ưu Hiệu năng (Performance & Web Vitals)**:
   - Ảnh: Dùng định dạng WebP, luôn khai báo kích thước (`width`/`height`), và lazy loading cho ảnh ngoài màn hình đầu tiên.
   - Tách bundle nhẹ: Dùng dynamic imports (`next/dynamic`) cho các modal nặng hoặc chart components.
5. **SEO & Metadata**:
   - Khai báo đầy đủ thẻ Title, Meta Description, OpenGraph tags cho các trang chi tiết sản phẩm / danh mục.
6. **Chuẩn Hóa Product Feed (CSV/XML) Đa Vùng & JSON-LD Structured Data (Tránh Anti-pattern #64)**:
   - **Cô lập mã vùng theo pháp nhân**:
     - Storefront Pico (`ecom-desktop-web`): dùng `MB1` (Miền Bắc), `MN1` (Miền Nam).
     - Storefront Nguyễn Kim (`nk-desktop-web`): BẮT BUỘC dùng `NK_SOUTH_REGION = 'EC12'` (Miền Nam — vùng mặc định web), `NK_NORTH_REGION = 'EC02'` (Miền Bắc), `NK_CENTRAL_REGION = 'EC22'` (Miền Trung). Tuyệt đối không truyền `'MB1'`/`'MN1'` kèm `x-legal-entity-code: NK` (sẽ làm `SaleRegionRepository.getBranchCodeByRequest()` trả `null` và rơi về kho `OL01` của Pico).
   - **Gom tồn kho đa vùng cho Feed tổng (`getAllProductsMergedRegions`)**:
     - Khi gọi `/api/feeds/feed.csv` không truyền `?region=` (hoặc `region=ALL`), gộp tồn kho cả 3 vùng `['EC12', 'EC02', 'EC22']`: nếu **bất kỳ vùng nào** có `stockStatus` thuộc `['inStock', 'arriving', 'incoming']` thì đánh dấu `"in stock"` toàn hệ thống; thông tin đại diện (giá `finalPrice`, tên) ưu tiên theo `EC12 -> EC02 -> EC22` để khớp 100% với SSR PDP.
     - Luôn bật `detailProperty: true` ở mọi vùng để tránh lỗi nối chuỗi `brandName${detailProperty && ',images,properties'}` làm mất `brandName`, đặt trần an toàn `maxPages = 100`, bọc retry 1 lần (`200ms`) mỗi trang và chỉ lưu cache RAM khi `allRegionsSucceeded`.
   - **Đồng bộ giá JSON-LD Schema (`src/utils/schema.ts`)**:
     - Trường `offers.price` trong `generateProductSchema`, `generateCategorySchema`, `generateShoppingCartSchema` bắt buộc ưu tiên `product.finalPrice || product.salePrice || product.price || '0'` để khớp với `sale_price` trên Product Feed.
7. **Bất Biến Kiến Trúc 6 Tầng `cnow-web` (Phases 34–36 Invariants)**:
   - **Zero Barrel Files & Zero Barrel Re-exports**: Cấm tạo file `index.ts` và cấm dùng `export { ... } from` hoặc `export * from` trong `packages/`. Mọi consumer bắt buộc import trực tiếp từ file định nghĩa gốc qua subpath tường minh (`@cnow/modules/blog/queries/blog-posts-list.query`, `@cnow/shared/lib/api/storefront-sale-region`).
   - **Tinh khiết hóa `*.constants.ts` & Chuẩn hóa `'use server'` ở `actions/*.action.ts`**:
     - Các file `*.constants.ts` chỉ được chứa hằng số tĩnh (`EMPTY_*`, `DEFAULT_*`, cấu hình tab); Zustand store hoặc custom hook phải đặt tại `controllers/*.controller.ts` (ví dụ `usePdpSelectionStore` tại `catalog/controllers/use-pdp-selection.controller.ts`), và hàm tính toán nghiệp vụ phải đặt tại `*.rules.ts`.
     - 100% file trong `packages/modules/src/*/actions/*.action.ts` bắt buộc có `'use server'` ở dòng 1 và chỉ được export `async function` hoặc hằng số bọc `defineAction(...)`.
   - **Phân giải `saleRegion` & 4 Sub-mappers trong `catalog`**:
     - `mapRawCatalogProduct(raw, fallbackSlug, fallbackImageUrl, saleRegion)` ưu tiên `(saleRegion && namesByRegion[saleRegion]) || readViText(raw.name) || fallbackSlug` và ủy quyền cho 4 hàm sub-mapper (`mapProductPricingAndDiscount`, `mapProductPromotionsAndGifts`, `mapProductSpecifications`, `mapProductStoreInventory` trong `catalog-product.mappers.ts`) để lọc ưu đãi/quà tặng theo `saleRegion`.
   - **Ủy quyền `AdaptiveModal` & Giới hạn dòng ESLint (`max-lines`)**:
     - Toàn bộ Dialog / Bottom-Sheet / Drawer (kể cả `SearchableComboboxBottomSheet`) bắt buộc ủy quyền cho `AdaptiveModal` (`variant="dialog" | "sheet" | "drawer"`).
     - Thực thi cứng `max-lines` trong `packages/config/eslint/base.js` (`<= 350` dòng cho `packages/**`, `<= 30` dòng cho `apps/*/src/**`) và kiểm chứng tự động qua `packages/modules/src/__tests__/architecture-invariants.test.ts`.
8. **Chuyển Trang SPA Không Nháy (`Zero-Flicker`), Khóa Cuộn `0px` (`{ scroll: false }`), Facet SEO & Tối Ưu SSR (`cnow-web`)**:
   - **Giữ `<LayoutRouter>` (`{children}`) luôn mounted & Khóa cuộn `0px` (`StorefrontSpaNavigationBoundary` + `storefront-navigation.ts`)**:
     - Tuyệt đối không unmount `{children}` khi hiển thị `activeSkeleton` vì `RootLayout` của Next.js 16 App Router không re-render khi điều hướng client-side.
     - Truyền mặc định `{ scroll: options?.scroll ?? false }` vào `adapter.push(targetHref, { scroll: false })` và `adapter.replace(targetHref, { scroll: false })` trong `navigateStorefrontUrl` để vô hiệu hóa `InnerScrollAndFocusHandler.handlePotentialScroll()` (`domNode.scrollIntoView()`).
     - Đặt `contentWrapperRef` (`{children}`) lên **trước** `activeSkeleton` trong `<div className="relative">` và định vị `absolute inset-x-0 top-0 invisible pointer-events-none h-0 overflow-hidden opacity-0` khi hiển thị skeleton (không bao giờ đẩy `{children}` xuống dưới skeleton `~1,450px`), kết hợp gọi `scrollToTopInstant()` lúc click và lúc route commit.
   - **Chống Nháy 2 Nhịp (`Defer Skeleton 180ms`) & Preload Đa Tầng (`450ms` Idle + `35ms` Hover + `0ms` PointerDown)**:
     - Khi chuyển giữa 2 trang `CATEGORY` hoặc khi URL đích đã được prefetch (`isStorefrontUrlPrefetched(href)`), giữ khung trang hiện tại làm mờ nhẹ (`opacity-75`) kèm thanh tiến trình đỉnh trong `180ms` đầu; chỉ bật skeleton nếu mạng chậm `>= 180ms`.
     - Bọc toàn bộ output của `SlugCatchAllContent` trong `<div data-storefront-page-ready="true">` và dùng `<CategorySkeleton />` cho `defaultFallback` của `<Suspense>` ngoài cùng trong `slug-page-factory.tsx`.
   - **Bảo vệ SEO Bộ lọc (`resolveCategoryFacetSeoMeta`) & Tối ưu SSR / LCP**:
     - URL có bộ lọc/sắp xếp (`?property=...`, `?sortBy=...`) bắt buộc gắn `robots: { index: false, follow: true }` và trỏ `canonical` về `/${categorySlug}.c`.
     - Dùng In-flight `GET` Deduplication (`executeProtectedLiveFetch`) + L1 Cache phân lập theo `${legalEntity}:${platform}:${saleRegion}`; tuyệt đối không gọi `Date.now()` trực tiếp trong `packages/modules/src/*/queries/` hoặc `packages/modules/src/seo/` (dùng `performance.now()` cho L1 Cache TTL / Circuit Breaker và gắn `'use cache'` cho các hàm query SEO như `fetchLightweightCategorySeoSource` để tránh lỗi `Blocking Route: Next.js encountered the unstable value Date.now() while prerendering` của Next.js 16 Dynamic IO); không gọi detached unawaited `fetch` promise bên trong hàm SSR query.

9. **Chuẩn Hóa Kho Trưng Bày PDP, Trang So Sánh `/compare?products=...-vs-...`, Singleton Clock & Endpoint-Scoped Circuit Breaker (`cnow-web`)**:
   - **Chuẩn hóa mã vùng kho trưng bày độc lập pháp nhân (`MB/MN/MT -> MB1/MN1/MT1`)**:
     - Khi gọi `/api/store-inventory?productId=...&regionCode=...` trên SSR (`live-slug-fallback.helpers.ts`) hoặc Client (`fetchProductStoreInventoryByRegionClient`), chuẩn hóa `/^(MB|MN|MT)$/i` thành `${region.toUpperCase()}1` và ánh xạ đầy đủ `province.name`, `district.name`, `ward.name`, `phoneNumber`, `fullAddress`.
     - Trong `usePdpExhibitionStoresController`, đối chiếu 2 chiều (`r === selected || r === ${selected}1`) khi `dynamicRegions` tải xong từ `/api/sale-region` để giữ đúng vùng người dùng đang chọn mà không vi phạm invariant cấm rẽ nhánh `legalEntity === 'PICO'` trong `packages/modules`.
   - **Phân giải URL So sánh sản phẩm `/compare?products=slug1-vs-slug2` kèm Fallback `postFix`**:
     - `PdpStickyCompareBar` và `compare-island.tsx` tạo URL chuẩn `/compare?products=${slugTokens.join('-vs-')}` đồng bộ với `localStorage` (`cnow_compare_items`).
     - Trong `getLiveCompareProductsData`, khi `/api/products/<token>` trả về `404` do token đính kèm hậu tố mã model (`-EDH803J5WC`), tự động fallback qua `/api/products?limit=20&postFix=<lastSegment>` và đối chiếu prefix slug để khôi phục chính xác sản phẩm so sánh trên SSR.
   - **Singleton Shared Clock (`useHydratedNowMs`) & Endpoint-Scoped Circuit Breaker**:
     - Toàn bộ bộ đếm ngược Flash Sale dùng chung `useHydratedNowMs(intervalMs)` (`use-hydrated-now.ts`) để gộp về đúng 1 `window.setInterval` theo mỗi mức `intervalMs`.
     - `executeProtectedLiveFetch` (`card-route-fallback.ts`) tách riêng `CircuitBreaker` theo từng endpoint key thay vì dùng chung 1 breaker toàn cục để tránh hiện tượng 1 API phụ chậm làm ngắt toàn bộ SSR trang.

10. **Đồng Bộ 4 Apps (`pico-web`, `pico-mobile`, `nk-web`, `nk-mobile`), Bảo Mật CSP Speculation Rules, Tối Ưu Độ Nét `<MediaImage>` (`1x`/`2x` + `q=90`) & Chặn `cache-bypass-in-dev` (`cnow-web`)**:
    - **Đồng bộ 4 Thin App Router Shells & Cô lập Pháp nhân trên Mobile (Invariant #9)**:
      - Cả 4 apps (`pico-web`, `pico-mobile`, `nk-web`, `nk-mobile`) bắt buộc có đầy đủ bộ route SEO/PWA ngang bằng (`manifest.ts`, `robots.ts`, `sitemap.ts`, `blog-sitemap.xml/route.ts`, `blog-cat-sitemap.xml/route.ts`, `feed.csv/route.ts`, `llms.txt/route.ts`) và đồng bộ 100% file static assets trong `apps/*/public/`.
      - Các thành phần Mobile (`views-mobile`) không được hardcode hotline Pico (`1900 6619`) hoặc mã vùng cố định (`['MB1', 'MN1']`); bắt buộc phân giải theo `legalEntity` (`NK: 1800 6800`, `PICO: 1900 6619`) và gọi động `/api/sale-region` kèm chuẩn hóa mã kho trưng bày `MB/MN/MT -> MB1/MN1/MT1`.
    - **Bảo mật CSP cho `<script type="speculationrules">` (`csp.ts` & `storefront-view-transitions.ts`)**:
      - Trình duyệt áp dụng directive `script-src` của Content Security Policy đối với thẻ `<script type="speculationrules">` inline.
      - Trong `buildStorefrontCspHeader` (`csp.ts`), đính kèm SHA-256 hash chuẩn của payload Speculation Rules (`'sha256-m+KWf0M4zqKsas7kAuO9XF66rcKIBYoJ9OxUzvqBL+U='`) vào `script-src`, đồng thời trong `injectStorefrontSpeculationRules` (`storefront-view-transitions.ts`), đọc `nonce` từ thẻ `<script nonce="...">` hiện hữu trên DOM và gán `script.setAttribute('nonce', existingNonce)` trước khi chèn vào `<head>`.
    - **Tối ưu Độ Nét Ảnh `<MediaImage>` (`1x, 2x` Density Descriptors & `q=90`)**:
      - Khai báo `images.qualities: [75, 80, 85, 90, 100]` trong `next-config-factory.mjs` và đặt chất lượng mặc định `DEFAULT_IMAGE_QUALITY = 90` trong `MediaImage.tsx`.
      - Khi caller không truyền `sizes` tường minh, `buildNextImageSrcSet` sử dụng **density descriptors (`1x, 2x`)** thay vì sinh `sizes="(max-width: 768px) 50vw, 160px"` kèm `w` descriptor (tránh lỗi banner CSS Grid `w-full` rộng `620px` bị trình duyệt chọn ảnh `w=256&q=75`). Khi không truyền `width` hoặc `className` chứa `w-full`, tự động nâng `effectiveTargetWidth = 828` (`1x -> 1080w`, `2x -> 1920w`).
    - **Bảo vệ `'use cache'` Trước `Cache-Control: no-cache` Trong Dev (`proxy-factory.ts`)**:
      - Next.js 16.4.1 kiểm tra `requestStore.headers.get('cache-control') === 'no-cache'` (`isBypassingCachesInDev`) và tắt toàn bộ `'use cache'` phía server khi mở Chrome DevTools có bật "Disable cache". Trong `executeStorefrontProxy` (`proxy-factory.ts`), xóa `cache-control: no-cache` và `pragma` khỏi `requestHeaders` chuyển tiếp vào App Router ở môi trường `development`.

11. **Bất Biến Dynamic Route Callback, Global `CartContainer` Guard & Thang Spacing Tailwind Tuỳ Biến Trên Next.js 13 Storefronts (`nk-*-web`, `ecom-*-web` — Anti-pattern #71)**:
    - **Bẫy ghi đè thang `spacing` `1..6` trên `nk-desktop-web` & `ecom-desktop-web`**:
      - File `tailwind.config.js` của 2 repo Desktop ghi đè thang mặc định: `1: '8px'`, `2: '12px'`, `3: '16px'`, `4: '24px'`, `5: '32px'`, `6: '48px'` (ví dụ `p-5` thành `32px` thay vì `20px`, `gap-3` thành `16px` thay vì `12px`).
      - Khi port giao diện từ Figma hoặc `cnow-web` sang `nk-desktop-web` / `ecom-desktop-web`, **bắt buộc dùng arbitrary pixel utilities tường minh** (`p-[20px]`, `gap-[12px]`, `px-[12px]`, `mb-[16px]`) để không bị phình khoảng cách.
    - **Chống vòng lặp reload `getServerSideProps` trên Dynamic Route `/checkout/[provider]/[type]`**:
      - Tuyệt đối không gọi `router.replace('?' + newQuery, undefined, { shallow: true })` (thiếu `pathname` pattern sẽ vô hiệu hóa `shallow` và gọi lại `getServerSideProps` liên tục) và không gộp mù `{ ...props.query, ...router.query }` sau khi đã dọn callback signal.
      - Sử dụng `window.history.replaceState(window.history.state, '', buildCleanCheckoutConfirmUrl(...))` kết hợp `hasClearedCallbackSignalRef` để xóa một lần các tham số callback tạm thời (`status`, `checksum`, `totalAmount`, `paymentFee`, `token`, ...) mà không kích hoạt Next Router.
    - **Bảo vệ chống văng nhầm về `/search-order` tại `CartContainer` toàn cục (`_app.tsx`)**:
      - Bỏ qua các route xác nhận đơn tự quản lý (`/checkout/confirm`, `/checkout/[provider]/[type]`), retry `GET api/order/:id/detail` không kèm header `Authorization` (`skipAuthHeader`) khi gặp `401` từ `OptionalUserAuthGuard` (do cookie `token` cũ hết hạn), và **chỉ `router.push('/search-order')` khi chắc chắn HTTP `404 Not Found`** (bỏ qua `ERR_CANCELED`, `ECONNABORTED`, `ERR_NETWORK`, `429`, `>=500`).

12. **Bảo Vệ `node_modules` Gốc Khi Chạy `next build` (`output: 'standalone'`) Trên Git Worktree (`nk-*-web`, `ecom-*-web` — Anti-pattern #73)**:
    - **Cơ chế lỗi**: Cả 4 repo Next.js `13.5.6` đều bật `output: 'standalone'`, tạo ra symlink `.next/standalone/node_modules -> {{WORKSPACE_ROOT}}/<repo>/node_modules` sau lần build đầu tiên. Ở lần `next build` kế tiếp nếu chưa xóa `.next`, hàm `recursiveDelete(distDir, /^cache/)` (`next/dist/lib/recursive-delete.js`) gọi `fs.stat` đi xuyên qua symlink thư mục và **xóa đệ quy toàn bộ file bên trong `node_modules` của repo gốc** trước khi gọi `webpackBuild` (`Cannot find module './impl'`).
    - **Quy tắc bắt buộc trên Worktree**: Luôn dùng `rm -rf .next` (POSIX `unlink` gỡ symlink an toàn không đi xuyên đích) **trước và sau** mỗi lệnh `npm run build` / `yarn build`:
      ```bash
      rm -rf .next && ./node_modules/.bin/tsc --noEmit && npm run build && rm -rf .next
      ```
    - **Bẫy Jest `transformIgnorePatterns` với Symlink `node_modules` trên Worktree**: Khi symlink `ln -s {{WORKSPACE_ROOT}}/<repo>/node_modules node_modules`, Node giải mã `realpath` các gói ESM (`query-string`, `decode-uri-component`, `split-on-first`) về `../../../<repo>/node_modules/...` nằm ngoài `<rootDir>/node_modules/`, khiến Jest bỏ qua biên dịch Babel/SWC và văng `SyntaxError: Cannot use import statement outside a module`. Trên worktree có symlink `node_modules`, chạy Jest nhắm trực tiếp vào các suite logic không kéo ESM ngoài (`./node_modules/.bin/jest --runInBand src/utils`) hoặc chạy suite UI đầy đủ trực tiếp trên thư mục repo thật sau khi đã push/fetch.

13. **Phân Tách Lỗi Hạ Tầng (`null`) Và Lỗi Nghiệp Vụ (`ok: false`) Khi Fallback Server Action Sang Client API (`cnow-web` — Anti-pattern #79)**:
    - Trong `cnow-web`, các helper khởi tạo giao dịch/mutation thường ưu tiên gọi Next.js Server Action (`*Action(payload).catch(() => null)`) và có nhánh fallback sang Client API (`*Api(payload)`) để tương thích môi trường unit test Vitest/JSDOM (nơi `cookies()` / `headers()` ném lỗi ngoài Next.js request scope).
    - **CẤM** viết điều kiện `if (!actionRes?.ok)` để kích hoạt Client API fallback: khi Server Action đã thực thi thật trên server và trả về lỗi nghiệp vụ hợp lệ `{ ok: false, error: "..." }` (ví dụ `PAYOO_ACTIVE_SESSION_EXISTS`), rơi xuống Client API sẽ làm trình duyệt bắn **lần `POST` thứ 2 trùng lặp** vào Backend.
    - **Mẫu chuẩn bắt buộc**: Chỉ fallback sang Client API khi `actionRes === null` (Server Action ném exception hạ tầng/thiếu request context); nếu `actionRes !== null && !actionRes.ok`, trả về ngay lỗi nghiệp vụ `actionRes.error` mà không gọi lại API lần hai.

14. **Chuẩn Hóa Kiểm Định & Tối Ưu Web Bằng `modern-web-guidance` & `chrome-devtools-mcp`**:
    - **Tra cứu Modern Web Platform trước khi code UI/CSS/DOM/CWV/a11y**: Chạy `npx -y modern-web-guidance@latest search "<2-5 word English query>"` → `retrieve "<id>"` để ưu tiên HTML/CSS/JS nguyên bản và fallback chuẩn (tránh pattern lỗi thời hoặc cài thư viện ngoài không cần thiết). Chỉ chạy `npx -y modern-web-guidance@latest legacy-scan <path> --json` khi có yêu cầu rà soát hiện đại hóa toàn diện.
    - **Kiểm chứng & Audit thực địa qua `chrome-devtools-mcp`**: Cấu hình chuẩn tại `~/.gemini/config/mcp_config.json` đã bật `--autoConnect` (kết nối Chrome đang mở sẵn qua `chrome://inspect/#remote-debugging`, giữ nguyên session đăng nhập), `--categoryNetworkMocks` (`mock_network` mô phỏng lỗi biên/timeout API), `--categoryExtensions`, `--workspace={{WORKSPACE_ROOT}}` (xuất trace/screenshot/snapshot trực tiếp vào workspace) và `--no-usage-statistics`. Dùng kết hợp `performance_start_trace`/`performance_stop_trace`, `lighthouse_audit`, `list_network_requests`, `take_snapshot` để xác thực LCP/CLS/INP và hành vi SPA thực tế.

15. **Tối Ưu Hiệu Năng Next.js 13 Storefront & An Toàn CDN Cache (`nk-*-web`, `ecom-*-web` — `IO-5768`)**:
    - **`middleware.ts` & Cache-Control theo trạng thái đăng nhập**:
      - Tuyệt đối không gắn `Set-Cookie: sale-region` trên response SSR cho khách vãng lai (làm CDN `x-nxg` tự động `BYPASS` 100% HTML cache); chuyển việc lưu cookie mặc định sang client-side sau hydration.
      - Trang public cho khách vãng lai trả `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` (kèm header vùng bán `x-nk-sale-region` nếu cần); mọi request có cookie `token` hoặc route nhạy cảm (`/checkout/*`, `/account/*`, `/orders/*`, `/login`, `/api/*`) bắt buộc trả `Cache-Control: private, no-cache, no-store, must-revalidate`.
    - **Chống cướp LCP & CLS từ Popup, Banner và Script**:
      - Không preload ảnh popup (`fetchpriority="high"`) trong `_document.tsx`; trì hoãn mở `ModalChooseLocation` sau idle/tương tác đầu tiên và thêm `scrollbar-gutter: stable` để `<Dialog>` scroll-lock không đẩy `<main>` gây CLS (`> 0.8`).
      - `ModuleBanner` / `ModuleBannerL2` bắt buộc truyền `priority`/`fetchPriority="high"` cho banner đầu trang (`order === 0 && index === 0`) và kích thước thực tế/`aspect-ratio` (cấm `width='0' height='0'`); khử gọi trùng `fetchIP()` và đặt `prefetch={false}` cho link nặng ở Header/Footer.
    - **Cắt gọt `__NEXT_DATA__` (`< 150 KB`) & SSR Waterfall**:
      - Dùng pure helper strip field thừa trên `menus`, `pageDetail`, `promotionDetail` trước khi trả `props` từ `getServerSideProps` (giữ đủ 100% trường giá, quà tặng, combo, trả góp, JSON-LD); chạy các API độc lập bằng `Promise.allSettled` kết hợp opt-in `compact=true` trên BE.

## Các lệnh nhanh (Quick Commands)
```bash
# Tìm kiếm mã nguồn nhanh (cấm dùng grep -rn thô quét trúng .next/ & .turbo/ gây timeout):
git -C <repo-path> grep -n "<pattern>"

# Cho ecom-*-web / nk-*-web:
npm run dev
npm run build
npm test

# Cho cnow-web (5 cổng chất lượng bắt buộc):
pnpm check-types
pnpm lint
pnpm knip
pnpm test
pnpm build
```
