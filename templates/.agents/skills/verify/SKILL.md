---
name: verify
description: "Xác thực bằng chứng biên dịch, kiểm thử, lint và kiểm toán bề mặt Harness² (Iron Law of Verification) trước khi tuyên bố hoàn thành."
---

# Cổng Xác Thực Bằng Chứng (Iron Law of Verification + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Evidence-Before-Claims Verification)_

Đọc `.agents/workspace/workspace-profile.md` để lấy đúng các lệnh xác thực của từng repo/package trong workspace hiện tại:

1. **Xác thực Biên dịch, Typecheck, Lint & Kiểm thử trên 100% Module/Repo Bị Ảnh Hưởng**:
   - Chạy thực tế từng lệnh tương ứng của dự án (`build`, `typecheck` / `tsc --noEmit --noUnusedLocals --noUnusedParameters`, `eslint` / linter trên file thay đổi, `test` unit/integration) và quan sát **Exit Code 0**.
   - **Cảnh giác bẫy bundler bỏ qua lint**: Không mặc định `build` đã chạy ESLint/linter; luôn chạy linter đích danh trên các file thay đổi (tránh lệnh `--fix` toàn repo ngoài phạm vi).
   - **Cảnh giác bẫy test runner bỏ qua unused locals**: Sau khi refactor, luôn chạy strict typecheck của ngôn ngữ/compiler.
2. **Xác thực Quản trị & Bề mặt Harness² (`c1..c8`)** *(khi chạm `.agents/` hoặc `AGENTS.md`)*:
   - Chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh` xác nhận `0` lỗi và ngân sách Always-On $\le 24,000$ chars.
3. **Báo Cáo Bàn Giao 5 Mục**:
   - Cập nhật trạng thái hoàn tất vào `docs/plans/task.md` và báo cáo đủ 5 mục: *What changed, Why, Contract impact, Validation evidence (kèm lệnh & Exit Code thực tế), Open risks*.
