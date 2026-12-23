# pico-ssot-cherry-pick-uat-1

- adopted: `agg1` (run `cnow-oc-agg1/pico-ssot-cherry-pick-uat-1/agg1`)
- components: 1 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
procedural DOM + INV safeguard ensuring feature branches remain strictly anchored on `origin/pico` (`0 behind, 1 ahead`), promoting to `uat`/`dev` via one-way `cherry-pick` in temporary worktrees when `origin/pico` is ahead of `origin/uat`, and auditing 100% of `.worktrees/<jira-code>/*` directories before delivery.

## What each edit did
component: skills/git-branch-squash/SKILL.md
candidates: dom1, inv1
change: added Guardrails #7 and #8 in Section 2.3 prohibiting rebasing/resetting `feat/*` onto `origin/dev`, mandating `git cherry-pick` onto temporary `uat`/`dev` worktrees when `origin/pico` has commits not yet on `origin/uat`, and requiring an explicit `ls -1 .worktrees/<jira-code>` manifest audit + `git ls-remote` re-verification before multi-repo delivery
observed: eliminated `dev` commit contamination (`370` to `3,417` commits) on `feat/tungpt/IO-5494`, prevented dragging unmerged `origin/pico` commits (`erp2-sync-task`) into `uat`, and ensured `ecom-statistic` was included alongside `core`, `ecom-ecommerce`, and `ecom-admin`
verdict: helped

## Transferable lesson
- **cue**: Khi cần làm sạch nhánh tính năng `feat/tungpt/<jira-code>` để tạo Merge Request vào `pico` đồng thời đẩy code sang môi trường `uat` / `dev` trên nhiều repositories (`core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`)
- **lesson**: (1) Giữ nhánh `feat/tungpt/<jira-code>` luôn neo trực tiếp trên `origin/pico` mới nhất (`git rev-list --left-right --count origin/pico...feat/tungpt/<jira-code>` phải bằng đúng `0 1`), tuyệt đối không rebase/reset nhánh chính `feat/*` lên `origin/dev`; (2) Khi đẩy lên `uat` (hoặc `dev`) mà `origin/pico` đã có các commit mới chưa có trên `origin/uat`, sử dụng worktree tạm `.worktrees/<jira-code>-uat/<repo>` tại `origin/uat` và chạy `git cherry-pick $(git rev-parse feat/tungpt/<jira-code>)` để chỉ đưa đúng 1 commit của ticket vào `uat` mà không kéo theo commit lạ từ `pico`; (3) Luôn quét `ls -1 .worktrees/<jira-code>` để kiểm toán đủ 100% repositories trong phạm vi ticket và kiểm tra lại `git ls-remote origin refs/heads/pico` đối với các repo vừa được cấp quyền GitLab trước khi báo cáo hoàn tất.
- **evidence**: Ticket `#IO-5494` — Làm sạch 4 nhánh `feat/tungpt/IO-5494` về đúng `0 behind, 1 ahead` so với `origin/pico` (`core`: `f5be4694d`, `ecom-ecommerce`: `79c7109c8`, `ecom-statistic`: `25e232882`, `ecom-admin`: `e96dd776f6`) và cherry-pick sạch lên `origin/uat` (`45f6169cf`, `6763f1b9d`, `43dc4611f`, `99377011d`).
- **confidence**: high
