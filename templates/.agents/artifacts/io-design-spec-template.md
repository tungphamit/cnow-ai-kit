# [IO-XXXX] Design Spec & UI/UX Handoff — <Tên màn hình/tính năng>

- **Jira**: `IO-XXXX` | **PRD**: `IO-XXXX-prd.md`
- **UI/UX Designer**: `<Tên>` | **Figma / Stitch Link**: `<URL>`

## 1. Phạm vi giao diện & Breakpoints
- **Nền tảng**: `[ ] ecom-admin (Ng-Zorro 18)` | `[ ] cnow-web (Pico/NK)` | `[ ] WMS Web`
- **Breakpoints**: Desktop `1440px`, Tablet `768px`, Mobile `375px / 390px`

## 2. Mapping Component & Design Tokens
| Thành phần UI | Component chuẩn (Ng-Zorro / Tailwind) | Token màu / Typography / Spacing |
| :--- | :--- | :--- |
| Form tạo/sửa | `nz-drawer` 720px | ... |

## 3. Đặc tả 5 Trạng thái Giao diện
- **Default**: ...
- **Empty**: Thông điệp + CTA ...
- **Loading**: Skeleton / spinner (không gây CLS)
- **Error**: Nội dung lỗi tiếng Việt + nút thử lại
- **Permission Denied**: Ẩn nút / disable kèm tooltip

## 4. Checklist Accessibility & Mobile-First
- [ ] Tương phản chữ $\ge 4.5:1$ (WCAG 2.1 AA)
- [ ] Tap target Mobile $\ge 44\text{x}44\text{px}$, không tràn ngang
- [ ] Ảnh có `alt`, form có `label` & validate inline
