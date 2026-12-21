# wms-stock-deduct-1

- adopted: `agg1`  (run `cnow-oc-agg1/wms-stock-deduct-1/agg1`)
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
- **cue**: Khi phân bổ kho hàng loạt (batch warehouse assignment) cho các đơn bán lẻ trong WMS
- **lesson**: Loại trừ hoàn toàn các kho cách ly (is_hold=true: HOLD/DAMAGED) khỏi tập tồn khả bán và thực hiện trừ tồn ảo ngay trong RAM (in-memory deduction) sau mỗi đơn.
- **evidence**: Trajectory base1 gán vượt tồn cho ORD3 do không trừ tồn RAM sau ORD1; bản tinh chỉnh trừ tồn RAM tức thời giúp phát hiện đúng STOCKOUT=ORD3.
- **confidence**: high
