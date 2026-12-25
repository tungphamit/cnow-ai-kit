---
name: finish-branch
description: "Hoàn tất nhánh phát triển an toàn: xác thực build/test, gộp commit sạch (Safe Squash), dọn Git worktree và chuẩn bị PR/MR."
---

# Finish Branch & Safe Squash Protocol

Kích hoạt khi đã triển khai xong tính năng/bugfix và cần chuẩn bị nhánh sạch để mở PR/MR hoặc dọn worktree.

## Quy Trình 5 Bước An Toàn
1. **Xác thực bắt buộc**: Chạy build, typecheck, lint và test trên toàn bộ repo bị ảnh hưởng; `git status` không còn file tạm/debug.
2. **Kiểm tra nhánh gốc & phạm vi diff**: Đối chiếu `git diff <base-branch>...HEAD --stat` đảm bảo chỉ chứa thay đổi thuộc ticket, không dính commit của nhánh phát triển khác (`dev`/`uat`).
3. **Safe Squash (khi cần gộp commit trước khi mở PR/MR)**:
   - `git fetch origin` và kiểm tra trước xung đột trên nhánh tạm/backup (`git branch backup/<branch>`).
   - Gộp bằng `git reset --soft $(git merge-base HEAD origin/<base-branch>)` rồi tạo 1 commit sạch theo chuẩn dự án (`<ticket-number> <type>: <description>` tiếng Anh, thể mệnh lệnh, tiêu đề $\le 72$ ký tự — không kèm tiền tố `IO-` nếu dự án dùng phần số).
   - **Tuyệt đối không `git push --force` lên nhánh production/main** và không tự động commit/push khi người dùng chưa xác nhận.
4. **Dọn Worktree an toàn**: Chỉ chạy `git worktree remove <path>` sau khi nhánh đã được push/merge và không còn thay đổi chưa lưu.
5. **Tổng hợp PR/MR Summary**: Mô tả MR trên Git chỉ giữ **Ticket** và **Tóm tắt thay đổi** (không chèn mục boilerplate `Xác thực & Rollback`); xuất **Mẫu Tin Nhắn Bàn Giao Golive** đủ 4 mục trên chat để người dùng copy-paste.
