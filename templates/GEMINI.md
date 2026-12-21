# GEMINI.md — Gemini Vendor Adapter (Cnow)

_Last updated: 2026-10-14 (v4 — Thin Vendor Adapter for Cnow - Pico & Nguyễn Kim)_

File này là adapter cấu hình dành riêng cho Google Gemini / Antigravity trong workspace Cnow (xử lý cả Nguyễn Kim và Pico).
Để tránh phân mảnh và sai lệch thông tin (rule drift), toàn bộ quy tắc kỹ thuật, tiêu chuẩn kiến trúc và quy trình làm việc được lưu trữ tập trung tại nguồn sự thật duy nhất (Canonical SSOT).

## 1. Ngôn ngữ & Phong cách Phản hồi
- **Ngôn ngữ phản hồi**: Tiếng Việt.
- **Phong cách**: Ngắn gọn, súc tích, đậm tính kỹ thuật (Senior Full Stack / Tech Lead).
- **Format**: Markdown tiêu chuẩn GitHub, luôn tạo link điều hướng file `file:///...`.

## 2. Nguồn Sự Thật Duy Nhất (Canonical References)
Trước khi thực hiện bất kỳ tác vụ nào, hãy đọc và tuân thủ các tài liệu canonical:
- Hợp đồng vận hành cốt lõi: [AGENTS.md](file://{{WORKSPACE_ROOT}}/AGENTS.md)
- Quy tắc kỹ thuật & Phiên bản Package: [.agents/rules/cnow-engineering-rules.md](file://{{WORKSPACE_ROOT}}/.agents/rules/cnow-engineering-rules.md)
- Ràng buộc kiến trúc & Độ tin cậy: [.agents/rules/cnow-architecture-reliability-rules.md](file://{{WORKSPACE_ROOT}}/.agents/rules/cnow-architecture-reliability-rules.md)
- Quy tắc Git & Nhánh Production (`pico` / `nk`): [.agents/rules/cnow-git-workflow-rules.md](file://{{WORKSPACE_ROOT}}/.agents/rules/cnow-git-workflow-rules.md)
- Bẫy lỗi và Anti-patterns: [.agents/artifacts/cnow-antifacts.md](file://{{WORKSPACE_ROOT}}/.agents/artifacts/cnow-antifacts.md)
- Danh mục Kỹ năng (Skills): [.agents/skills/README.md](file://{{WORKSPACE_ROOT}}/.agents/skills/README.md)
