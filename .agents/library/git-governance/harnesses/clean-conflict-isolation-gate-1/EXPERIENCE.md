# clean-conflict-isolation-gate-1

- adopted: `agg1` (run `cnow-oc-agg1/clean-conflict-isolation-gate-1/agg1`)
- components: 1 rules, 1 skills, 1 hooks, 1 test suite; 0 always-on chars added

## Why this was chosen
Dual-layer DOM + INV protection ensuring clean production-based feature branches (`pico`/`nk`/`main`), isolated conflict resolution on `dev`/`uat` worktrees or `merge/*` bridge branches, and mandatory Human-in-the-Loop approval before resolving any Git conflict.

## What each edit did
component: .agents/scripts/agy-hook-guard.py, .agents/hooks/hooks.json, .agents/rules/cnow-git-workflow-rules.md, .agents/skills/git-branch-squash/SKILL.md
candidates: inv1, dom1
change: implemented stateful HEAD branch detection in `agy-hook-guard.py` (blocking `merge|pull|rebase dev|uat` onto clean branches and blocking `feat/*|fix/*|epic/*` creation from `dev|uat` while allowing operations on `dev`, `uat`, and `merge/*` bridge branches), paired with non-destructive `git merge-tree` conflict probe and Universal Conflict Approval Gate in rules/skills.
observed: passed 11/11 automated unit tests in `.agents/tests/test-agy-hook-guard.py` with zero false-positives on legitimate `dev`/`uat`/`merge/*` worktrees and `0 chars` added to Always-On `AGENTS.md`.
verdict: helped

## Transferable lesson
- **cue**: Khi tạo nhánh tính năng mới, đồng bộ code từ `pico`/`nk`/`main`, hoặc gộp nhánh sang `dev`/`uat` gặp xung đột (merge conflict) trên bất kỳ repository nào của Cnow
- **lesson**: (1) Luôn tách nhánh `feat/*`/`fix/*`/`epic/*` trực tiếp từ nhánh production (`origin/pico`, `origin/nk`, `origin/main`) để giữ nhánh chính và nhánh chức năng sạch 100%; (2) Mọi conflict với `dev` hoặc `uat` tuyệt đối không sửa trên nhánh chức năng — chỉ được xử lý trên worktree tạm của `dev`/`uat` hoặc tạo nhánh trung gian `merge/tungpt/<jira-code>-<env>` tách từ `origin/<env>`; (3) Dò trước bằng `git merge-tree --write-tree` (hoặc `--abort` ngay nếu đang trên nhánh chức năng), dừng lại báo cáo danh sách file xung đột + commit/tác giả đối diện và hỏi ý kiến người dùng trước khi giải quyết bất kỳ conflict nào (Anti-pattern #77); (4) Sau khi giải quyết conflict `add/add` hoặc `modify/delete` trên worktree merge tạm của `dev`/`uat`, bắt buộc chạy lệnh build (`nest build` / `pnpm run build:dev`) ngay trên worktree merge trước khi `git push` để chặn lỗi auto-merge trùng `import` (`TS2300`) hoặc thiếu file DTO bị xóa trên nhánh đích (`TS2307`) (Anti-pattern #90).
- **evidence**: Kiểm thử tự động `python3 .agents/tests/test-agy-hook-guard.py -v` đạt 11/11 PASS (chặn 100% lệnh kéo `dev`/`uat` vào `feat/*`/`pico` và tách `feat/*` từ `dev`/`uat`, cho phép 100% thao tác hợp lệ trên `dev`/`uat`/`merge/*`); `check-governance.sh` & `check-harness2-surface.py` PASS với ngân sách Always-On giữ nguyên `15,900/24,000 chars`.
- **confidence**: high
