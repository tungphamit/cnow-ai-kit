---
name: squash-branch
description: "Hướng dẫn quy trình 6 bước gộp commits cô lập an toàn (Safe Squash Protocol v4) về nhánh gốc production (pico / nk / main) cho đội ngũ >20 devs với commit message 100% Tiếng Anh."
---

# Gộp Commit Cô Lập An Toàn (Safe Squash Protocol v4)

_Last updated: 2026-11-25 (v2 — Chỉ Kích Hoạt Khi Người Dùng Yêu Cầu Gộp Commit; Mặc Định Giữ Từng Commit)_

> [!IMPORTANT]
> Chỉ dùng khi người dùng **yêu cầu rõ ràng** gộp commit trong lượt hiện tại. Mặc định giữ từng commit theo `cnow-git-workflow-rules.md` §13.

Invoke the `.agents/skills/git-branch-squash/SKILL.md` skill (Safe Squash Protocol v4) and follow it exactly as presented to you:

1. **Xác định nhánh gốc production**: `origin/pico` (`core`, `ecom-*`), `origin/nk` (`nk-*`), hoặc `origin/main` (`cnow-web`, `ecom-env-web`).
2. **Bước kiểm toán chống nhiễm nhánh (Contamination Audit - BẮT BUỘC)**: Chạy `git log origin/<prod>..HEAD --format="%an" | sort -u` và `git log origin/<prod>..HEAD --merges --oneline`. Nếu nhánh đã trót merge `dev`/`uat` hoặc chứa commit của dev khác ngoài ticket, **DỪNG NGAY `reset --soft`** và chuyển sang **Playbook Khử Nhiễm Nhánh (`checkout -B` + `cherry-pick`)** trong `SKILL.md`.
3. **Đồng bộ gốc chống xóa ngầm (Anti-Silent-Revert)**: Bắt buộc chạy `git rebase origin/<prod>` (hoặc `git merge origin/<prod>`) **TRƯỚC KHI** chạy `git reset --soft origin/<prod>`, sau đó kiểm tra lại `git diff --cached --stat`.
4. **Ngôn ngữ Commit**: Bắt buộc **100% Tiếng Anh** theo chuẩn `<ID task> <type>: <short description in English>` ($\le 72$ ký tự).
5. **Cổng phê duyệt an toàn**: Tuyệt đối KHÔNG tự động chạy `git commit` hoặc `git push --force-with-lease` khi chưa có sự xác nhận rõ ràng của người dùng trong lượt hội thoại hiện tại.
