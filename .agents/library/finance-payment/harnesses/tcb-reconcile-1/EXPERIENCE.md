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
- **cue**: Khi đối soát giao dịch cổng thanh toán Techcombank Ecom PGW v1.2.5 có cả giao dịch PAYMENT, REFUND, lệch số tiền hoặc gọi API Báo cáo Đối soát V2 qua môi trường UAT tách Host (`api-uat.onemount.dev` cho Payment vs `api-payment-uat.vinid.dev/ecom-gateway/partners/payment/v2/transaction/reconciliation-report` cho Đối soát) và đứng sau Cloudflare Worker (`Error 1101`)
- **lesson**: Bắt buộc khấu trừ giao dịch REFUND khỏi tổng quyết toán ròng, cô lập các giao dịch có bank_amount != order_amount vào danh sách AMOUNT_MISMATCH; phân giải tách biệt Host/Endpoint đối soát (`resolveTcbReconcileTarget`: `ecomReconcileBaseUrl` + `ecomReconcileEndpoint`, tự động chọn `/ecom-gateway/partners/payment/v2/transaction/reconciliation-report` trên `*.vinid.dev` nhưng giữ nguyên Payment Host `ecomBaseUrl` cho OAuth2 Token `SHARED_OAUTH2` và Inquiry dự phòng); đồng thời trong `TcbEcomHttpService` tự động fallback `GET -> POST` khi `GET` kèm body gặp lỗi Cloudflare Worker `Error 1101` (`TypeError: Request with GET/HEAD method cannot have body`, `retryable: false`), bọc `try/catch` cô lập từng Pháp nhân (`PICO`/`NK`) và tự động fallback sang API Inquiry từng giao dịch (`POST /partners/transaction/inquiry`) nếu endpoint báo cáo lô V2 gặp sự cố.
- **evidence**: So sánh trajectory base1 (NET_SETTLEMENT=1800000, bỏ sót REFUND TX002, cộng nhầm TX003 lệch tiền và văng HTTP 500 `Error 1101` / 404 khi gọi nhầm Host đối soát) với bản tinh chỉnh inv1/agg1 khớp chính xác NET_SETTLEMENT=1350000|MISMATCH=TX003 và vượt qua 27/27 test suites (189/189 unit tests) trong `ecom-finance`.
- **confidence**: high
