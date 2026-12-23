---
trigger: model_decision
description: Kích hoạt khi workspace có chỉ mục CodeGraph (.codegraph/) để ưu tiên dùng codegraph_explore hoặc CLI codegraph trước khi grep/đọc nhiều file thô.
---

# CodeGraph — Code Intelligence & Impact Graph Rule

_Last updated: 2026-12-23 (v3.2 — Project-Agnostic CodeGraph Navigation)_

Áp dụng khi workspace hiện tại đã khởi tạo chỉ mục `.codegraph/codegraph.db`:
- **Ưu tiên 1 lượt thay vì grep tràn lan**: Với câu hỏi về luồng xử lý, kiến trúc, caller/callee hoặc phạm vi ảnh hưởng (blast radius), ưu tiên gọi MCP tool **`codegraph_explore`** (chỉ 1 tool duy nhất, trả sẵn source code gốc + call paths + blast radius).
- **Subagent & CLI**: Khi chạy trong subagent không có MCP, dùng CLI `codegraph explore "<query>"`, `codegraph impact <symbol>`, `codegraph callers <symbol>` hoặc `codegraph node <symbol>`.
- **Đồng bộ & lọc nhiễu**: MCP server tự đồng bộ nền khi file thay đổi; khi dùng CLI sau đợt sửa lớn có thể chạy `codegraph sync`. Nếu workspace có thư mục vendor/thử nghiệm/worktrees lớn, khai báo loại trừ trong `codegraph.json` (`"exclude": [...]`).
- **Bảo mật & quyền riêng tư**: Luôn giữ cờ `--no-telemetry` trong cấu hình MCP và tắt telemetry (`codegraph telemetry off`) trên dự án doanh nghiệp.
