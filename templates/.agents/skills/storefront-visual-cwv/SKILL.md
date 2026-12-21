---
name: storefront-visual-cwv
description:
  Đo lường và phân tích chuyên sâu các chỉ số Core Web Vitals (LCP, CLS, INP),
  bóc tách 4 pha của LCP (TTFB, Load Delay, Load Duration, Render Delay), đo độ
  mượt mà của hoạt ảnh cuộn trang 60fps, phát hiện dropped frames/janks, và kiểm
  chứng hiệu ứng chuyển trang mượt mà của thanh tiến trình SPA BProgress trên
  storefront cnow-web.
user-invocable: true
---

# Storefront Visual Smoothness & Core Web Vitals Auditing Skill

Kỹ năng đo lường và tối ưu hóa các chỉ số Core Web Vitals, phân tách 4 pha của
LCP, độ mượt hoạt ảnh 60fps và hiệu ứng điều hướng SPA BProgress cho storefront
`cnow-web`.

## 1. Khi Nào Kích Hoạt Kỹ Năng Này

- Khi người dùng yêu cầu: "đo Core Web Vitals", "kiểm tra CWV", "đo LCP", "kiểm
  tra CLS", "đo INP", "đo giật lag", "đo 60fps", "kiểm tra BProgress".
- Khi tối ưu tốc độ hiển thị hình ảnh hero và tài nguyên chặn hiển thị
  (render-blocking resources).
- Khi kiểm tra tính mượt mà của các hiệu ứng chuyển động danh mục và cuộn trang.

## 2. Tham Số Đầu Vào

- `targetUrl` (bắt buộc): URL cần kiểm tra.
- `measureLcp` (mặc định: `true`): Đo LCP và bóc tách các pha thành phần.
- `measureCls` (mặc định: `true`): Đo Cumulative Layout Shift (chuẩn session
  window <= 0.1).
- `measureInp` (mặc định: `true`): Đo TBT/INP (Total Blocking Time <= 300ms).
- `measureFps` (mặc định: `true`): Đo độ mượt cuộn trang 60fps trong 2000ms.
- `checkBProgress` (mặc định: `true`): Kiểm tra thanh tiến trình SPA BProgress
  trên đỉnh trang.

## 3. Quy Trình Thực Thi Dành Cho Agent

1. **Khởi chạy kịch bản đo lường Web Vitals**: Thực thi thông qua CLI chuyên
   dụng:
   ```bash
   node tools/storefront-audit/bin/audit-cli.mjs cwv --url "${targetUrl}"
   ```
2. **Bóc tách 4 Pha LCP**:
   $$\text{LCP} = \text{TTFB} + \text{Load Delay} + \text{Load Duration} + \text{Render Delay}$$
   - TTFB: Thời gian nhận byte đầu tiên (mục tiêu <= 400ms).
   - Load Delay: Khoảng thời gian từ TTFB đến khi bắt đầu tải ảnh LCP (mục tiêu
     < 10%).
   - Load Duration: Thời gian tải file ảnh hero (mục tiêu WebP/AVIF tối ưu).
   - Render Delay: Thời gian từ khi tải xong ảnh đến khi vẽ lên màn hình.
3. **Đo Lường CLS (Cumulative Layout Shift)**:
   - Gom các dịch chuyển bố cục theo Session Window (tối đa 5s/phiên, ngắt quãng
     khi cách nhau >= 1s).
   - Ngưỡng đạt chuẩn: CLS <= 0.10.
4. **Đo Độ Mượt Hoạt Ảnh Cuộn Trang 60fps**:
   - Sử dụng `requestAnimationFrame` cuộn từ đỉnh trang xuống độ sâu tối đa
     3500px trong 2000ms.
   - Ghi nhận `avgFps`, `droppedFrames` (> 33.33ms), và `jankFrames` (> 50ms).
   - Tiêu chí: FPS >= 55, số lượng Jank Frame = 0.
5. **Kiểm Chứng Thanh Tiến Trình SPA BProgress**:
   - Xác nhận sự hiện diện của phần tử BProgress trên đỉnh trang.
   - Đảm bảo khi điều hướng không bị chớp Skeleton trắng (Zero Skeleton Flash).

## 4. Hướng Dẫn Tối Ưu Khi Vi Phạm CWV

- **LCP > 2.5s do Load Delay cao**: Bổ sung `isPriority={true}` (`MediaImage`)
  cho ảnh Hero Banner và thay thế CSS `backgroundImage: url(...)` trên khung
  Flash Sale bằng thẻ `<MediaImage isPriority />` để HTML Preload Scanner phát
  hiện sớm.
- **CLS > 0.10**:
  - Truy vết chính xác phần tử gây dịch chuyển bằng
    `PerformanceObserver({ type: 'layout-shift', buffered: true })`.
  - Giữ cố định class `.container` trên `.mainWrapper` ngay từ SSR (không đổi
    theo `activePath` trong `useEffect`).
  - Không tự động chuyển slide Hero sớm hơn `15000ms`, không chèn
    `<link rel="preload">` động cho slide kế tiếp, và dùng
    `transform: scaleX(...)` cho chấm chỉ báo slide thay vì đổi `width`.
  - Kiểm tra Chrome DevTools Issues (`list_console_messages`) để đảm bảo không
    có cảnh báo `Lazy-loaded images should have explicit dimensions` (luôn khai
    báo `w-[...px] h-[...px]` tường minh cho ảnh lazy-load nằm trong flex item).
- **Lỗi React Hydration `#418` trên bộ đếm / khung giờ Flash Sale**:
  - Luôn tính toán ngày/giờ theo múi giờ cố định `UTC+7`
    (`new Date(ts + 7 * 3600_000)` + `getUTCHours()` / `getUTCDate()`) thay vì
    `getHours()` phụ thuộc múi giờ máy chủ.
- **FPS < 50 hoặc nhiều Dropped Frames**: Giảm thiểu các tác vụ tính toán nặng
  trên Main Thread trong sự kiện scroll, sử dụng CSS GPU-accelerated
  (`transform: translate3d`) và cú pháp chuẩn
  `contain-intrinsic-block-size: auto 640px`.
