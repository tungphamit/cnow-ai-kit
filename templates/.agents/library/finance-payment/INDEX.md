# Library — finance-payment

Each entry is an earlier task in THIS domain whose harness was chosen, stored with its FULL component tree and why it was picked. Browse this index, then open the entries that look relevant to the matter in front of you.

## `harnesses/tcb-reconcile-1/`
- harness: `harnesses/tcb-reconcile-1/harness/` — 1 skills, 1 scripts; 304 always-on chars
- why:     `harnesses/tcb-reconcile-1/EXPERIENCE.md`
- cue:     Khi đối soát giao dịch cổng thanh toán Techcombank Ecom PGW v1.2.5 có cả giao dịch PAYMENT, REFUND và lệch số tiền

## `harnesses/multi-gateway-security-1/`
- harness: `harnesses/multi-gateway-security-1/` — 2 skills, 30 Jest suites (`217/217` unit + architecture invariant tests)
- why:     `harnesses/multi-gateway-security-1/EXPERIENCE.md`
- cue:     Khi hợp nhất cấu hình đa cổng thanh toán (`TCB_ECOM`, `CYBERSOURCE`, `VA`, `ONEPAY`, `PAYOO`) vào `PaymentProvider`, xử lý IPN/Callback/SFTP đồng thời, kiểm tra lệch số tiền (`AMOUNT_MISMATCH`, `paidAmount <= 0`, Atomic CAS `{ status: { $ne: SUCCESS } }`), đồng bộ bắn FCM `PAYMENT_TO_COLLECT` + `TopicFinanceSyncPaymentTransactionMessage` khi gạch nợ, hoặc tổ chức cấu trúc thư mục `ecom-finance/src/`

## `harnesses/payoo-hosted-pgw-1/`
- harness: `harnesses/payoo-hosted-pgw-1/harness/` — 1 skill + 1 on-demand reference spec (`payoo-hosted-integration-spec.md`); 0 always-on chars added
- why:     `harnesses/payoo-hosted-pgw-1/EXPERIENCE.md`
- cue:     Khi tích hợp, cấu hình Sandbox/Production (`SB_NguyenKim`, `ShopID: 11793`), gỡ lỗi tạo link thanh toán (`POST /v2/checkout`), chặn tạo đè link khi IPN Payoo về trễ (`assertOrInquireActivePayooSessions`, `PAYOO_ACTIVE_SESSION_EXISTS`, `PAYOO_TRANSACTION_ALREADY_PAID`, Exact String Match `transCode`), đồng bộ danh sách ngân hàng/biểu phí trả góp (`get-installment-banks-partner`), xử lý Redirect/IPN hoặc đối soát `GetOrderInfo` của cổng thanh toán PayooPGW (`PayooHosted` Model Iss2/Rev16)

## `harnesses/payoo-installment-intersection-1/`
- harness: `harnesses/payoo-installment-intersection-1/harness/` — 1 ADR (`ADR-0020`), 1 domain context, 5 E2E test suites across 10 repos; 0 always-on chars added
- why:     `harnesses/payoo-installment-intersection-1/EXPERIENCE.md`
- cue:     Khi thiết kế hoặc sửa đổi phân hệ trả góp đa cổng (`Payoo` / `OnePay`), giao thoa gói trả góp pháp nhân (`InstallmentPackage`) với trần kỳ hạn SKU (`InstallmentTermReport`), đồng bộ báo cáo trả góp Upsert-Then-Prune, bảo vệ IPN Payoo cho đơn `INSTALLMENT`/`COD`, kiểm tra điều kiện ẩn/hiện nút `"Lấy link trả góp"` trên Admin Order Detail (`refreshPaymentMethods: true` + chặn fallback khi `rule.methods.installment = []`), đổi tên Menu/Quyền RBAC `@Feature` Zero-Downtime hoặc lọc giỏ hàng hỗn hợp trả góp trên Storefront

## `harnesses/onepay-pgw-spec-1/`
- harness: `harnesses/onepay-pgw-spec-1/harness/` — 1 skill + 1 on-demand reference spec (`onepay-integration-spec.md`); 0 always-on chars added
- why:     `harnesses/onepay-pgw-spec-1/EXPERIENCE.md`
- cue:     Khi tích hợp, cấu hình Sandbox/Production (`TESTMERCHANT`, `TESTTRAGOP`, `TESTPR`, `TESTTOKENOP`), tạo link thanh toán (`GET /paygate/vpcpay.op`), lấy biểu phí trả góp (`GET /msp/api/v1/merchants/{merchantID}/installments`), xử lý ReturnURL/IPN, truy vấn `QueryDR` (`POST /msp/api/v1/vpc/invoices/queries`) hoặc đối soát SFTP của cổng thanh toán OnePay (`HD01-KT-TS` v1.2 & Installment Spec v2.4)

