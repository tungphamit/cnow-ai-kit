# voucher-guard-1

- adopted: `agg1`  (run `cnow-oc-agg1/voucher-guard-1/agg1`)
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
- **cue**: Khi tính toán lại giỏ hàng và danh sách activeCoupons ở màn Checkout Storefront
- **lesson**: Bảo toàn cả voucher tự động hợp lệ và committedManualVouchers của người dùng qua 3 tầng phòng vệ, đồng thời loại bỏ mã hết điều kiện eligible=false (Anti-pattern #53, #55).
- **evidence**: Trajectory base1 làm rơi mã MANUAL100K do người dùng nhập tay; bản tinh chỉnh kết hợp auto_applied và manual_committed với kiểm tra eligible=true giữ đúng AUTO50K,MANUAL100K.
- **confidence**: high
