# lucky-wheel-guard-1

- adopted: `agg1`  (run `cnow-oc-agg1/lucky-wheel-guard-1/agg1`)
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
- **cue**: Khi bảo vệ vòng đời chương trình Vòng quay may mắn trên `ecom-marketing` + `ecom-admin` (`IO-5905` backfill lock & `IO-5818` draw lock)
- **lesson**: Áp dụng guard 3 lớp (đóng băng mutation sau lượt quay đầu bằng `400` + atomic filter, khóa đang backfill bằng `409`, khóa đổi phạm vi sản phẩm khi `ticketSeq > 0` bằng `400`, vẫn cho phép sửa thông tin chung khi chưa quay và không backfill) (Anti-pattern #96).
- **evidence**: Trajectory base1 cho phép mọi mutation sửa cấu hình giữa lúc quay/backfill; bản tinh chỉnh chặn chính xác `M1:BLOCK_400_DRAW_LOCKED`, `M2:BLOCK_409_BACKFILLING`, `M3:BLOCK_400_SCOPE_LOCKED` và cho qua `M4:ALLOW`.
- **confidence**: high
