---
name: squash-branch
description: "Quy trình 6 bước gộp commit cô lập an toàn (Safe Squash Protocol) khi người dùng yêu cầu rõ ràng, kèm kiểm toán chống nhiễm commit ngoại lai."
---

# Gộp Commit Cô Lập An Toàn (Safe Squash Protocol)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Opt-In Safe Squash)_

> [!IMPORTANT]
> Chỉ kích hoạt khi người dùng **yêu cầu rõ ràng** gộp commit. Mặc định giữ từng commit nguyên tử rõ nghĩa (*Atomic Multi-Commit Delivery*).

Đọc và tuân thủ `.agents/skills/git-branch-squash/SKILL.md`:
1. Xác định nhánh gốc `origin/<baseBranch>` từ `.agents/workspace/workspace-profile.md`.
2. **Contamination Audit**: Chạy `git log origin/<baseBranch>..HEAD --oneline --format="%h %an %s"` — dừng ngay nếu phát hiện commit của tác giả khác hoặc merge từ nhánh staging/dev/uat.
3. Tạo nhánh backup tạm thời trước khi `git reset --soft origin/<baseBranch>` (hoặc `git rebase -i`).
4. Tạo 1 commit duy nhất với thông điệp tiếng Anh chuẩn quy ước dự án ($\le 72$ ký tự).
5. Chạy lại `build` + `test` xác nhận Exit 0.
6. Chỉ đẩy bằng `git push --force-with-lease` sau khi người dùng xác nhận rõ ràng.
