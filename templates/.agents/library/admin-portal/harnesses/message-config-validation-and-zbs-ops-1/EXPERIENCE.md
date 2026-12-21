# message-config-validation-and-zbs-ops-1

- adopted: `agg1` (run `cnow-learn/message-config-validation-and-zbs-ops-1`)
- components: 1 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across ZBS/SMS notification & Admin Portal (`core`, `ecom-zns`, `ecom-notification`, `ecom-admin`) from Jira `IO-5510` / `IO-5723` / `IO-4634`: resolved MobileBranding schemeless URL `ECONNREFUSED 127.0.0.1:80`, separated SMS vs OTT Report hosts and `30s` Report OTT timeout, standardized base64 exchange log headers (`<= 1500` bytes), enforced conditional `[nzRequired]` + inline `[nzErrorTip]` across all `message-configuration` forms, and closed the Jenkins ESLint `@typescript-eslint/no-shadow` + UTF-8 BOM i18n merge gap on `ecom-admin`.

## What each edit did
component: .agents/skills/angular-admin-portal/SKILL.md, .agents/artifacts/cnow-antifacts.md
candidates: inv1, dom1
change: documented dual-gate verification (`pnpm exec eslint` + `pnpm run build:uat`), conditional `[nzRequired]` + inline `[nzValidateStatus]`/`[nzErrorTip]` form standards, UTF-8 BOM handling (`utf-8-sig`) on i18n conflict merges, and MobileBranding OTT/Report host + timeout + URL normalization invariants in Anti-pattern `#91`
observed: eliminated Jenkins UAT ESLint `no-shadow` regressions, eliminated `JSONDecodeError` on BOM-prefixed `vi.json`/`en.json`, satisfied QC `#38559` inline validation feedback on `IO-4634`, and achieved clean UAT ZBS delivery with full sanitized request/response visibility
verdict: helped

## Transferable lesson
- **cue**: Khi tích hợp MobileBranding OTT/Report API (`ecom-zns`, `ecom-notification`) hoặc xây dựng/sửa form cấu hình đa điều kiện, bộ lọc & i18n trên `ecom-admin` (`message-configuration`, `delivery-log`)
- **lesson**: (1) Chuẩn hóa mọi base URL đối tác qua `normalizeHttpBaseUrl()` (tránh Axios resolve URL thiếu scheme về `127.0.0.1:80`), tách riêng host MobileBranding Send (`api-ott.mobilebranding.vn`) và Report OTT (`report-ott.mobilebranding.vn`, timeout riêng `30000ms` do proxy sang Zalo mất `7–15s`), lấy đúng `brandname` từ `ReportDetailOA` thay vì API username; (2) Truyền `requestLog`/`responseLog` qua header HTTP bắt buộc nén base64 `<= 1500` bytes và che đầy đủ `phone`, `token`, `pwd`, `secret`, `otp`, `voucher_code` ở cả adapter lẫn nhánh fallback; (3) Trên `ecom-admin`, mọi form/modal bắt buộc dùng `[nzRequired]` động cho cặp trường "ít nhất 1 trong 2" & secret khi edit kèm `[nzValidateStatus]`/`[nzErrorTip]` dưới từng input; trước khi push `dev`/`uat` luôn chạy cổng kép `pnpm exec eslint` + `pnpm run build:uat` và đọc `vi.json`/`en.json` bằng `utf-8-sig` khi xử lý conflict.
- **evidence**: Triển khai trên `IO-5510` / `IO-5723` / `IO-4634` (`core` `115f83cfe`, `ecom-zns` `0c5231d`, `ecom-notification` `6537f2d`, `ecom-admin` `9f89928eb`): `34/34` Jest ZNS PASS, `88/88` Jest Notification PASS, `eslint` (`0 errors`), `pnpm run build:uat` (`29.95s` `exit 0`), `check-harness2-surface.py` + `check-governance.sh` PASS.
- **confidence**: high
