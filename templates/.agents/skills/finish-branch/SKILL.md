---
name: finish-branch
description: "Quy trình hoàn tất nhánh phát triển: xác thực build/test, dọn worktree an toàn (superpowers v7.1.0), phản tư bài học Harness²/retro và chuẩn bị nhánh sạch trước khi mở MR."
---

# Hoàn Tất Nhánh Phát Triển & Phản Tư Bài Học (Superpowers v7.1.0 + Harness²)

_Last updated: 2026-12-23 (v3 — Tích hợp `obra/superpowers@v7.1.0` Safer Worktree Cleanup, Deferred Findings & `/retro`)_

Đọc và tuân thủ `.agents/skills/git-branch-squash/SKILL.md`:

1. **Cổng Xác thực Kỹ thuật (`Iron Law of Verification`)**:
   - Đảm bảo 100% repo bị ảnh hưởng đã chạy `build`, `test` và các closing checks (`tsc --noUnusedLocals` cho NestJS, `npx eslint <changed-ts>` cho `ecom-admin`) thành công (`exit 0`).
2. **Phản tư Đệ quy Cấp Hệ thống (`Harness² Reflection` & `/retro`)**:
   - Nếu nhánh phát triển thuộc diện **hotfix P0/P1, xử lý sự cố dòng tiền/thanh toán, lỗi concurrency/cache, tối ưu hiệu năng đa repo (`>2` repos)** hoặc thiết lập quy tắc kiến trúc mới, **bắt buộc đề xuất/chạy `/learn`** (`.agents/skills/learn/SKILL.md`) hoặc `/retro` (`.agents/skills/retro/SKILL.md`) để cập nhật bài học (`cue`, `lesson`, `evidence`) vào `.agents/library/<domain>/` và chạy `bash .agents/scripts/check-governance.sh`.
3. **Chuẩn bị Nhánh Sạch, Dọn Worktree An Toàn & Mô tả MR (`superpowers v7.1.0`)**:
   - Thực hiện kiểm toán chống nhiễm nhánh (Contamination Audit) và đồng bộ nhánh gốc production (`origin/pico`, `origin/nk`, hoặc `origin/main`); **không squash** trừ khi người dùng yêu cầu (khi đó dùng `.agents/skills/squash-branch/SKILL.md`).
   - **Safer Worktree Cleanup (`superpowers v7.1.0`)**: Trước khi xóa bất kỳ worktree nào, bắt buộc kiểm tra file chưa commit, file untracked, và cả thư mục git-ignored như `docs/plans/`, `scratch/`, ghi chú brainstorm; liệt kê rõ danh sách file có nguy cơ mất và **hỏi xác nhận người dùng** — nếu người dùng chưa trả lời thì giữ nguyên worktree.
   - Đưa đầy đủ **deferred findings / open risks** vào mô tả MR/PR (vì git history không lưu lại).
   - **Tuyệt đối không tự động commit/push** khi chưa có sự đồng ý rõ ràng của người dùng.