## `harnesses/tcb-precreate-inquiry-guard-1/`
- harness: `harnesses/tcb-precreate-inquiry-guard-1/harness/` — 1 skill (`payment-gateway-finance`) + 16 test suites across 9 repos; 0 always-on chars added
- why:     `harnesses/tcb-precreate-inquiry-guard-1/EXPERIENCE.md`
- cue:     Khi xử lý luồng thanh toán lại (retry payment) sinh hậu tố `transCode` mới trên cổng Techcombank Ecom (`tcb-ecom`), tái sử dụng phiên thẻ Hosted Checkout còn hạn (`REUSE_SESSION` cho `PROCESSING`/`INIT` trên đơn `partialPaid` như `B2CW2611109602`), lưu/hiển thị hạn & URL thanh toán thẻ (`paymentUrlVisa`, `visa.expiredAt`), bóc tách tiền trả góp một phần & sản phẩm trả góp Payoo, chống trừ tiền 2 lần bằng Pre-Create Inquiry Guard (`alreadyPaid: true`), hoặc đồng bộ chứng từ công nợ/xuất kho (`OrderDebtReport`, `GoodsIssueReceipt.debt`)

## `harnesses/qr-va-dynamic-settlement-1/`
- harness: `harnesses/qr-va-dynamic-settlement-1/` — 1 skill (`payment-gateway-finance`) + 6 unit test suites across 6 repos; 0 always-on chars added
- why:     `harnesses/qr-va-dynamic-settlement-1/EXPERIENCE.md`
- cue:     Khi kiểm tra hoặc sửa lỗi khách hàng chuyển khoản qua QR Động Virtual Account (VietQR VA — MSB cho Pico, Techcombank PayLink cho Nguyễn Kim) nhưng hệ thống chưa tự động gạch nợ đơn hàng, phân tách `singleId` >= 7 chữ số từ số tài khoản VA, định tuyến giải mã AES-256-GCM đa pháp nhân (`toNm="RETAILS"`/`"M386"`/`""`), chuẩn hóa kiểu `Number` cho `amount` từ IPN/SFTP CSV, hoặc đồng bộ hiển thị/copy `order.paymentUrl` trên Storefront (`/checkout/confirm` & `/orders/[orderId]`)

