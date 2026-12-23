# tcb-reconcile-1

- adopted: `agg1`  (run `cnow-oc-agg1/tcb-reconcile-1/agg1`)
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
- **cue**: Khi đối soát giao dịch cổng thanh toán Techcombank Ecom PGW v1.2.5 có cả giao dịch PAYMENT, REFUND và lệch số tiền
- **lesson**: Bắt buộc khấu trừ giao dịch REFUND khỏi tổng quyết toán ròng và cô lập các giao dịch có bank_amount != order_amount vào danh sách AMOUNT_MISMATCH.
- **evidence**: So sánh trajectory base1 (NET_SETTLEMENT=1800000, bỏ sót REFUND TX002 và cộng nhầm TX003 lệch tiền) với bản tinh chỉnh inv1/agg1 khớp chính xác NET_SETTLEMENT=1350000|MISMATCH=TX003.
- **confidence**: high
