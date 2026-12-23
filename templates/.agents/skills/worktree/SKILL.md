---
name: worktree
description: "Tạo không gian làm việc Git Worktree cô lập theo nhánh gốc của dự án (.agents/workspace/workspace-profile.md) để phát triển tính năng an toàn."
---

# Tạo Git Worktree Cô Lập (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Dynamic Base Branch from Workspace Profile)_

Đọc và tuân thủ `.agents/rules/git-workflow.md`:
1. Xác định nhánh gốc (`baseBranch`) của repository đích từ `.agents/workspace/workspace-profile.md` (hoặc `git symbolic-ref --short refs/remotes/origin/HEAD`).
2. Xác nhận thư mục `.worktrees/` đã nằm trong `.gitignore` (hoặc `.git/info/exclude`) trước khi tạo.
3. Chạy `git fetch origin` và tạo worktree mới cô lập:
   ```bash
   git worktree add -b <type>/<ticket-id>-<slug> .worktrees/<ticket-id>/<repo-name> origin/<baseBranch>
   ```
4. Không ghi đè biến `path` trong Zsh (tránh làm hỏng `$PATH`). Kiểm tra `git status -sb` sạch trước khi bắt đầu code.
5. Nếu dự án dùng Next.js `output: 'standalone'` với symlink `node_modules` trong worktree, luôn chạy `rm -rf .next` trước và sau `build` để tránh xóa xuyên qua symlink vào `node_modules` của repo gốc.
