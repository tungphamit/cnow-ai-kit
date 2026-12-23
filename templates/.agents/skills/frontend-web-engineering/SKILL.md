---
name: frontend-web-engineering
description: "Cẩm nang kỹ thuật phát triển Web Frontend (SPA, SSR, Admin Portal), tối ưu Core Web Vitals (LCP/CLS/INP), CDN Cache Safety, UX Form & Accessibility WCAG 2.1 AA (Project-Agnostic)."
---

# Frontend & Web Application Engineering (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Frontend, SSR, Admin & CWV Patterns)_

Đọc `.agents/workspace/workspace-profile.md` trước để biết framework (React/Next.js, Angular, Vue/Nuxt...), hệ thống CSS/UI library và lệnh build/lint/test của dự án hiện tại.

## 1. Core Web Vitals (LCP, CLS, INP) & Tối Ưu Tải Trang
- **LCP (Largest Contentful Paint)**:
  - Chỉ gắn `priority` / `fetchPriority="high"` cho đúng ảnh hero/banner chính nằm trong viewport đầu tiên; **không** preload ảnh popup/modal với `fetchpriority="high"` làm cướp LCP.
  - Luôn khai báo kích thước (`width`/`height` hoặc `aspect-ratio`) và `sizes` phù hợp cho ảnh; dùng định dạng hiện đại (`WebP`/`AVIF`) và lazy-load ảnh dưới màn hình đầu.
- **CLS (Cumulative Layout Shift < 0.1)**:
  - Giữ chỗ `min-height` / `aspect-ratio` cho banner, slider, skeleton trước khi dữ liệu tải xong.
  - Khi mở Dialog/Modal có scroll-lock, dùng `scrollbar-gutter: stable` để tránh dịch chuyển layout ngang của trang chính; trì hoãn popup không thiết yếu sau idle hoặc tương tác đầu tiên.
- **TBT / INP & Bundle Size**:
  - Code-split (`dynamic import` / lazy route) các modal, drawer, biểu đồ, trình soạn thảo nặng không cần ở first-paint.
  - Giữ kích thước hydration payload (như `__NEXT_DATA__` / SSR state) nhỏ gọn bằng cách strip các field không dùng trước khi trả props; song song hóa các lời gọi API độc lập ở tầng SSR bằng `Promise.allSettled`.
  - Khử trùng các lời gọi API khởi tạo lặp (in-flight dedup / cache an toàn trong `typeof window !== 'undefined'`, tuyệt đối không rò rỉ state giữa các request SSR).

## 2. CDN Edge Cache Safety (SSR / Middleware)
- Tuyệt đối **không tự động gắn `Set-Cookie`** trên response của trang public dành cho khách vãng lai (khiến CDN tự động `BYPASS` 100% HTML cache); chuyển lưu cookie mặc định sang client sau hydration.
- Phân tách rõ `Cache-Control`:
  - Trang public khách vãng lai: `public, s-maxage=..., stale-while-revalidate=...` (tách cache key theo vùng/ngôn ngữ nếu có).
  - Request có auth/session token hoặc route cá nhân (`/checkout/*`, `/account/*`, `/orders/*`, `/login`, `/api/*`): bắt buộc `private, no-cache, no-store, must-revalidate`.
- Nếu framework hỗ trợ cache theo tag ở server, không tự chồng thêm `Map` cache RAM thủ công bên trong hàm đã cache (gây stale data khi invalidate tag).

## 3. Admin Portal, Form UX & Chống Vòng Lặp Render
- **Chống vòng lặp Change Detection / Re-render**:
  - Không viết getter/hàm trong template trả về mảng hoặc object literal mới mỗi chu kỳ render (dễ gây vòng lặp vô hạn hoặc OOM trên select/table lớn); lưu vào property/memo đã cache, dùng `trackBy` / `key` ổn định và `readonly` config.
- **Layout, Validation & Master Data Fallback**:
  - Khi kết hợp Select nhãn dài với nút hành động, dùng Flex (`min-w-0 flex-1` + `shrink-0`) để không đẩy tràn nút.
  - Hiển thị inline validation rõ ràng theo từng trường; không bắn đúp modal lỗi nếu HTTP interceptor đã hiển thị lỗi.
  - Khi tra cứu tên hiển thị Master Data (kho, chi nhánh, danh mục) thất bại hoặc thiếu nhãn dịch i18n, bắt buộc fallback về mã gốc (`translatedName || code`), không để trắng ô bảng.
  - Với job nền (như backfill/export), chỉ đặt **1 vòng polling duy nhất** ở component cha và đồng bộ trạng thái khóa xuống các tab con; khi tab mở cũ bị BE từ chối do đã khóa trạng thái (`400`/`409`), tự reload lại dữ liệu sang chế độ chỉ đọc (*Stale-Tab Recovery*).
  - Bọc hàm duyệt cây đệ quy bằng `visited: Set` để chống vòng lặp vô hạn khi dữ liệu cha-con bị lỗi.

## 4. Accessibility & Build Safety
- Đảm bảo Responsive Mobile-First (không tràn ngang), độ tương phản màu đạt WCAG 2.1 AA ($\ge 4.5:1$), tap target tối thiểu `44×44px` trên Mobile, đầy đủ `alt` và điều hướng bàn phím.
- Chạy đầy đủ cả `build`, `typecheck` lẫn `eslint` cho các file thay đổi (vì nhiều trình build frontend chỉ chạy bundler/tsc mà bỏ qua ESLint).
