# flash-sale-counter-1

- adopted: `agg1`  (run `cnow-oc-agg1/flash-sale-counter-1/agg1`)
- components: 1 skills, 1 scripts; 365 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: scripts/cnow_solver.py
candidates: inv1, dom1
change: enforced Cnow domain guardrails and deterministic verification logic
observed: resolved base rollout discrepancy on edge-case records
verdict: helped

## Transferable lesson
- **cue**: Khi cộng/trừ bộ đếm `soldQuantity`/`realSoldQuantity` của Flash Sale trong `order-created`/`order-canceled` consumer với quy tắc theo ngày `EACH_DAY_*` (`IO-5062`)
- **lesson**: Dùng Pipeline Update `$max: [0, ...]` để không bao giờ âm bộ đếm, bỏ qua trừ `soldQuantity` ngày mới khi hủy đơn tạo hôm qua (vẫn trừ `realSoldQuantity >= 0`), và cấm `.forEach(async ...)` (Anti-pattern #98).
- **evidence**: Trajectory base1 trừ thẳng đơn hủy hôm qua và hủy dư làm tụt `FINAL_SOLD` xuống 0/âm; bản tinh chỉnh giữ chính xác `FINAL_SOLD=2|REAL_SOLD=1`.
- **confidence**: high
