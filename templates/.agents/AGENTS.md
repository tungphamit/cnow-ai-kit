# Single-Flow Execution & Tool Guidance (Harness² c4)

- **Thực thi đơn luồng**: Tại mỗi thời điểm chỉ có 1 coding agent sửa code trên cùng phạm vi ghi; không chạy song song nhiều agent ghi đè chung 1 tập file.
- **Bàn giao từng bước**: Theo dõi tiến độ qua checklist (`docs/specs/<TICKET-ID>/` hoặc `docs/plans/task.md`), xác thực bằng lệnh build/test thực tế trước khi đánh dấu hoàn thành.
- **Ưu tiên công cụ**:
  - Có `.codegraph/` → ưu tiên `codegraph_explore` / `codegraph impact` trước khi grep rộng.
  - Phỏng vấn ngược / chọn phương án → ưu tiên popup tương tác (`ask_question` trên Antigravity, `AskUserQuestion` trên Claude Code).
  - Kiểm thử trình duyệt / UI → dùng `webapp-testing` (Playwright MCP) hoặc Chrome DevTools MCP.
- **Tải skill theo nhu cầu**: Chỉ đọc `SKILL.md` (và `references/` khi cần) cho đúng năng lực đang dùng — không nạp trước toàn bộ kho skill.
