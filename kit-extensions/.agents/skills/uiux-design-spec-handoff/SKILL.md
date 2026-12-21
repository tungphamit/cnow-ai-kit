---
name: uiux-design-spec-handoff
description: "Chuẩn hóa Design Spec, Design Tokens, Responsive Desktop/Mobile, trạng thái Empty/Loading/Error và Accessibility WCAG 2.1 AA bàn giao từ UI/UX sang Frontend Cnow."
upstream_source: "nextlevelbuilder/ui-ux-pro-max + addyosmani/agent-skills"
version: "2.0.0"
role: "uiux"
---

# UI/UX Design Spec & Frontend Handoff (Cnow)

_Last updated: 2026-12-21 (v2.0.0 — Distilled & Adapted from ui-ux-pro-max + Web Quality)_

## 1. Khi nào kích hoạt
- Khi UI/UX Designer thiết kế màn hình mới hoặc chỉnh sửa giao diện cho **Admin Portal** (`ecom-admin` — Angular 19 + Ng-Zorro 18 + Tailwind) hoặc **Storefront** (`cnow-web`, Pico, Nguyễn Kim — Next.js + Tailwind), chuẩn bị bàn giao cho Frontend Dev & QC.

## 2. Chuẩn bàn giao `IO-XXXX-design-spec.md`
Dùng template `.agents/artifacts/io-design-spec-template.md`, bắt buộc đủ 5 phần:
1. **Figma / Stitch Reference**: Link frame chính xác theo từng màn hình & breakpoint (Desktop 1440px, Tablet 768px, Mobile 375px/390px).
2. **Design System Mapping**:
   - **Admin Portal (`ecom-admin`)**: Ưu tiên component Ng-Zorro 18 (Drawer Form 720px, Table Sticky Action, Modal xác nhận thao tác rủi ro), không vẽ custom CSS phá chuẩn hệ thống.
   - **Storefront (Pico / Nguyễn Kim)**: Chỉ rõ biến theme theo thương hiệu (màu chủ đạo, typography, spacing tokens).
3. **5 Trạng thái Giao diện bắt buộc**: `Default` (có dữ liệu), `Empty` (chưa có dữ liệu), `Loading` (skeleton/spinner, không nhảy layout CLS), `Error` (thông báo tiếng Việt rõ hành động khắc phục), `Permission Denied` (ẩn/disable theo RBAC).
4. **Accessibility & Mobile-First Checklist**:
   - Tỷ lệ tương phản màu $\ge 4.5:1$ (WCAG 2.1 AA).
   - Vùng chạm Mobile (tap target) tối thiểu `44x44px` / `48x48px`, không tràn ngang (`overflow-x`).
   - Toàn bộ ảnh có `alt`, form có `label` và focus state rõ ràng.
5. **Micro-interactions & Validation**: Quy tắc validate inline, disable nút khi đang submit (chống double-click).
