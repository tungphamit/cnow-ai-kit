# Library — git-governance

Each entry is an earlier task in THIS domain whose harness was chosen, stored with its FULL component tree and why it was picked. Browse this index, then open the entries that look relevant to the matter in front of you.

## `harnesses/safe-squash-precheck-1/`
- harness: `harnesses/safe-squash-precheck-1/harness/` — 1 skills, 1 scripts; 304 always-on chars
- why:     `harnesses/safe-squash-precheck-1/EXPERIENCE.md`
- cue:     Khi thực hiện gộp commit (git reset --soft) trên nhánh tính năng trong môi trường >20 lập trình viên

## `harnesses/clean-branch-extraction-1/`
- harness: `harnesses/clean-branch-extraction-1/harness/` — 1 guardrails; 304 always-on chars
- why:     `harnesses/clean-branch-extraction-1/EXPERIENCE.md`
- cue:     Khi tạo nhánh Git mới (`feat/tungpt/<jira-code>`) cho các thay đổi đang nằm trong Working Tree trên nhiều repositories (`core`, `ecom-*`)

## `harnesses/worktree-standalone-next-guard-1/`
- harness: `harnesses/worktree-standalone-next-guard-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/worktree-standalone-next-guard-1/EXPERIENCE.md`
- cue:     Khi chạy `npm run build` / `yarn build` trên Git Worktree của các ứng dụng Next.js `13.5.6` (`nk-*-web`, `ecom-*-web`) hoặc gộp nhánh đa repo sang `dev` / `uat`

## `harnesses/pico-ssot-cherry-pick-uat-1/`
- harness: `harnesses/pico-ssot-cherry-pick-uat-1/harness/` — 1 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/pico-ssot-cherry-pick-uat-1/EXPERIENCE.md`
- cue:     Khi cần làm sạch nhánh tính năng `feat/tungpt/<jira-code>` để tạo Merge Request vào `pico` đồng thời đẩy code sang môi trường `uat` / `dev` trên nhiều repositories (`core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`)

## `harnesses/clean-conflict-isolation-gate-1/`
- harness: `harnesses/clean-conflict-isolation-gate-1/harness/` — 1 rules, 1 skills, 1 hooks, 1 test suite; 0 always-on chars added
- why:     `harnesses/clean-conflict-isolation-gate-1/EXPERIENCE.md`
- cue:     Khi tạo nhánh tính năng mới, đồng bộ code từ `pico`/`nk`/`main`, hoặc gộp nhánh sang `dev`/`uat` gặp xung đột (merge conflict) trên bất kỳ repository nào của Cnow

## `harnesses/post-golive-sync-and-minimal-footprint-1/`
- harness: `harnesses/post-golive-sync-and-minimal-footprint-1/harness/` — updated Always-On `AGENTS.md` (v25), 4 rules, 6 skills, subagents & `docs/README.md` (v4.0), anti-patterns `#21` deprecated + `#85` + `#86`
- why:     `harnesses/post-golive-sync-and-minimal-footprint-1/EXPERIENCE.md`
- cue:     Khi quyết định giữ nguyên file hiện hữu thay vì tách God Object (Minimal File Footprint), thực hiện đồng bộ ngược `origin/pico`/`nk`/`main` -> `uat` -> `dev` sau Go-Live tránh MR rác 100+ file (`merge-base` sync), kiểm chứng build TypeScript ngay sau `git merge` dù báo `0 conflicts` (`TS2300`/`TS6133`/`TS6138`), hoặc kiểm toán dọn dẹp tài liệu governance 20 repositories Cnow
