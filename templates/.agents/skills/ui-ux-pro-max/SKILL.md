---
name: ui-ux-pro-max
description: "Thiết kế UI, Design Tokens, WCAG 2.1 AA & Mobile-First bằng dữ liệu tra cứu offline (palettes, font pairings, UX guidelines) kết hợp Figma, Stitch & DevTools MCP."
---

# UI/UX Design Intelligence (Offline Reference + MCP Workflow)

Kích hoạt khi thiết kế màn hình mới, chuẩn hóa Design System, chọn bảng màu/font chữ hoặc kiểm định UX/Accessibility cho Web, Mobile Web, Admin Portal.

## 1. Tra Cứu Dữ Liệu Offline Tinh Tuyển (`references/`)
Trước khi tự chọn màu sắc, font chữ hoặc bố cục theo cảm tính, tra cứu trực tiếp 4 bảng dữ liệu đã đóng gói sẵn trong thư mục `references/`:
- `references/ui-reasoning.csv`: ánh xạ ngành nghề / loại sản phẩm → phong cách UI, bố cục và ưu tiên thị giác.
- `references/colors.csv`: 192 bảng màu theo sản phẩm (primary, secondary, CTA, background, text, border) đạt độ tương phản chuẩn.
- `references/typography.csv`: 74 cặp font chữ (heading + body) kèm tone thiết kế và link Google Fonts.
- `references/ux-guidelines.csv`: 119 quy tắc UX & anti-pattern thực chiến (điều hướng, biểu mẫu, bảng dữ liệu, mobile touch, feedback).

## 2. Kết Hợp Trực Tiếp Với Hệ Sinh Thái MCP
1. **Figma MCP** (`get_design_context`, `get_variable_defs`, `get_screenshot`): trích xuất token màu/spacing/typography thực tế từ file Figma trước khi code để tránh lệch design.
2. **Stitch MCP** (`stitch::generate-design`): dựng mockup nhanh và kiểm duyệt bố cục trước khi triển khai các màn hình phức tạp.
3. **Chrome DevTools MCP** (`lighthouse_audit`, `take_screenshot`, `get_css_styles`): đo trực tiếp độ tương phản WCAG 2.1 AA ($\ge 4.5:1$), `CLS < 0.1`, phát hiện tràn ngang ở `375px`/`390px` và `1440px`, kiểm tra tap target $\ge 44\times44\text{px}$.

## 3. Ranh Giới Chất Lượng Bắt Buộc Kiểm Chứng
- **Đủ 5 trạng thái UI**: `Empty` (có CTA tiếp theo), `Loading` (skeleton giữ khung chống nhảy layout), `Success`, `Error` (có nút thử lại), `Disabled/Submitting` (chống double-submit).
- **Layout Stability**: khai báo kích thước/aspect-ratio cho media, `min-width: 0` cho flex/grid item chứa text dài, khóa cuộn nền + hỗ trợ phím `Esc` cho modal/drawer.
- **Tài liệu bàn giao**: dùng `uiux-design-spec-handoff` để xuất bảng Design Tokens & trạng thái rõ ràng sang Dev/QC.
