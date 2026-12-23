# Quy Trình Git & Quản Trị Nhánh An Toàn (Global Git Workflow)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Git Governance & Safe Worktree Cleanup)_

## 1. Nguyên Tắc Bất Biến
- **KHÔNG BAO GIỜ tự động `git commit`, `git push`, `git reset --hard` hoặc xóa nhánh/worktree** khi người dùng chưa đồng ý rõ ràng.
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
