# multi-gateway-reconcile-1

- adopted: `io-4931-payment-reconciliation`
- components: 1 updated skill (`payment-gateway-finance`), 3 updated repos (`core`, `ecom-finance`, `ecom-admin`), 16 Jest suites (`128/128` tests)

## Why this was chosen
Chuẩn hóa toàn diện quy trình đối soát tự động (cron/SFTP/API) và đối soát thủ công (Admin API + UI) cho cả 3 cổng **Payoo**, **OnePay** và **Techcombank** (`IO-4931`), giữ `0` ký tự phát sinh trong Always-On `AGENTS.md`.

## What each edit did
component: .agents/skills/payment-gateway-finance/SKILL.md & core / ecom-finance / ecom-admin
candidates: dom_onepay_querydr_and_wait_to_confirm, dom_onepay_vpc_password_encryption, dom_payoo_order_date_and_redis_lock, dom_tcb_va_sftp_reconcile_consumer, inv_architecture_invariant_800_lines_sync
change: Expanded OnePay reconcile status filter to include WAIT_TO_CONFIRM/PROCESSING/SUCCESS, implemented OnePay QueryDR API with AES-256-GCM encrypted vpcPassword, added Payoo cron/tx Redis locks + createdAt OrderDate priority + PYTransId, integrated TcbService.reconcile() into ReconcileConsumerService with 2-day SFTP window, added Payoo/OnePay reconcile actions on both Admin screens, and removed obsolete 800-line cap from finance-architecture-invariants.spec.ts.
observed: 100% build pass across core, ecom-finance, ecom-admin; 16/16 Jest reconciliation suites (128/128 tests) pass; HARNESS² SURFACE CHECK OK & GOVERNANCE OK.
verdict: helped

## Transferable lesson
- **cue**: Khi triển khai hoặc gỡ lỗi đối soát tự động/thủ công cho **OnePay** (`QueryDR` / SFTP `/outbox`), **Payoo** (`GetOrderInfo`), hoặc **Techcombank** (`TCB Ecom` V2 / `TCB VA` SFTP) trên `core`, `ecom-finance`, `ecom-admin`
- **lesson**: (1) `OnepayService.createPaymentLink()` tạo giao dịch với `status = WAIT_TO_CONFIRM`, nên `OnepayService.reconcile()` bắt buộc quét `$in: [INITIAL, WAIT_TO_CONFIRM, PROCESSING, SUCCESS]` (đối soát 2 chiều cho `SUCCESS` chưa `MATCHED`) kèm Redis lock và cửa sổ SFTP 4 ngày; (2) Khi thêm `vpcUser`/`vpcPassword` vào `OnepayPaymentProviderInfo` (`core`), phải đồng bộ thêm `vpcPassword` vào `ENCRYPTED_INFO_FIELDS` + `ALL_SENSITIVE_INFO_FIELDS` của `PaymentProviderAdminService` (`ecom-finance`) để mã hóa AES-256-GCM + Safe Preserve, và commit `core` trước khi CI build `ecom-finance`; (3) `resolvePayooOrderDate()` ưu tiên `createdAt` trước `updatedAt` (tránh lỗi `ResponseCode = 7/8` khi qua ngày mới), lưu `PYTransId`, bọc Redis lock cấp cron & tx; (4) `ReconcileConsumerService` phải gọi `TcbService.reconcile()` trong `Promise.allSettled` với cửa sổ 2 ngày (`T-1`, `T`) để TCB VA SFTP không bị mồ côi; (5) Đồng bộ bỏ kiểm tra trần 800 dòng lỗi thời trong `finance-architecture-invariants.spec.ts` theo `AGENTS.md` v26 (Minimal File Footprint).
- **evidence**: `core` (`7cf21c2a4`), `ecom-finance` (`f7064516`, `66b908e0`), `ecom-admin` (`88aeaf7ce`, `59a5fffd9`); `npm run build` (`core`, `ecom-finance`), `pnpm run build` (`ecom-admin`), và 16/16 Jest suites (`128/128` tests) PASS.
- **confidence**: high
