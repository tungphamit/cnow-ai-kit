# UI/UX Design Spec — {{TICKET_ID}}

- **Ticket**: `{{TICKET_ID}}` · **Owner**: UI/UX · **Link Mockup / Figma / Stitch**: ...

## 1. Luồng màn hình & Bố cục (Responsive Mobile-First)
- Desktop / Tablet / Mobile breakpoints & layout constraints.

## 2. Ma trận 5 Trạng thái UI Bắt buộc
| Trạng thái | Hành vi hiển thị & Copy |
| :--- | :--- |
| **Empty** | ... |
| **Loading** | Skeleton / spinner ổn định không gây CLS |
| **Success** | ... |
| **Error** | Inline validation + hướng xử lý cho người dùng |
| **Disabled / Read-only** | Lý do khóa (tooltip / banner) |

## 3. Accessibility (WCAG 2.1 AA) & Tokens
- Tương phản màu $\ge 4.5:1$, tap target $\ge 44\times44\text{px}$, điều hướng bàn phím, semantic HTML & `alt`.
