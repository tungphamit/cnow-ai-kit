# nk-cdn-cache-guard-1

- adopted: `agg1`  (run `cnow-oc-agg1/nk-cdn-cache-guard-1/agg1`)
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
- **cue**: Khi cấu hình `middleware.ts` và header `Cache-Control` / `Set-Cookie` cho Storefront Next.js 13 đứng sau CDN NexG (`IO-5768`)
- **lesson**: Không gắn `Set-Cookie: sale-region` trên response SSR của khách vãng lai (tránh CDN `BYPASS`), trả `public, s-maxage=60` cho trang public và `private, no-cache, no-store` cho request có `token` hoặc route nhạy cảm (Anti-pattern #98).
- **evidence**: Trajectory base1 gắn `SET_COOKIE` cho mọi request khiến 100% CDN MISS và lộ nguy cơ cache trang cá nhân; bản tinh chỉnh phân tách chính xác `PUBLIC_SMAXAGE60:NO_COOKIE` và `PRIVATE_NO_STORE:NO_COOKIE`.
- **confidence**: high
