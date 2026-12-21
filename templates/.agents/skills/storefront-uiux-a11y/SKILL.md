---
name: storefront-uiux-a11y
description:
  Đánh giá khả năng tương thích thiết bị (Desktop 1440px vs Mobile 390px/375px),
  phát hiện lỗi tràn ngang (horizontal scrollbar), kiểm tra kích thước vùng cảm
  ứng (tap targets tối thiểu 48x48px), đo tỷ lệ tương phản màu sắc theo chuẩn
  WCAG 2.1 AA (4.5:1), kiểm định trợ năng hình ảnh (thẻ img alt) và kiểm tra độ
  ổn định của trạng thái rỗng/loading trên cnow-web storefront.
user-invocable: true
---

# Storefront UI/UX, Accessibility & Responsiveness Auditing Skill

Kỹ năng đánh giá trải nghiệm người dùng, khả năng tiếp cận chuẩn WCAG 2.1 AA,
tính tương thích đa thiết bị và độ hoàn thiện giao diện cho storefront
`cnow-web`.

## 1. Khi Nào Kích Hoạt Kỹ Năng Này

- Khi người dùng yêu cầu: "kiểm tra UI/UX", "audit accessibility", "check a11y",
  "kiểm tra responsive", "kiểm tra tràn màn hình", "kiểm tra tap target", "đo
  tương phản màu WCAG".
- Khi nghiệm thu giao diện trên thiết bị di động (iPhone 14 / iPhone SE).
- Khi kiểm định trạng thái loading skeleton và trạng thái rỗng của giỏ hàng/tìm
  kiếm.

## 2. Tham Số Đầu Vào

- `targetUrl` (bắt buộc): URL cần kiểm tra.
- `viewport` (mặc định: `'all'`): `'desktop'` (1440x900), `'mobile'` (390x844),
  hoặc `'all'`.
- `checkContrast` (mặc định: `true`): Kiểm tra tỷ lệ tương phản màu văn bản
  (chuẩn 4.5:1).
- `checkTouchTargets` (mặc định: `true`): Kiểm tra vùng bấm cảm ứng (tối thiểu
  48x48px hoặc 44x44px).
- `checkLayoutShift` (mặc định: `true`): Phát hiện thanh cuộn ngang ngoài ý
  muốn.
- `minTouchTargetPx` (mặc định: `48`): Ngưỡng diện tích bấm tối thiểu trên
  mobile.
- `screenshot` (mặc định: `false`): Chụp ảnh màn hình đối chuẩn.

## 3. Quy Trình Thực Thi Dành Cho Agent

1. **Thiết lập Viewport**:
   - Sử dụng Playwright hoặc Chrome DevTools gọi `emulate` với cấu hình Mobile:
     `width: 390, height: 844, isMobile: true, hasTouch: true`.
   - Hoặc chạy qua CLI audit:
     ```bash
     node tools/storefront-audit/bin/audit-cli.mjs uiux --url "${targetUrl}" --viewport mobile
     ```
2. **Kiểm tra Lỗi Tràn Chiều Ngang**:
   - Thực thi script:
     `document.documentElement.scrollWidth > window.innerWidth`.
   - Nếu `true`: Liệt kê các phần tử có `rect.right > window.innerWidth`.
3. **Quét Tap Targets Nhỏ Hơn 44px/48px**:
   - Quét toàn bộ `button, a, input, select, [role="button"]`.
   - Đếm số phần tử có `width < 44 || height < 44`.
4. **Kiểm tra Độ Tương Phản Màu WCAG 2.1 AA**:
   - Đo tỷ lệ tương phản giữa màu chữ và màu nền: Chữ thường bắt buộc >= 4.5:1,
     chữ lớn >= 3.0:1.
   - Chú ý các vùng nhãn giảm giá đỏ trên nền hồng (`#ee2e24` trên `#fee3e3`).
5. **Kiểm tra Alt Text & Form Labels**:
   - Phát hiện ảnh `<img>` thiếu thuộc tính `alt`.
   - Phát hiện input thiếu `<label>` hoặc `aria-label`.
6. **Kiểm tra Trạng thái Rỗng & BProgress**:
   - Kiểm tra giỏ hàng rỗng và tìm kiếm không kết quả.
   - Xác nhận chuyển trang không bị giật nháy Skeleton trắng.

## 4. Hướng Dẫn Khắc Phục Lỗi Phổ Biến

- **Vùng bấm quá nhỏ trên Mobile**: Bổ sung padding vô hình cho phần tử bấm:
  `min-h-[48px] min-w-[48px] inline-flex items-center justify-center`.
- **Tương phản chữ đỏ vi phạm 4.5:1**: Đổi màu nền tag giảm giá sang trắng có
  viền đỏ hoặc điều chỉnh sắc độ đỏ đậm hơn (`#d6251c`).
- **Lỗi tràn ngang**: Kiểm tra các thẻ có class `w-screen` hoặc thiếu
  `max-w-full overflow-hidden`.