## `harnesses/cybersource-multi-gateway-routing-1/`
- harness: `harnesses/cybersource-multi-gateway-routing-1/` — 1 skill (`payment-gateway-finance`), 1 anti-pattern (#81); 0 always-on chars added
- why:     `harnesses/cybersource-multi-gateway-routing-1/EXPERIENCE.md`
- cue:     Khi cấu hình hoặc gỡ lỗi thanh toán Thẻ Quốc Tế (`creditCard` — Visa/Mastercard/JCB) đa pháp nhân dùng chung `provider = 'techcombank'` nhưng khác cổng thực thi (`PICO` dùng `CYBERSOURCE` Hosted Checkout POST form vs `NK` dùng `TCB_ECOM` redirect URL), gặp lỗi `Không tìm thấy cấu hình Techcombank Ecom Gateway kích hoạt cho pháp nhân: PICO`, bị mất trường `gateways`/`activeGateway` trong `order.paymentMethods`, hoặc bị hủy chuyển hướng form `POST` sang CyberSource trên 5 Storefronts

## `harnesses/payment-regolive-forensic-guards-1/`
- harness: `harnesses/payment-regolive-forensic-guards-1/harness/` — 3 updated skills (`payment-gateway-finance` v14, `nestjs-microservice-delivery` v6, `cnow-multi-repo` v6), anti-pattern `#65` fix & `#82`; 0 always-on chars added
- why:     `harnesses/payment-regolive-forensic-guards-1/EXPERIENCE.md`
- cue:     Khi hậu kiểm/gộp nhánh thanh toán đa cổng (`IO-4931-re-golive`, `CYBER-ADMIN-FORM-1`), xử lý RabbitMQ `autoAck` consumer gạch nợ/hoàn tiền tránh `return;` sớm nuốt lỗi, tách bạch `MasterCryptoHelper` fail-fast `encrypt()` vs `LEGACY_DECRYPT_ONLY_KEY` trong `.env` nội bộ repo, lọc `rules`/`channels` khi lặp `Object.keys(paymentConfiguration)`, hoặc đối chiếu hunk `git diff origin/pico...HEAD` bảo toàn baseline (`MSB tranSeq`, `OnePay`, `TCB VA` IPN, POS `paymentUrlVisa`, cron `ecom-worker`, Sentry `5xx`)

## `harnesses/staff-qr-entity-and-onepay-legacy-1/`
- harness: `harnesses/staff-qr-entity-and-onepay-legacy-1/harness/` — 2 updated rules (`pico-cart-checkout-rules` v12, `pico-engineering-rules` v23), 2 updated skills (`payment-gateway-finance` v15, `cnow-multi-repo` v7), anti-pattern `#82` fix & `#84`; 0 always-on chars added
- why:     `harnesses/staff-qr-entity-and-onepay-legacy-1/EXPERIENCE.md`
- cue:     Khi sửa lỗi P0 sinh QR VA thu hộ trên app nhân viên/POS theo `staffBranch.code` + `staffBranch.legalEntityCode` (phân tách với Online/Visa theo `order.legalEntityCode`), tách `verifyVA` vs `payVA`, hỗ trợ đồng bộ 3 chế độ trả góp (`package`/`legacy`/`not_payoo` OnePay giỏ 1 SP >= 3tr), bọc `resolvePaymentMethods()` fail-open từng phương thức, kiểm tra `amountForMinCheck` PDP, hoặc rebuild đồng bộ consumer microservices khi thay đổi `@internal/core`

## `harnesses/multi-gateway-reconcile-1/`
- harness: `harnesses/multi-gateway-reconcile-1/harness/` — 1 updated skill (`payment-gateway-finance`), 16 Jest suites (`128/128` tests); 0 always-on chars added
- why:     `harnesses/multi-gateway-reconcile-1/EXPERIENCE.md`
- cue:     Khi triển khai hoặc gỡ lỗi đối soát tự động/thủ công cho OnePay (`QueryDR` / SFTP `/outbox` / `WAIT_TO_CONFIRM` / `vpcPassword` AES-256-GCM), Payoo (`GetOrderInfo` / `createdAt` OrderDate / `PYTransId` / Redis lock), Techcombank (`TcbService.reconcile()` VA SFTP 2 ngày trong `ReconcileConsumerService` / `TcbEcomReconcileReportService` `branchCode`), hoặc đồng bộ `finance-architecture-invariants.spec.ts` với `AGENTS.md` v26

## `harnesses/pgw-partner-attribution-guards-1/`
- harness: `harnesses/pgw-partner-attribution-guards-1/harness/` — 3 updated skills (`payment-gateway-finance` v16, `nestjs-microservice-delivery` v8, `angular-admin-portal` v9), anti-pattern `#89`; `0` always-on chars added
- why:     `harnesses/pgw-partner-attribution-guards-1/EXPERIENCE.md`
- cue:     Khi gắn Nhà cung cấp tài chính (`partnerId`, `isFinancialPartner = true` không lọc `legalEntityCodes`) cho cấu hình PGW (`OnePay`, `Payoo`, `TCB Ecom`, `CyberSource`, `VA`, `MSB`) và bảng/chi tiết giao dịch trên `core`, `ecom-iam`, `ecom-finance`, `ecom-ecommerce`, `ecom-admin`, cần bảo toàn `providerId` PGW khi sửa giao dịch chưa `SUCCESS` (`preservePgwProviderId`), chặn `CastError` 500 bằng `isObjectIdOrHexString`, parse boolean query `@Transform` hoặc chạy AOT `build:uat` bắt `TS2393`

## `harnesses/cross-entity-qr-va-guard-and-ephemeral-queue-1/`
- harness: `harnesses/cross-entity-qr-va-guard-and-ephemeral-queue-1/harness/` — 1 updated skill (`payment-gateway-finance` Mục `12.1`), anti-pattern `#97`; `0` always-on chars added
- why:     `harnesses/cross-entity-qr-va-guard-and-ephemeral-queue-1/EXPERIENCE.md`
- cue:     Khi xử lý sinh QR Virtual Account (`POST /payment/link`, `OrderInfoService`), chốt chặn `VerifyVA`/`IPN` đa pháp nhân (`NK` vs `MSB PICO`), audit log `/payment/link`, broadcast cache invalidation đa pod qua RabbitMQ (`ephemeral auto-delete queue`), đối soát Payoo hoặc sắp xếp route tĩnh trước `:id` trong `ecom-finance`

## `harnesses/cross-entity-qr-va-1/`
- harness: `harnesses/cross-entity-qr-va-1/harness/` — 1 skills, 1 scripts; 365 always-on chars
- why:     `harnesses/cross-entity-qr-va-1/EXPERIENCE.md`
- cue:     Khi sinh QR Virtual Account (`POST /payment/link`) hoặc xử lý `VerifyVA`/`IPN` giữa hai pháp nhân `NK` và `PICO` có nhân viên thao tác chéo chi nhánh
