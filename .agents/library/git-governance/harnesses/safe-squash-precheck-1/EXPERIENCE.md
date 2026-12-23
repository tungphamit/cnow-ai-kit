# safe-squash-precheck-1

- adopted: `agg1`  (run `cnow-oc-agg1/safe-squash-precheck-1/agg1`)
- components: 1 skills, 1 scripts; 304 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: scripts/cnow_solver.py
candidates: inv1, dom1
change: enforced Cnow domain guardrails and deterministic verification logic
observed: resolved base rollout discrepancy on edge-case records
verdict: helped

## Transferable lesson
- **cue**: Khi thực hiện gộp commit (git reset --soft) trên nhánh tính năng trong môi trường >20 lập trình viên
- **lesson**: Bắt buộc chạy kiểm tra nguồn gốc commit trước khi squash; chặn ngay (BLOCK_CONTAMINATED) nếu phát hiện commit của dev khác hoặc commit merge từ nhánh dev/uat/staging (Anti-pattern #66).
- **evidence**: Trajectory base1 cho phép squash mù quáng làm lọt commit c9f8e7d từ nhánh dev; bản tinh chỉnh phát hiện và chặn chính xác SQUASH_DECISION=BLOCK_CONTAMINATED|FOREIGN_COMMITS=c9f8e7d.
- **confidence**: high
