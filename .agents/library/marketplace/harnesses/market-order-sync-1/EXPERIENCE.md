# market-order-sync-1

- adopted: `agg1`  (run `cnow-oc-agg1/market-order-sync-1/agg1`)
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
- **cue**: Khi đồng bộ đơn hàng sàn TMĐT (Shopee, Lazada, TikTok Shop) về OMS Cnow
- **lesson**: Chặn sớm đơn CANCELLED/UNPAID ngay đầu luồng và chỉ ánh xạ qua trường chuẩn erpSku 2 tầng (variation_erp_sku -> product_erp_sku), cấm fallback sang item_sku của sàn.
- **evidence**: Trajectory base1 đẩy nhầm đơn hủy SO102 và đơn thiếu erpSku SO103; sau khi áp dụng quy tắc chặn đầu luồng và ánh xạ erpSku, output chỉ nhận SO101 và SO104 hợp lệ.
- **confidence**: high
