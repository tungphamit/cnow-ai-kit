---
trigger: model_decision
description: "Quy trình Git Worktree, đặt tên nhánh, Safe Squash, bảo vệ nhánh production và chuẩn commit message."
---

# Quy Trình Git & Quản Trị Nhánh An Toàn (Global Git Workflow)

_Last updated: 2026-12-24 (v3.1 — Pre-Push Code Review Gate, 3-Dot Diff Release Guard & Golive Handoff Template)_

## 1. Nguyên Tắc Bất Biến
- **KHÔNG BAO GIỜ tự động `git commit`, `git push`, `git reset --hard` hoặc xóa nhánh/worktree** khi người dùng chưa đồng ý rõ ràng.
- **Pre-Push Code Review Gate (BẮT BUỘC)**: Trước mọi lần `git push`, bắt buộc đã chạy `code-review` (5 chiều + **User-Reported Regression Guard** trong `.agents/rules/code-review.md`) trên diff mới nhất kể từ lần sửa code cuối cùng.
- Luôn xác định nhánh gốc production/integration từ `.agents/workspace/workspace-profile.md` (hoặc kiểm tra `git symbolic-ref refs/remotes/origin/HEAD` — thường là `main`, `master`, hoặc nhánh release riêng của từng repo).
- **Cấm code trực tiếp lên nhánh gốc production (`main`/`master`/release)**: luôn tạo nhánh tính năng riêng hoặc **Git Worktree cô lập** (`.worktrees/<ticket-or-slug>/`).

## 2. Quy Ước Nhánh & Commit
- Tên nhánh rõ ràng theo quy ước dự án: `<type>/<owner>/<ticket-id>-<short-slug>` hoặc `<type>/<ticket-id>-<short-slug>` (ví dụ `feat/PROJ-101-user-profile`, `fix/PROJ-205-retry-lock`).
- **Atomic Multi-Commit Delivery (Mặc định)**: Giữ từng commit rõ nghĩa, tự build được, không tự ý squash trừ khi người dùng yêu cầu (khi đó chạy kiểm toán chống nhiễm nhánh trước).
- **Commit Message tiếng Anh rõ ràng, thể mệnh lệnh ($\le 72$ ký tự tiêu đề)**: `<type>: <description>` hoặc `<ticket-id> <type>: <description>` theo đúng quy ước dự án trong `workspace-profile.md` (`feat`, `fix`, `hotfix`, `refactor`, `perf`, `test`, `docs`, `chore`).

## 3. Chống Nhiễm Nhánh (Contamination Audit) & Dọn Worktree An Toàn
- Trước khi merge MR/PR hoặc squash: kiểm tra `git log origin/<base>..HEAD` đảm bảo không mang nhầm commit ngoại lai từ nhánh staging/dev/uat hoặc commit ngoài phạm vi task.
- Không đẩy lực (`--force`); chỉ dùng `--force-with-lease` sau khi người dùng xác nhận rõ ràng trên nhánh cá nhân.
- **Safer Worktree Cleanup**: Trước khi xóa bất kỳ worktree nào, kiểm tra đầy đủ file chưa commit, file untracked, và cả thư mục bị git-ignore (`docs/plans/`, `scratch/`, ghi chú); liệt kê rõ danh sách file có nguy cơ mất và chờ người dùng xác nhận — nếu chưa xác nhận thì giữ nguyên worktree.
- Đưa đầy đủ **deferred findings / open risks** vào mô tả PR/MR (vì git history không lưu lại).

## 4. Cổng Chuẩn Bị PR/MR Golive & Mẫu Tin Nhắn Bàn Giao
- **Cổng 3-dot diff trước khi mở PR/MR release**: Chạy `git diff --stat origin/<base>...origin/<branch>` trên từng repo; bỏ qua repo có 0 dòng thay đổi (đã có sẵn trên `<base>`) để không mở PR/MR rỗng.
- **Mẫu Tin Nhắn Bàn Giao Golive (Bắt buộc khi chuẩn bị PR/MR golive hoặc merge nhánh release)**: Tự động rà soát diff phân quyền (RBAC/Guard/Permissions) và xuất sẵn tin nhắn copy-paste gồm đủ 4 mục:
  1. **Nội dung golive**: mã ticket + tóm tắt thay đổi nghiệp vụ chính.
  2. **Danh sách Repo & MR/PR** (theo đúng thứ tự merge, kèm link).
  3. **Phân quyền (RBAC)**: Có thêm quyền mới không (`Không` / `Có`); nếu có liệt kê rõ bảng `Feature | Mã quyền | Chức năng tương ứng`, nếu không nêu rõ tái sử dụng quyền sẵn có nào.
  4. **Lưu ý triển khai**: biến môi trường, migration/index DB, cron job, thứ tự deploy (nếu có).
