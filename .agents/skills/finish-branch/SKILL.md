---
name: finish-branch
description: "Hoàn tất nhánh phát triển an toàn: xác thực build/test, bảo vệ tuyệt đối file chưa commit trước khi dọn worktree, chuyển deferred findings vào MR/Handoff và phản tư bài học Harness²."
upstream_source: "obra/superpowers@v7.1.0 (finishing-a-development-branch)"
version: "7.1.0-cnow"
---

# Finishing a Development Branch (Cnow Edition — v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Nguyên tắc Bất khả xâm phạm (Cải tiến v7.1.0)
> **File chưa commit KHÔNG thuộc quyền xóa của AI.**
- Mọi file xuất hiện trong `git status --porcelain -uall` hoặc thư mục nháp chưa lưu (`scratch/`, `.superpowers/sdd`, `.superpowers/brainstorm`) chỉ tồn tại duy nhất ở worktree này.
- **CẤM** tự ý `rm`, `git clean`, `git stash`, `git checkout -- .`, hay `git worktree remove --force` khi chưa được người dùng chỉ định rõ cho từng file đó. Nếu người dùng chưa trả lời → **giữ nguyên worktree**.

## 2. Quy trình 5 Bước Bắt buộc
1. **Xác thực Build & Test (Iron Law of Verification)**:
   - Chạy `pnpm run build` / `npm run build` / `nest build` và unit test trên mọi repo bị thay đổi; với `ecom-admin` chạy thêm `npx eslint <changed-ts-files>`.
   - Nếu FAIL → dừng lại báo lỗi chi tiết, chưa trình menu hoàn tất.
2. **Kiểm tra Môi trường & File có rủi ro mất**:
   - Kiểm tra xem đang ở normal repo hay worktree (`git rev-parse --git-dir` vs `--git-common-dir`), và liệt kê toàn bộ file chưa commit (`git status --porcelain -uall`).
   - Xác nhận đúng nhánh gốc production Cnow (`pico` / `nk` / `main`) — **không bao giờ tự động commit/push khi chưa có lệnh rõ ràng**.
3. **Chuyển Deferred Findings vào Handoff / MR**:
   - Mọi cảnh báo/rủi ro tồn dư từ bước review phải ghi rõ vào mục *Open Risks* trong `IO-XXXX-handoff.md` hoặc mô tả Merge Request (không để trôi mất trong chat).
4. **Phản tư Bài học Harness²**:
   - Nếu phát hiện bẫy mới đáng giá, đề xuất ghi nhận `cue / lesson / evidence` vào `.agents/library/<domain>/` (hoặc `cnow-ai-kit contribute`).
5. **Trình bày đúng 3 lựa chọn cho người dùng**:
   1. Giữ nguyên nhánh & worktree hiện tại để tự xử lý / review thêm.
   2. Commit (message 100% Tiếng Anh `<ID> <type>: <description>`) & đẩy nhánh để mở MR trên GitLab.
   3. Chạy quy trình Safe Squash (`squash-branch`) trước khi mở MR về `pico` / `nk` / `main`.
