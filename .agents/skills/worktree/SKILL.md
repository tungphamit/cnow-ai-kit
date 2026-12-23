---
name: worktree
description: "Tạo không gian làm việc Git Worktree cô lập theo chuẩn nhánh Jira và nhánh production Cnow (pico/nk/main), hỗ trợ đa repo, kiểm tra local commits và tránh lỗi Zsh PATH."
upstream_source: "obra/superpowers@v7.1.0 (using-git-worktrees)"
version: "7.1.0-cnow"
---

# Git Worktree Cô Lập Cho Đa Repo Cnow (v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Quy ước Nhánh Gốc Production Cnow (Bắt buộc)
- `core`, `ecom-admin`, 11 microservices `ecom-*`, `ecom-*-web`: tách nhánh từ **`pico`**.
- `nk-desktop-web`, `nk-mobile-web`: tách nhánh từ **`nk`**.
- `cnow-web`, `ecom-env-web`: tách nhánh từ **`main`**.
- **CẤM TUYỆT ĐỐI** tách nhánh `feat/*`, `fix/*`, `epic/*` từ `dev` hoặc `uat` (gây ô nhiễm lịch sử commit).

## 2. Kiểm tra An toàn Trước Khi Tạo Worktree (Cải tiến v7.1.0)
1. **Kiểm tra `.gitignore` đúng thư mục đích**: Xác nhận `.worktrees/` đã được gitignore trước khi tạo.
2. **Kiểm tra Local Commits & Lịch sử Phân kỳ**: Nếu nhánh gốc local đang có commit mới hơn remote, **không** dùng `origin/<base>` làm mất commit local; nếu local và remote phân kỳ (diverged), hỏi rõ người dùng chọn mốc nào trước khi tạo.
3. **An toàn Zsh trên macOS**: **CẤM đặt tên biến shell là `path`** (trong Zsh, `path` liên kết trực tiếp với `$PATH` sẽ làm hỏng lệnh `git`!). Luôn dùng `WT_DIR`.
4. **Kế hoạch Đa Repo (Multi-Repo Cnow)**: Khi một ticket `IO-XXXX` chạm nhiều repo (VD: `core` + `ecom-finance` + `ecom-admin`), tạo **1 worktree trên mỗi repo** trong `.worktrees/IO-XXXX/<repo>` với **cùng tên nhánh** `feat/IO-XXXX-<slug>`.

## 3. Lệnh chuẩn tạo Worktree
```bash
WT_DIR=".worktrees/IO-XXXX/<repo>"
git -C "<repo>" worktree add -b "feat/IO-XXXX-<slug>" "$WT_DIR" "<pico|nk|main>"
```

## 4. Khởi tạo & Xác thực Baseline
- Chỉ cài dependency đúng stack của repo (`pnpm install` cho `ecom-admin`/`cnow-web`, `npm ci` cho `ecom-*` khi cần) và chạy kiểm tra baseline (`build`/`test`) trước khi bắt đầu sửa code.
