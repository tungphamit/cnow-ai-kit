# cross-entity-qr-va-1

- adopted: `agg1`  (run `cnow-oc-agg1/cross-entity-qr-va-1/agg1`)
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
- **cue**: Khi sinh QR Virtual Account (`POST /payment/link`) hoặc xử lý `VerifyVA`/`IPN` giữa hai pháp nhân `NK` và `PICO` có nhân viên thao tác chéo chi nhánh
- **lesson**: Luôn lấy pháp nhân theo đơn hàng (`order.legalEntityCode`); nếu nhân viên khác pháp nhân thì chuyển `qrBranchCode` sang `order.branchCode` hợp lệ và chặn ở `VerifyVA`/`IPN` khi `gateway_entity != order_entity` (Anti-pattern #97).
- **evidence**: Trajectory base1 để nhân viên HO (PICO) sinh VA MSB PICO cho đơn NK SC02 và chấp nhận gạch nợ chéo; bản tinh chỉnh định tuyến về NK:SC02 và trả REJECT_ENTITY_MISMATCH cho IPN lệch pháp nhân.
- **confidence**: high
