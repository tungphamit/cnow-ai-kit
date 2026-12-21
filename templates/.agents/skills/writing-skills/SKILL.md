---
name: writing-skills
description: "Hướng dẫn tạo mới, nâng cấp và kiểm định chuẩn SKILL.md cho cnow-ai-kit: tuân thủ Progressive Disclosure, giới hạn < 20,000 bytes cho Claude Code compaction và chuẩn YAML cho Gemini Antigravity."
upstream_source: "obra/superpowers@v7.1.0 (writing-skills)"
version: "7.1.0-cnow"
---

# Writing Skills Cho Cnow AI Kit (v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Ràng buộc Kích thước & Định dạng (Cải tiến v7.1.0)
- **Skill nạp lúc khởi động**: Giữ `< 500 từ` để tiết kiệm ngân sách Always-On ($\le 24,000$ chars).
- **Mỗi `SKILL.md` bắt buộc `< 20,000 bytes`**: Đảm bảo **Claude Code** có thể reload trọn vẹn skill sau khi context compaction mà không bị cắt ngang. Nếu có bảng dữ liệu lớn, tách sang thư mục `references/` bên cạnh.
- **YAML Frontmatter hợp lệ cho cả Claude & Antigravity**:
  - `name`: chữ thường `kebab-case`, khớp 100% tên thư mục chứa skill.
  - `description`: $\le 1,024$ ký tự, **luôn bọc trong dấu ngoặc kép `"..."`** nếu có dấu `: ` (tránh lỗi parser YAML khiến Antigravity bỏ qua skill).
  - Khuyến nghị thêm `upstream_source`, `version`, `role`.

## 2. Checklist Trước Khi Đóng góp Skill Mới (`cnow-ai-kit contribute`)
1. Không hardcode đường dẫn cá nhân (`/Users/...`), mật khẩu hay API key; dùng `{{WORKSPACE_ROOT}}` nếu cần tham chiếu đường dẫn workspace.
2. Đăng ký trigger ngắn trong `.agents/skills/README.md` và gắn vào `profiles/<role>.json` tương ứng.
3. Chạy `bash .agents/scripts/check-governance.sh` và `npm test` (trong `cnow-ai-kit`) — bắt buộc PASS 100%.
