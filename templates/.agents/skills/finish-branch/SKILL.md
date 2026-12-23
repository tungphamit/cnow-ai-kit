---
name: finish-branch
description: "Quy trình hoàn tất nhánh phát triển: xác thực build/test, dọn worktree an toàn (superpowers v7.1.0), phản tư bài học Harness²/retro và chuẩn bị nhánh sạch trước khi mở PR/MR."
---

# Hoàn Tất Nhánh Phát Triển & Phản Tư Bài Học

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Branch Finish & Safer Worktree Cleanup)_

Đọc và tuân thủ `.agents/rules/git-workflow.md` và `.agents/skills/git-branch-squash/SKILL.md`:

1. **Cổng Xác thực Kỹ thuật (`Iron Law of Verification`)**:
   - Đảm bảo 100% module/repo bị ảnh hưởng đã chạy `build`, `typecheck`, `lint` và `test` theo `.agents/workspace/workspace-profile.md` thành công (`exit 0`).
2. **Phản tư Hệ thống (`Harness² Reflection` & `/retro`)**:
   - Nếu nhánh vừa xử lý hotfix P0/P1, sự cố concurrency/cache/thanh toán, tối ưu hiệu năng lớn hoặc thiết lập quy tắc kiến trúc mới, đề xuất chạy `/learn` hoặc `/retro` để lưu bài học vào `.agents/library/<domain>/` và chạy `bash .agents/scripts/check-governance.sh`.
3. **Chuẩn bị Nhánh Sạch, Safer Worktree Cleanup & PR/MR**:
   - Thực hiện Contamination Audit và đồng bộ nhánh gốc phát hiện trong `.agents/workspace/workspace-profile.md` (`origin/<default-branch>`); **không squash** trừ khi người dùng yêu cầu.
   - **Safer Worktree Cleanup**: Trước khi xóa worktree, kiểm tra file chưa commit, untracked và cả thư mục git-ignored (`docs/plans/`, `scratch/`, ghi chú); liệt kê rõ danh sách file có nguy cơ mất và **chờ người dùng xác nhận** — nếu chưa xác nhận thì giữ nguyên worktree.
   - Đưa đầy đủ **deferred findings / open risks** vào mô tả PR/MR. **Tuyệt đối không tự động commit/push** khi chưa được đồng ý.
