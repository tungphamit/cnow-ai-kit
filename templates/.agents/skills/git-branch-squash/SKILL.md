---
name: git-branch-squash
description: "Master Skill Quản Trị Git & Nhánh: Git Worktree cô lập, bảo vệ nhánh production, Atomic Multi-Commit Delivery, Contamination Audit, Playbook khử nhiễm nhánh bẩn và Safe Squash khi được yêu cầu."
---

# Master Skill Quản Trị Git, Worktree & Nhánh Sạch (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Git Workflow Master Skill)_

## 1. Quy Tắc Bất Biến
- **Không bao giờ** tự ý chạy `git commit`, `git push`, `git reset --hard` hoặc xóa nhánh/worktree khi chưa có sự đồng ý tường minh của người dùng.
- Lấy nhánh gốc chính xác của từng repo từ `.agents/workspace/workspace-profile.md` (hoặc `origin/HEAD`). Luôn phát triển trên nhánh tính năng riêng hoặc Git Worktree `.worktrees/<ticket>/`.

## 2. Atomic Multi-Commit & Contamination Audit
- Mặc định giữ các commit nhỏ có nghĩa, mỗi commit biên dịch được, thông điệp tiếng Anh thể mệnh lệnh ($\le 72$ ký tự).
- Trước khi mở PR/MR hoặc squash theo yêu cầu, luôn kiểm tra `git log origin/<baseBranch>..HEAD` và `git diff --stat origin/<baseBranch>...HEAD`.
- **Playbook khử nhiễm nhánh bẩn** (khi nhánh lỡ merge nhầm nhánh staging/dev): Tạo nhánh mới sạch từ `origin/<baseBranch>` và `git cherry-pick` đích danh đúng các commit thuộc task, sau đó verify build/test từ đầu.

## 3. Dọn Worktree An Toàn (`Safer Worktree Cleanup`)
- Trước khi gọi `git worktree remove`, luôn kiểm tra `git status --ignored -s` để phát hiện file chưa commit, untracked, `docs/plans/` hoặc `scratch/`; liệt kê rõ và hỏi người dùng trước khi xóa.
