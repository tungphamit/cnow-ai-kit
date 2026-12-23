---
name: payment-gateway-finance
description: "Sử dụng khi phát triển, tích hợp hoặc gỡ lỗi Cổng Thanh Toán Ngân Hàng (Techcombank Ecom PGW v1.2.5, Virtual Account, SFTP), xử lý giao dịch thanh toán, hoàn tiền, đối soát đa pháp nhân và nhật ký kiểm toán cổng thanh toán (PaymentGatewayLog) trong core, ecom-finance, ecom-worker, ecom-admin và Storefronts."
---

# Kỹ Nghệ Cổng Thanh Toán Ngân Hàng & Giao Dịch Tài Chính (Payment Gateway & Finance Engineering - Cnow)

_Last updated: 2026-11-18 (v16 — Gắn Nhà Cung Cấp Tài Chính `partnerId` Cho PGW, Bảo Toàn `providerId` Khi Sửa Giao Dịch & Guard `isObjectIdOrHexString`)_

Kỹ năng này xác lập quy chuẩn kỹ thuật bắt buộc khi phát triển hệ thống cổng thanh toán ngân hàng, giao dịch thu/chi, hoàn tiền (Refund/Void) và đối soát tự động trong hệ sinh thái Cnow (`core`, `ecom-finance`, `ecom-worker`, `ecom-admin`, `ecom-*-web`, `nk-*-web`).

### Tài Liệu Chuẩn Hóa (Canonical References)
- [Domain Context (`CONTEXT.md` v4.0)](file://{{WORKSPACE_ROOT}}/docs/architecture/domains/payment-gateway/CONTEXT.md)
- [Domain Context Trả Góp Đa Cổng (`installment-financing/CONTEXT.md`)](file://{{WORKSPACE_ROOT}}/docs/architecture/domains/installment-financing/CONTEXT.md)
- [Master ADR TCB Ecom & VA (`ADR-0016`)](file://{{WORKSPACE_ROOT}}/docs/architecture/adr/ADR-0016-tcb-ecom-legal-entity-isolation-and-configurable-branch-split-architecture.md)
- [Master ADR Đa Cổng & Gia Cố Bảo Mật (`ADR-0019`)](file://{{WORKSPACE_ROOT}}/docs/architecture/adr/ADR-0019-unified-multi-gateway-payment-provider-and-security-hardening.md)
- [Master ADR Trả Góp Payoo & Trần Kỳ Hạn SKU (`ADR-0020`)](file://{{WORKSPACE_ROOT}}/docs/architecture/adr/ADR-0020-payoo-installment-package-and-sku-term-intersection-architecture.md)
- [Cẩm nang Kỹ thuật, Đối soát & Vận hành (`techcombank-ecom-gateway-and-transaction-audit-guide.md`)](file://{{WORKSPACE_ROOT}}/docs/standards/techcombank-ecom-gateway-and-transaction-audit-guide.md)
- [Đặc tả Hệ thống Cổng Thanh toán Hợp nhất (`payment-gateway-unified-configuration-and-security-guide.md`)](file://{{WORKSPACE_ROOT}}/docs/standards/payment-gateway-unified-configuration-and-security-guide.md)
- [Đặc tả Tích hợp PayooPGW (`PayooHosted` Iss2/Rev16), Thẻ Test (`v2.15`) & Sandbox (`payoo-hosted-integration-spec.md`)](file://{{WORKSPACE_ROOT}}/.agents/skills/payment-gateway-finance/references/payoo-hosted-integration-spec.md)
- [Đặc tả Tích hợp Cổng Thanh toán & Trả góp OnePay (`HD01-KT-TS` v1.2 & Installment Spec v2.4) (`onepay-integration-spec.md`)](file://{{WORKSPACE_ROOT}}/.agents/skills/payment-gateway-finance/references/onepay-integration-spec.md)

---

## 1. Kiến Trúc Cô Lập, Định Tuyến Đa Pháp Nhân & Tách Tài Khoản Phụ Chi Nhánh (`TcbEcomKeyService`)

- **Cô lập Sub-service & Bảo vệ Luồng VA H2H / SFTP (`Zero Regression`)**:
  - Tuyệt đối không trộn lẫn logic giữa các kênh thanh toán: `TcbEcomModule` (`serviceType = 'ECOM'`, phương thức `PAY`) phải tách biệt hoàn toàn với `TcbPaymentService` (Virtual Account `serviceType = 'VA'`, phương thức `QR_PAY`) và `TcbService` (SFTP đối soát) (Tránh Anti-pattern #54).
  - Mọi truy vấn `paymentProviderRepository` trong `TcbPaymentService` (bao gồm cả nhánh fallback `QR_PAY` IPN), `TcbService`, `RefundPaymentConsumerService` bắt buộc lọc kép `'info.serviceType': { $ne: TechcombankServiceType.ECOM_GATEWAY }` **và** `status: { $ne: Status.INACTIVE }`, đồng bộ 2 chiều `legalEntityCode` $\leftrightarrow$ `legalEntityCodes` và gộp sâu `{ ...oldInfo, ...incomingInfo }` khi update.
- **Cô Lập Pháp Nhân Tuyệt Đối (Strict Legal Entity Isolation - ADR-0016)**:
  - Mỗi Pháp nhân (`PICO`, `NK`) bắt buộc cấu hình tài khoản Techcombank Ecom độc lập (`legalEntityCodes`).
  - Phương thức `resolveCredentialsForOrder(legalEntityCode, branchCode)` tuyệt đối **không bao giờ fallback sang tài khoản của Pháp nhân khác** (ném `BadRequestException` nếu Pháp nhân chưa được cấu hình).
- **Công Tắc Kép Tách Tài Khoản Phụ Chi Nhánh (`ecomBranchSplitEnabled` DB + `TCB_ECOM_BRANCH_SPLIT_ENABLED` ENV)**:
  - Thứ tự ưu tiên: `info.ecomBranchSplitEnabled` (DB) $\rightarrow$ Tự động nhận diện bản ghi có `branchCodes.length > 0` $\rightarrow$ Biến môi trường `TCB_ECOM_BRANCH_SPLIT_ENABLED`.
  - Hỗ trợ 2 cấp độ khi bật: **Cấp độ 1** (Tài khoản kết nối riêng theo `(legalEntityCode, branchCode)`) và **Cấp độ 2** (Dùng chung kết nối Pháp nhân nhưng ghi đè `terminalId`, `subMerchantId`, `subMerchantName` qua `ecomBranchMappings`).
- **Bảo mật Khóa Bí Mật (`MasterCryptoHelper`) & Self-Healing Index (`PaymentProviderAdminService`)**:
  - Khóa RSA Private Key, Client Secret, Password và CyberSource `secretKey` lưu trong MongoDB bắt buộc mã hóa **AES-256-GCM** qua `MasterCryptoHelper` với **2 cơ chế tách bạch theo chiều dữ liệu** (tránh Anti-pattern #65 & #82):
    + **Chiều Mã hóa Mới (`encrypt` / `resolveMasterKey`) — Bắt buộc Fail-Fast**: Chỉ đọc `process.env` và `.env` nội bộ của chính repo (`[path.resolve(process.cwd(), '.env'), path.resolve(__dirname, '../../.env')]` — **CẤM TUYỆT ĐỐI** leo `../../../.env` ra ngoài phạm vi thư mục gốc repo để tránh đọc nhầm `.env` / `JWT_SECRET_KEY` của microservice khác trên server dùng chung) theo thứ tự `explicitKey -> APP_MASTER_KEY / MASTER_ENCRYPTION_KEY / TCB_ECOM_MASTER_KEY -> JWT_SECRET_KEY` (kèm log `[SECURITY_WARNING]`). Nếu thiếu toàn bộ các khóa env trên, **BẮT BUỘC `throw Error`**, cấm tuyệt đối fallback về hằng số khóa tĩnh trong source code (`DEFAULT_FALLBACK_KEY`).
    + **Chiều Giải mã (`decrypt` / `resolveCandidateKeys`) — Hỗ trợ xoay khóa Zero-Downtime**: Thử tuần tự vòng khóa `[explicitKey, ...dedicatedMasterKeys, JWT_SECRET_KEY, LEGACY_DECRYPT_ONLY_KEY]`; khóa tĩnh lịch sử chỉ đặt ở cuối vòng `decrypt()` để đọc lại các bản ghi cũ.
  - Tuyệt đối không đánh compound multikey index trên cả 2 trường mảng `legalEntityCodes` và `branchCodes`; thực thi `dropLegacyParallelArrayIndex()` tại `onModuleInit()` và tự động retry khi gặp lỗi `cannot index parallel arrays`.
  - Endpoint `GET` cấu hình bắt buộc che giấu (masking) khóa bí mật; endpoint `PUT` hỗ trợ *Safe Preserve* (giữ nguyên khóa cũ nếu client không gửi khóa mới) và bắn sự kiện RabbitMQ xóa cache RAM (`TcbEcomKeyService`).

---

## 2. Chuẩn Mật Mã Học & Chữ Ký Số Techcombank Ecom PGW v1.2.5 (`TcbCryptoHelper`)

- **Mã hóa lai `RSA_AES256` (Hybrid Encryption)**:
  - Cấu trúc mảng byte nhị phân nghiêm ngặt trước khi encode Base64:
    $$\text{Payload} = \text{encryptedKey (256B)} \parallel \text{iv (16B)} \parallel \text{encryptedData (NB)} \parallel \text{authTag (16B)}$$
- **Xác thực chữ ký `SHA256withRSA` đa định dạng**:
  - **Outbound Request**: Ký trên chuỗi `{rawBody}`.
  - **Inbound Webhook Callback**: Verify trên chuỗi `{rawBody}` (bắt buộc lấy `req.rawBody` nguyên bản trước khi JSON parse).
  - **Inbound API Response**: Verify trên chuỗi ghép `{Merchant-Code}:{Request-ID}:{X-Timestamp}:{rawBody}`.

---

## 3. Cổng Xác Nhận Nguyên Tử, Retry An Toàn & Idempotency (`TcbEcomSettlementService`)

- **Khóa Idempotency Phân Tán & Đối Chiếu Số Tiền**:
  - Mọi xử lý callback và đối soát giao dịch phải bọc trong Redis lock theo `transaction_id` / `extTransId` (`setIfNotExists` với TTL, luôn giải phóng trong `finally`).
  - Bắt buộc đối chiếu số tiền thực thu với `existingTx.amount` (chặn và phát cảnh báo `[ACCOUNTING_ALERT] AMOUNT_MISMATCH` nếu lệch).
  - Phân tách callback hoàn tiền (`transaction_type = REFUND | VOID`) sang `recordRefundCallback()` để không ghi đè trạng thái thanh toán gốc.
  - Phản hồi Webhook Callback của Techcombank bắt buộc trả về HTTP `200` kèm `{ code: '200000' }` ngay cả khi giao dịch đã được xử lý trước đó (idempotent ack).
- **Chính sách Retry theo Hành động (`TcbEcomHttpService`)**:
  - Mọi lần retry bắt buộc ký lại (`re-sign`) với `Request-ID` và `X-Timestamp` mới trong ngân sách tổng thời gian (deadline 30s).
  - **`INQUIRY` / `TOKEN`**: Cho phép retry có điều kiện trên các mã lỗi tạm thời (`403`, `404`, `502`, network timeout). Lấy Token bọc trong Redis Single-Flight Lock chống thundering herd.
  - **`REQUEST_PAYMENT`**: Nếu lỗi xác định $\rightarrow$ chuyển trạng thái `FAILED`.
  - **`REFUND`**: Tuyệt đối **KHÔNG tự động resend** khi gặp lỗi mạng không xác định; chuyển sang trạng thái trung gian `REFUND_UNKNOWN` để chờ đối soát tránh hoàn tiền 2 lần.
- **Bảo vệ giao dịch thành công muộn (`LATE_SUCCESS`)**:
  - Nếu giao dịch đã hết hạn/hủy nhưng sau đó nhận được callback hoặc kết quả inquiry thành công từ ngân hàng, hệ thống phải ghi nhận cờ `LATE_SUCCESS` và lưu vết kiểm toán đầy đủ để bộ phận kế toán xử lý hoàn/đối soát.

---

## 4. Nhật Ký Kiểm Toán Cổng Thanh Toán (`PaymentGatewayLog`) & Chính Sách Lưu Trữ 45 Ngày

- **Ghi log bất đồng bộ 100% outcomes kèm TTL 45 ngày (`3.888.000s`)**:
  - Mọi lượt gọi API và nhận Callback đều phải gọi `finalize()` để lưu bản ghi vào `PaymentGatewayLog` với **TTL Index 45 ngày (`PAYMENT_GATEWAY_LOG_TTL_SECONDS = 3888000` giây = `45 * 24 * 60 * 60`)**.
  - `PaymentGatewayLogRepository.onModuleInit()` tự động chạy `ensureTtlIndex()` kiểm tra `expireAfterSeconds` của index `{ time: 1 }` và cập nhật qua lệnh `collMod` (hoặc `dropIndex` + `createIndex` dự phòng) để tránh lỗi `IndexOptionsConflict` khi thay đổi TTL.
  - Lưu trữ đầy đủ `action`, `outcome`, `bankResponseCode`, `rawRequest`, `rawResponse`, `requestHeaders`, `responseHeaders`, `encryptedPayload`, `decryptedPayload` để phục vụ tra cứu trên Drawer 3 tab của `ecom-admin`.
- **Chế độ Ghi Log Nguyên Bản Để Kiểm Tra (`Unmasked Gateway Log Inspection`)**:
  - Theo yêu cầu vận hành & kiểm thử, dữ liệu ghi vào `PaymentGatewayLog` được giữ nguyên bản (không mã hoá/che giấu `***` đối với payload, headers, token hay chữ ký) qua `redactSensitive()` (deep-clone giữ nguyên giá trị) để kỹ sư và kế toán kiểm tra trực tiếp; trong khi đó khóa bí mật cấu hình trong bảng `paymentProvider` vẫn bắt buộc mã hóa **AES-256-GCM (`enc:v1:`)** và che `[CONFIGURED]` trên API.

---

## 5. Đối Soát Chủ Động Qua API Techcombank V2 (`TcbEcomReconcileReportService` & `TcbReconcileExcelHelper`) & Trải Nghiệm Storefront

- **Tách Biệt Host Thanh Toán & Host Báo Cáo Đối Soát V2 Trên Non-Prod (`resolveTcbReconcileTarget`)**:
  - Trên môi trường Non-Production (UAT), Techcombank vận hành 2 host khác nhau:
    - **Payment / Inquiry / Token Host (`ecomBaseUrl` / `TCB_ECOM_GATEWAY_URL`)**: `https://api-uat.onemount.dev`
    - **Reconciliation Report V2 Host (`ecomReconcileBaseUrl` / `TCB_ECOM_RECONCILE_GATEWAY_URL`)**: `https://api-payment-uat.vinid.dev` kèm đường dẫn có tiền tố `/ecom-gateway/partners/payment/v2/transaction/reconciliation-report` (`TCB_ECOM_RECONCILE_REPORT_GATEWAY_PATH`).
  - Hàm `resolveTcbReconcileTarget()` tự động phân giải độc lập `baseUrl` đối soát, `endpointPath` (chuẩn hóa dấu `/` đầu chuỗi, tự động chọn `/ecom-gateway/partners/payment/v2/transaction/reconciliation-report` khi host là `*.vinid.dev`, hoặc bóc tách `origin` + `pathname` nếu người dùng dán Full URL vào `ecomReconcileEndpoint` / `ecomReconcileBaseUrl`) và giữ nguyên `paymentBaseUrl` cho `SHARED_OAUTH2` Token & `fallbackFetchViaTransactionInquiry`.
- **`HTTP GET` Kèm Body Mã Hóa `RSA_AES256`, Tự Động Fallback `GET -> POST` Trên Cloudflare Worker (`Error 1101`) & Dual-Mode Token**:
  - Endpoint `GET /partners/payment/v2/transaction/reconciliation-report` yêu cầu truyền payload mã hóa `RSA_AES256` trong body của lệnh `HTTP GET` (`this.httpService.request({ method: 'GET', url, data: activeRequestBody, headers, timeout })`).
  - Khi đi qua môi trường UAT đứng sau **Cloudflare Worker** (`api-uat.onemount.dev`), chuẩn W3C Fetch API trong V8 Worker runtime cấm `GET`/`HEAD` có `body` và trả về HTTP 500 `Error 1101: Worker threw exception` (`cloudflare_error: true, retryable: false`). `TcbEcomHttpService` bắt buộc **tự động chuyển đổi sang `method: 'POST'`** (ký lại Timestamp & Signature mới và lưu vào `preferredMethodByAction`), bóc tách `error_code`, `title`, `detail`, `ray_id` qua `extractCloudflareOrGatewayErrorInfo()`, và không retry lặp lại cùng một `GET` request khi `retryable === false`.
  - Hỗ trợ `ecomReconcileAuthMode`: `'SHARED_OAUTH2'` (mặc định dùng chung OAuth2 Token) hoặc `'ENCRYPTED_TOKEN_API'` (gửi JSON mã hóa `RSA_AES256` kèm `audience` tới `POST /partners/payment/transaction/token`).
- **Cô Lập Từng Pháp Nhân & Đối Soát Dự Phòng 2 Tầng Qua API Inquiry (`fallbackFetchViaTransactionInquiry`)**:
  - Vòng lặp `for (const creds of targetProviders)` trong `executeReconciliation()` bắt buộc bọc `try/catch` cô lập từng Pháp nhân (`PICO` / `NK`).
  - Nếu endpoint báo cáo lô V2 gặp sự cố trên UAT cho một Provider, tự động kích hoạt `fallbackFetchViaTransactionInquiry()` (`POST /partners/transaction/inquiry`) cho các giao dịch nội bộ có `extTransId` trong kỳ đối soát để đảm bảo đối soát và tự động gạch nợ không bị gián đoạn.
- **Bảo toàn Mã hạch toán (`ft_id` / `ftId`) trong Đối soát TCB Ecom**:
  - Khi rơi vào nhánh dự phòng `fallbackFetchViaTransactionInquiry`, bắt buộc gọi `extractTcbInquirySettlementFields(inqData)` để trích xuất `ft_id`, `transaction_reference`, `transaction_time`, `value_date`, `card_number`, `approval_code` (kèm fallback từ `PaymentTransaction` nội bộ).
  - Trong `ReconcileRowResult`, luôn trả về `cnowFtId` (`item.ft_id || matchedDoc?.ftId`) để hiển thị và xuất Excel; trong `updateReconcileFields`, chỉ cập nhật `ftId` khi có giá trị thực tế (cấm ghi đè `undefined`).
- **Quy Tắc Đối Chiếu 5 Trạng Thái & Gạch Nợ Bù An Toàn**:
  - Phân loại 5 trạng thái đối soát (`PaymentReconcileStatus`): `MATCHED`, `REFUNDED`, `AMOUNT_MISMATCH`, `MISSING_IN_CNOW`, `MISSING_IN_BANK`.
  - **Chỉ tự động gạch nợ bù (`markTransactionPaid`)** cho giao dịch đang `INITIAL`/`FAILED` khi bản ghi ngân hàng có `transaction_type = 'SALE'` và khớp 100% số tiền (`|transaction_amount - existingTx.amount| <= 0.01`).
  - Xuất báo cáo Excel 2 Sheets qua `TcbReconcileExcelHelper` (Sheet 1: *Chi tiết Đối soát TCB* 35+ cột chuẩn Spec v1.1/v1.2; Sheet 2: *Giao dịch Chênh lệch*).
- **Đồng Bộ Trạng Thái Callback Return (`returnStatus`, `forceNew`) & Thông Báo Lỗi Thân Thiện Trên Storefront (`nk-*-web`, `ecom-*-web`)**:
  - Tách hoàn toàn API `/user/api/payment/tcb-ecom/create` khỏi cờ `isEnableEcopayPayment` cũ; khi khách hàng quay về từ cổng TCB (`?tcbReturn=1&paymentStatus=...`), Storefront truyền `returnStatus` lên API status để Backend chủ động gọi Inquiry TCB hoặc chuyển `INITIAL -> FAILED`, và truyền `forceNew: true` khi bấm *"Thanh toán lại"* để sinh mã `transCode` mới (`${orderCode}_${suffix}`).
  - Mọi lỗi xác thực, kết nối hoặc cấu hình giữa TCB và Cnow (`4001001`, `4001002`, `40000005`, `4010000`, `101`, `102`, `104`, `INIT_FAILED`, `500`) trên Storefront bắt buộc ẩn chi tiết kỹ thuật và chỉ hiển thị thông báo thống nhất: *"Hình thức thanh toán đang bị lỗi, vui lòng liên hệ với CSKH hoặc chọn hình thức thanh toán khác."*

---

## 6. Kiến Trúc Hợp Nhất 5 Cổng (`TCB_ECOM`, `CYBERSOURCE`, `VA`, `ONEPAY`, `PAYOO`) & Gia Cố Bảo Mật Toàn Cục (`ADR-0019`, Anti-pattern #69, #70)

- **Chuẩn Hóa Trường `gateway`, Nhãn Hiển Thị UI & Suy Luận Tương Thích Ngược (`resolvePaymentProviderGateway`)**:
  - Mọi bản ghi `PaymentProviderModel` định danh cổng qua trường `gateway: PaymentProviderGateway` (`TCB_ECOM`, `CYBERSOURCE`, `VA`, `ONEPAY`, `PAYOO`); đối với điều phối phương thức thanh toán trên đơn/giỏ hàng (`PaymentGatewayType`), phân biệt rõ `TCB_ECOM`, `CYBERSOURCE`, `TCB_VA`, `ONEPAY`, `PAYOO` kèm `activeGateway` và `gateways[]`.
  - **Quy chuẩn nhãn hiển thị UI (`vi.json`, `en.json`, Storefront Modal)**: Sử dụng tên viết tắt ngắn gọn, không gắn cứng phiên bản spec vào nhãn giao diện: **`TCB Ecom PGW`** (thay cho `Techcombank Ecom (v1.2.5)`), **`TCB CyberSource`**, **`TCB VA (H2H)`**.
  - Trong `resolvePaymentProviderGateway()`, bắt buộc kiểm tra các trường đặc trưng của `VA` (`systemName`, `eksPrivateKey`, `pgpPrivateKey`, `noOfVariableLayer`) **trước** `merchantSecretKey` của `CYBERSOURCE`.
- **Quy Tắc Suy Diễn Hình Thức Bán (`allowSale`) Từ Nguồn Đơn Hàng (`resolveOrderSourceAllowSale` — Anti-pattern #70)**:
  - Trong tầng Điều phối Hình thức Thanh toán, Cổng thanh toán & Trả góp (`core`, `ecom-ecommerce`, `ecom-finance`, `ecom-admin`):
    - **Đơn không rõ nguồn (`!order.source` hoặc `orderSource == null`) bắt buộc mặc định là `AllowSaleType.OFFLINE` (`'offline'`)** vì đơn tạo từ POS/Sale App tại siêu thị (`platform: APP`, `mode: MANUAL`) không gắn `order.source`.
    - Nếu bản ghi `OrderSource` có `allowSale` tường minh (`'online' | 'offline' | 'b2b'`) $\rightarrow$ ưu tiên `source.allowSale`.
    - Nếu chưa có `source.allowSale`, suy diễn từ `source.group`: `warehouse` $\rightarrow$ `offline`; `agency` / `enterprise` $\rightarrow$ `b2b`; `website` / `market` / `teleSale` / `social` / `dropship` $\rightarrow$ `online`; thiếu hoặc không rõ `group` $\rightarrow$ `offline`.
    - Riêng API Giỏ hàng (`ShoppingCartController`) và trang Chi tiết Sản phẩm (`getProductInstallmentView`) trên Storefront truyền tường minh `AllowSaleType.ONLINE`. Không tự ý thay đổi logic kiểm tồn kho tại `OrderService.validateInventory()`.
- **Chặn Cứng `paidAmount <= 0` / `NaN`, Dung Sai Số Thực IEEE 754 & Atomic CAS Consumer**:
  - Mọi hàm kiểm tra lệch số tiền (`isPaidAmountMismatch` trên TCB Ecom, TCB Domestic, OnePay, Payoo) bắt buộc trả về `true` (`AMOUNT_MISMATCH`) ngay khi `expectedAmount > 0` mà `!Number.isFinite(paidAmount) || paidAmount <= 0` hoặc lệch vượt dung sai IEEE 754 ($\le 0.01\text{ VND}$).
  - Trong `handleAmountMismatch`, kiểm tra `if (params.paidAmount !== undefined && params.paidAmount !== null)` (cấm dùng falsy check `if (params.paidAmount)`) để lưu chính xác `bankTransactionAmount: 0`.
  - Trong `PaymentTransactionConsumerService`, bắt buộc dùng điều kiện nguyên tử `{ _id: trans._id, status: { $ne: PaymentTransactionStatus.SUCCESS } }` và chỉ phát `TopicFinanceOrderPaidMessage` khi cập nhật thành công (`updated === true`), chống nhân đôi `incPaidAmount` bên WMS.
- **Tiện Ích Bảo Mật Dùng Chung (`PaymentSecurityHelper`) & Đồng Bộ Đa Pod**:
  - Sử dụng `PaymentSecurityHelper.timingSafeEqualHex()` cho mọi phép so sánh HMAC hex, `sanitizeRedirectUrl()` chống Open Redirect (`CWE-601`), `sanitizeFileName()` + `os.tmpdir()` cho file SFTP đối soát, và `redactSensitive()` với 24 khóa nhạy cảm.
  - Khi nhận `TopicPaymentProviderConfigUpdatedMessage`, consumer bắt buộc gọi cả `TcbEcomKeyService.reloadCache()` và `PayooService.invalidateInstallmentBanksCache()`.

### 6.1. Gắn Nhà Cung Cấp Tài Chính (`partnerId`) Cho PGW, Bảo Toàn `providerId` & Chặn `CastError` (`pgw-partner-attribution-guards-1`)
- **Dropdown `partnerId` trên Cấu hình PGW (`ecom-admin` $\leftrightarrow$ `ecom-iam` $\leftrightarrow$ `ecom-finance`)**:
  - Mỗi cấu hình `PaymentProvider` chọn tối đa 1 Nhà cung cấp (`partnerId`) lấy từ `Partner` với `isFinancialPartner = true`, **KHÔNG lọc theo `legalEntityCodes`** của cấu hình PGW (vì bản ghi Nhà cung cấp tài chính trên `/#/page/provider` dùng chung đa pháp nhân `['PICO', 'NK']`).
  - Định dạng nhãn hiển thị `${code} - ${shortName || name}` qua helper dùng chung tại FE (`formatPaymentPartnerLabel`, `resolvePaymentPartnerDisplay` trong `payment-provider.model.ts`) và BE (`formatPartnerDisplayName` trong `payment-partner.helper.ts`).
- **Tách Rạch Ròi `partnerId` vs PGW `providerId` Khi Sửa Giao Dịch (`preservePgwProviderId`)**:
  - Giao dịch thủ công trước đây từng mượn `PaymentTransaction.providerId` lưu `Partner._id`, trong khi giao dịch cổng (`ONEPAY`, `PAYOO`, `TECHCOMBANK`, `MSB`, `CYBERSOURCE`, kể cả `WAIT_TO_CONFIRM`/`INITIAL`/`FAILED`/`PROCESSING` và `BANK_TRANSFER`/`QR_PAY` qua PGW) dùng `providerId` để tham chiếu `PaymentProvider._id` (phục vụ IPN `paymentProviderRepository.findById(trans.providerId)` & cron đối soát).
  - Do UI Chi tiết Đơn hàng hiển thị nút **Sửa** cho mọi giao dịch `status !== 'success'`, **CẤM** nạp nhầm `PaymentProvider._id` vào dropdown Nhà cung cấp hoặc gửi/lưu `providerId: null` khi chỉnh sửa giao dịch PGW:
    + **FE (`PaymentComponent`)**: Tách `editingOriginalPgwProviderId` + cờ `isGatewayManagedTransaction`, giữ nguyên `providerId` gốc của PGW khi submit.
    + **BE (`PaymentTransactionService.updatePayment` + `resolveManualTransactionPartnerFields`)**: Kiểm tra `existingIsPgw` (`gateway`, `isPgwProviderType(provider)`, phương thức `INSTALLMENT`/`CREDIT_CARD`/`ATM`/`ONLINE`, hoặc tìm thấy trong `PaymentProviderRepository`) và bật `preservePgwProviderId: true` để cho phép cập nhật `partnerId` độc lập mà **tuyệt đối không xóa `providerId`**.
- **Chuỗi Ưu Tiên Enrich Đa Tầng & Guard `isObjectIdOrHexString`**:
  - Đọc chéo `@transitional-read-only` (`.lean()` + `fields` tối thiểu) giải quyết thông tin Nhà cung cấp theo thứ tự: `direct partnerId` $\rightarrow$ `PaymentProvider.partnerId` (fallback động từ cấu hình PGW) $\rightarrow$ `legacy manual providerId` $\rightarrow$ `Order PAY_DEBT entity`.
  - Mọi truy vấn `BaseRepository.findById(id)` / `list({ _id: { $in: ids } })` vào `PartnerRepository` hoặc `PaymentProviderRepository` **bắt buộc kiểm tra `isObjectIdOrHexString(id)`** trước khi gọi Mongoose (`resolvePartnerIdInput` trả `400 BadRequestException` khi đầu vào ghi sai định dạng; các helper enrich đầu đọc bỏ qua ID không hợp lệ như `PAY_DEBT` pseudo-id để tránh `CastError` HTTP 500).

---

## 7. Chuẩn Giao Thức Cổng Thanh Toán & Trả Góp PayooPGW (`PayooHosted` Iss2/Rev16 — `PayooService` & `PayooPaymentService`)

Chi tiết đầy đủ về các endpoint, công thức `SHA512`, mã lỗi, danh sách thẻ Test (`v2.15`), Postman Collection và cấu hình Sandbox Nguyễn Kim (`SB_NguyenKim` / `ShopID: 11793`) xem tại [payoo-hosted-integration-spec.md](file://{{WORKSPACE_ROOT}}/.agents/skills/payment-gateway-finance/references/payoo-hosted-integration-spec.md).

- **Mô Hình `PayooHosted` 1 Bước & Bất Biến Tách Bạch IPN vs Redirect (`Mục 2.2, 4.4.1, 4.4.2`)**:
  - **Khởi tạo Link (`POST {host}/checkout`, Mục 4.2.2)**: Sandbox `https://newsandbox.payoo.ai/v2`, Production `https://payoo.vn/v2`. Với luồng trả góp 1 bước, truyền `payment_group: 'installment'`, `method: 'installment'` và `installment: { tenors: "<term>" }` (thuộc tập `{3, 6, 9, 12, 15, 18, 24, 36}`); khách hàng chọn Ngân hàng, loại thẻ (`VISA`/`MASTER`/`JCB`), nhập thẻ và OTP trên trang Payoo.
  - **Redirect (`GET /external/api/payment/payoo/return`, Mục 4.4.1)**: Chỉ xác thực `checksum` (`SHA512(ChecksumKey.order_no[.token].status)`) và chuyển hướng hiển thị kết quả trên Storefront; **TUYỆT ĐỐI KHÔNG** dùng Redirect để xác nhận hoặc cập nhật trạng thái thanh toán của đơn hàng.
  - **IPN Server-to-Server (`POST /external/api/payment/payoo/ipn`, Mục 4.4.2)**: Nguồn sự thật duy nhất (SSOT) để xác nhận thanh toán cuối cùng (`PaymentStatus === 1`). Bắt buộc bọc trong Redis lock `lock:payoo:ipn:${OrderNo}`, kiểm tra `Math.round(Number(data.OrderCash)) === Math.round(trans.amount)` (chặn cứng `<= 0` hoặc lệch tiền $\rightarrow$ `AMOUNT_MISMATCH`), cập nhật nguyên tử `{ status: { $ne: SUCCESS } }` và phản hồi `{"ReturnCode": 0, "Description": ""}` trong 3–5 phút (Payoo retry trong 48h nếu không nhận được `ReturnCode: 0`).
- **Quy Chuẩn Băm `SHA512` & Ràng Buộc Dữ Liệu Payoo (`Mục 4.1.1, 4.2.2, 4.2.5, 4.2.6, 4.3.4`)**:
  - Payoo dùng **`SHA512` thuần** (UTF-8 $\rightarrow$ lowercase hex) nối trực tiếp với `ChecksumKey` đã giải mã qua `MasterCryptoHelper.decrypt()`, so sánh hằng thời gian bằng `PaymentSecurityHelper.timingSafeEqualHex()`.
  - Với IPN `SecureHash`, kiểm tra khớp trên cả `${ChecksumKey}${ResponseData}${ip}` (theo tài liệu Mục 4.4.2 tr.136 với `clientIps` + `providerInfo.ipnSourceIps`) và `${ChecksumKey}${ResponseData}`.
  - `order_no` giới hạn tối đa **32 ký tự** thuộc `[A-Za-z0-9_]` (`sanitizeOrderNo`); tái sử dụng cùng `order_no` cho giao dịch chưa `SUCCESS` thuộc cùng `ShopID` để cập nhật pre-order, và chỉ tạo hậu tố `_${attempt}` mới khi gặp mã lỗi trùng đơn đã thanh toán (`400`, `407`, `411`).
  - `order_description` (bắt buộc từ Rev 2.2), `shop_back_url`, `notify_url` phải `encodeURIComponent`; dùng thẻ `<br>` thay vì `<br/>` self-closing.
  - Đối soát trạng thái và bù phí trả góp thực tế (`InstallmentPeriod`, `InstallmentMoneyTotal`, `PYTransId`) qua Backend Business API `POST {bizHost}/GetOrderInfo` (`https://biz-sb.payoo.ai/BusinessRestAPI.svc` / `https://biz.payoo.vn/BusinessRestAPI.svc`) với bộ header `APIUsername`, `APIPassword`, `APISignature` và `SecureHash = SHA512(ChecksumKey + RequestData)`.
  - Trong cron đối soát `executePayooReconcile()`, bắt buộc bọc Redis lock cả cấp cron (`lock:payoo:reconcile`) và cấp giao dịch (`lock:payoo:reconcile-tx:${trans._id}`) trong `finally`, ưu tiên `trans.createdAt` trước `trans.updatedAt` trong `resolvePayooOrderDate()` (tránh lỗi `ResponseCode = 7/8` khi qua ngày mới), lưu `PYTransId` cho `extTransId`, quét cả `INITIAL`/`PROCESSING`/`WAIT_TO_CONFIRM` kèm cửa sổ cứu `TIMEOUT`/`FAILED` 2 giờ, và cập nhật đồng bộ `reconcileStatus = MATCHED` khi backfill phí.
- **Payoo Pre-Create Inquiry Guard (`assertOrInquireActivePayooSessions`) & Quy Tắc `minAmount` Theo Đơn Vị SP Sau CK**:
  - Trước khi sinh link trả góp Payoo mới (từ Storefront hoặc nút *"Lấy link trả góp"* trên `ecom-admin`), bắt buộc quét các giao dịch `WAIT_TO_CONFIRM` của đơn thuộc cùng `providerId` và gọi `GetOrderInfo`:
    - Nếu `OrderStatus` thuộc tập đã thanh toán (`PAYOO_ORDER_STATUS_PAID`) và khớp số tiền (`isPayooAmountMatched`) $\rightarrow$ tự động gạch nợ ngay qua `markTransactionPaid()` và ném `SYSTEM_CODE.PAYOO_TRANSACTION_ALREADY_PAID` (Admin tự reload chi tiết đơn; Storefront tự chuyển hướng sang `/checkout/payoo/installment`).
    - Nếu chưa thanh toán nhưng link cũ vẫn còn hạn (`!isPayooLinkExpired`, mặc định `validityMinutes = 30` phút) và `forceCancelPrevious !== true` $\rightarrow$ chặn tạo đè bằng `SYSTEM_CODE.PAYOO_ACTIVE_SESSION_EXISTS` để Admin hiển thị modal đếm ngược kèm nút xác nhận *"Hủy link cũ và tạo mới"* (`forceCancelPrevious: true`).
  - Trong `PaymentTransactionRepository.remakeQuery()`, trường `transCode` **BẮT BUỘC khớp chuỗi chính xác (`Exact String Match` đã `.trim()`)**, tuyệt đối cấm bọc `new RegExp` làm `COLLSCAN` và khớp nhầm giao dịch gốc `ORD` sang các lần thử lại `ORD_1`, `ORD_2`.
  - Ngưỡng `minAmount` của gói trả góp một phần (`InstallmentPackage`) được kiểm tra trên **giá trị từng đơn vị sản phẩm sau phân bổ chiết khấu/voucher** (*"Giá trị tối thiểu của SP sau CK"*), không gắn cứng thông báo yêu cầu tổng đơn hàng tối thiểu `3.000.000đ` trên giỏ hàng Storefront.

---

## 8. Chuẩn Giao Thức Cổng Thanh Toán & Trả Góp OnePay (`HD01-KT-TS` v1.2 & Installment Spec v2.4 — `OnepayService` & `OnepayPaymentService`)

Chi tiết đầy đủ về 4 bộ tài khoản Sandbox MTF (`TESTMERCHANT`, `TESTTRAGOP`, `TESTPR`, `TESTTOKENOP`), tập tham số `vpc_CardList`, thuật toán `HMAC-SHA256`, `QueryDR API`, 29 mã lỗi `vpc_TxnResponseCode`, 26 mã Swift Code trả góp, 42 mã BIN nội địa và 26 Test Cases nghiệm thu xem tại [onepay-integration-spec.md](file://{{WORKSPACE_ROOT}}/.agents/skills/payment-gateway-finance/references/onepay-integration-spec.md).

- **Khởi Tạo Payment Request (`GET {host}/paygate/vpcpay.op`) & Lấy Biểu Phí Trả Góp (`GET {host}/msp/api/v1/merchants/{merchantID}/installments`)**:
  - Sandbox MTF: `https://mtf.onepay.vn`, Production: `https://onepay.vn`.
  - Mọi trường số tiền truyền sang cổng (`vpc_Amount`, `vpc_ItaFeeAmount`) **bắt buộc nhân với `100`** (`${payAmount * 100}`, không có dấu thập phân/phân cách nghìn); riêng API `/installments?amount={amount}` truyền số tiền VNĐ nguyên bản chưa nhân 100.
  - Giao dịch trả góp yêu cầu số tiền tối thiểu **`3.000.000 VND`** (`INSTALLMENT_MIN_AMOUNT = 3000000`, hoặc theo `minAmount` của gói `InstallmentPackage` đang áp dụng). Hỗ trợ cả 2 chế độ: chọn ngân hàng/kỳ hạn trực tiếp trên cổng OnePay (`generalv2` / chế độ gói `InstallmentPackage`) hoặc chọn trước trên Merchant truyền `vpc_ItaBank`, `vpc_ItaTime`, `vpc_ItaFeeAmount`, `vpc_Theme = 'ita'`.
  - Với dịch vụ lưu thẻ (`Tokenization`), tham số `vpc_Customer_Id` là **bắt buộc và duy nhất cho từng khách hàng**; cấm truyền giá trị mặc định dùng chung làm lộ thẻ đã lưu giữa các khách hàng.
- **Quy Chuẩn Chữ Ký `vpc_SecureHash` (`HMAC-SHA256` Hex Key — `Mục II.4.4`)**:
  - Chỉ lấy các tham số có tiền tố `"vpc_"` và `"user_"` (bỏ `vpc_SecureHash`, `vpc_SecureHashType` và các key có giá trị rỗng `""` / `undefined`), sắp xếp tự động theo thứ tự **ASCII phân biệt hoa-thường** (`Object.keys(obj).sort()`), nối chuỗi `key=value` bằng `"&"` trên **giá trị gốc chưa URL-encode**.
  - Khóa `merchantHashCode` sau khi giải mã `MasterCryptoHelper.decrypt()` là chuỗi Hexa, bắt buộc **parse từ Hex sang byte array** (`CryptoJS.enc.Hex.parse(decryptedHashCode)`) trước khi băm `HMAC-SHA256` và xuất chuỗi Hexa **64 ký tự in hoa (`UPPERCASE`)**.
  - **Cấm gọi `.trim()`** lên chuỗi hex `merchantHashCode` sau khi giải mã (`decrypt()`). Trong cron đối soát `OnepayService.reconcile()`, bọc Redis lock `lock:onepay:reconcile:${provider._id}` trong `finally`, quét `$in: [INITIAL, WAIT_TO_CONFIRM, PROCESSING, SUCCESS]` (vì `createPaymentLink()` khởi tạo ở `WAIT_TO_CONFIRM`, đồng thời đối soát 2 chiều `SUCCESS` chưa `MATCHED`) và cửa sổ SFTP `/outbox` 4 ngày (`0..-3d`).
  - Trường `vpcPassword` của `OnepayPaymentProviderInfo` (`QueryDR API`) bắt buộc đồng bộ qua 3 lớp: `core` model $\rightarrow$ `PaymentProviderAdminService` (`ENCRYPTED_INFO_FIELDS` + `ALL_SENSITIVE_INFO_FIELDS` mã hóa AES-256-GCM, masking `[CONFIGURED]`, Safe Preserve) $\rightarrow$ `ecom-admin` input `type="password"`.
  - Xác thực chiều về bằng `PaymentSecurityHelper.timingSafeEqualHex(signature, query.vpc_SecureHash)` kết hợp kiểm tra khớp `vpc_Merchant`.
- **Xử Lý `ReturnURL` / `IPN` (`GET /external/api/payment/onepay/ipn`), `QueryDR` & Đối Soát SFTP (`/outbox`)**:
  - Chỉ xác nhận thành công khi `query.vpc_TxnResponseCode === '0'` (so sánh chuỗi chặt, chống ép kiểu lỏng biến mã chữ `B`, `D`, `E`, `F`, `U`, `Z` thành `0`) VÀ `vpc_SecureHash` hợp lệ. Nếu `vpc_TxnResponseCode === '0'` nhưng sai `vpc_SecureHash` (Test Cases `SEC-02`, `OC-05`), giữ giao dịch ở trạng thái `WAIT_TO_CONFIRM` (`pending`), không lên `SUCCESS` và không đánh `FAILED`.
  - Bọc xử lý IPN trong Redis lock `lock:onepay:ipn:${transCode}` (TTL 30s), kiểm tra `paidAmount = Number(vpc_Amount) / 100` khớp `trans.amount` (chặn `<= 0` / lệch tiền $\rightarrow$ `AMOUNT_MISMATCH`), cập nhật nguyên tử `{ _id: trans._id, status: { $ne: SUCCESS } }` và gắn cờ `TERM_NOT_IN_PACKAGE` nếu khách chọn kỳ ngoài gói.
  - Phản hồi IPN chuẩn OnePay: HTTP `200` kèm `responsecode=1&desc=confirm-success` (hoặc `responsecode=0&desc=confirm-fail`); khi nhận HTTP $\ne 200$, OnePay tự động retry **3 lần, cách nhau 50 giây**.
  - Truy vấn `QueryDR` (`POST {host}/msp/api/v1/vpc/invoices/queries`, sau 15–30 phút): kiểm tra `vpc_DRExists` (`Y`/`N`) đầu tiên; mã `100`/`300` là đang xử lý $\rightarrow$ tiếp tục query; kết hợp đối soát CSV hàng ngày qua SFTP `/outbox` (`OnepayService.reconcile()`).

---

## 9. Chốt Chặn Pre-Create Inquiry Guard (Fail-Closed), Định Danh Phiếu Thu & Đồng Bộ Chứng Từ Liên Quan (`tcb-precreate-inquiry-guard-1`)

- **Pre-Create Inquiry Guard (`inspectPriorAttemptsBeforeCreate` — Fail-Closed)**:
  - Trước khi sinh hậu tố `transCode` mới (`PaymentSecurityHelper.buildNextTransCode(order.code, usedTransCodes, '-', 25)`), bắt buộc bọc trong Redis lock theo đơn hàng (`lock:tcb:create:${orderCode}`) và quét toàn bộ các `PaymentTransaction` trước đó của đơn thuộc danh sách `providerId` của **TCB Ecom** (cô lập tuyệt đối khỏi `TCB_VA` Virtual Account) có `extTransId` và `bankConfirmedFinal !== true` (kể cả bản ghi đã bị client/timeout hạ về `FAILED`).
  - Gọi trực tiếp `POST /partners/transaction/inquiry` tới Techcombank cho từng giao dịch cũ:
    - **`SUCCESS` (khớp số tiền)**: Tự động gạch nợ ngay qua `TcbEcomSettlementService.markTransactionPaid()`, gắn `bankConfirmedFinal: true`, và trả về HTTP `200` kèm `{ alreadyPaid: true, status: 'SUCCESS' }` để 5 Storefronts hiển thị xác nhận đã thanh toán & làm mới chi tiết đơn hàng (không mở QR/cổng mới).
    - **`PROCESSING` / `AMOUNT_MISMATCH` / Trạng thái lạ / Lỗi mạng hoặc RSA Inquiry**: Chặn tạo giao dịch mới (`BadRequestException` — **Fail-Closed**) để bảo vệ khách hàng tuyệt đối khỏi rủi ro trừ tiền 2 lần khi IPN bị trễ/lỗi.
    - **`PENDING` (chưa thu tiền) / `FAILED` / `CANCELED` / `EXPIRED`**: Ghi nhận `bankConfirmedFinal: true` cho các trạng thái kết thúc của ngân hàng và cho phép khởi tạo phiên mới an toàn.
  - Cấm dùng `updateMany` đánh dấu mù `SUPERSEDED_BY_NEWER_ATTEMPT` trong cron `TcbEcomService.reconcile()`.
- **Định Danh Chứng Từ Thu Độc Lập & Bảo Vệ Lịch Sử Đối Soát**:
  - Khi `insert()` vào `PaymentTransactionRepository`, **KHÔNG gán đè `code: order.code`** để repository tự sinh mã phiếu thu chuẩn duy nhất (`CC...`, `AT...`, `ON...`), lưu `orderCode = order.code` và `transCode` có hậu tố cho cổng ngân hàng.
  - Tính số tiền cần thu còn lại `payableAmount = Math.max(0, (order.totalRevenue ?? order.totalAmount ?? 0) - paidAmount)`.
  - Loại trừ các bản ghi có `extTransId` hoặc `reconcileStatus` khỏi job dọn dẹp 3 ngày (`ClearPaymentTransactionConsumerService`).
- **Đồng Bộ Đầy Đủ Chứng Từ Hạ Nguồn**:
  - `TcbEcomSettlementService` lưu đủ trường đối soát/thẻ (`ftId`, `transactionReference`, `bankCode: 'TCB'`, `bankType: 'TCB'`, `bankTransactionAmount`, `cardType`, `cardNumber`, `approvalCode`, `method`, `staffId`, `paidAt` theo `parseTcbTransactionTimeMs`) và phát đồng thời `TopicFinanceOrderPaidMessage`, `TopicFinanceSyncPaymentTransactionMessage` cùng thông báo In-App cho nhân viên (`ActivityType.PAYMENT_TO_COLLECT`).
  - `OrderPaidConsumerService` (`ecom-ecommerce`) cập nhật `OrderDebtReport` (`publishOrderDebtReportUpdate`), gửi tổng `paidAmount` lũy kế idempotent sang `QueueInventoryGoodsIssueUpdatePaymentMessage`, và phát `TopicEcommerceSaleOrderCompletedMessage` khi đơn đã `SHIPPED`/`PARTIAL_SHIPPED` và thu đủ tiền; `GoodsIssusUpdatePaymentConsumerService` (`ecom-inventory`) `await updateMany` cập nhật nguyên tử cả `paidAmount` và `debt` trên `GoodsIssueReceipt`.
  - **Kiểm tra đúng DB môi trường khi điều tra đơn/giao dịch thực tế**: Trước khi kết luận đơn hàng không có bản ghi giao dịch hay thiếu thông báo, luôn xác minh mã đơn đó thuộc môi trường **Beta/Dev** (`dev_*`) hay **UAT** (`uat_*`) thay vì mặc định tái sử dụng connection string của lượt hội thoại trước; đồng thời phân biệt rõ bản ghi `verifyVA` (mới là bước ngân hàng kiểm tra hợp lệ tài khoản lúc khách quét QR, chưa thu tiền) với callback IPN gạch nợ thật (`payVA` / `SUCCESS`).
  - **Phân Tách Rạch Ròi 2 Ngữ Cảnh Pháp Nhân Khi Sinh Mã Thanh Toán (`generateQRUrl` / `findForBranch` vs `paymentUrlVisa`)**:
    1. *Luồng Nhân viên Giao hàng / App POS thu hộ QR VA (`app-api` / `admin-api` `generateQRUrl`, `findForBranch`, `payment-transaction.service.ts`)*: `branchCode` và `legalEntityCode` **BẮT BUỘC đi đôi theo Chi nhánh của Nhân viên thu tiền (`staffBranch?.code` & `staffBranch?.legalEntityCode`)**. Tuyệt đối **CẤM** truyền `order.legalEntityCode` ghép với `staffBranch.code` (sẽ ghép chéo prefix `M386` của TCB NK với mã chi nhánh `KV020` của Pico thành `M386KV02099644620` khiến ngân hàng báo `"Tài khoản không đúng"` tại `verifyVA` và lệch sổ quỹ chi nhánh thu hộ — sự cố P0 đơn `HYQTNP2611149638` ngày 14/11).
    2. *Luồng Khách hàng tự thanh toán Online (`user-api` Storefront, `paymentUrlVisa` Hosted Checkout TCB/CyberSource, link Payoo/OnePay)*: Luôn giữ fallback `generateVisaPaymentUrl` (`${websiteUrl}/checkout/payment?orderNumberId=...`) cho App POS khi chưa có phiên Hosted Checkout, và **bắt buộc suy diễn `legalEntityCode` thuần từ chính đơn hàng (`order.legalEntityCode` / `order.branchCode`)** — không lấy theo chi nhánh nhân viên đang đăng nhập.

---

## 10. Chuẩn Bố Cục Thư Mục `ecom-finance/src/` & Đồng Bộ Bắn FCM Khi Gạch Nợ (`PaymentStaffNotifyService`)

- **Bố Cục Phân Tầng Phẳng Một Chiều Trong `ecom-finance/src/` (`finance-architecture-invariants.spec.ts`)**:
  - **`src/consumers/`**: Nơi **duy nhất** chứa các RabbitMQ Consumer (`extends BaseMessageReceivedService`) tại `src/consumers/services/` và đăng ký queue/fanout topic tại `src/consumers/controllers/*.controller.ts` (`FinanceConsumerController.onApplicationBootstrap()`). **CẤM** đặt consumer hoặc `implements OnApplicationBootstrap` bên trong `src/modules/*`.
  - **`src/helpers/`**: Nơi **duy nhất** chứa toàn bộ file `*.helper.ts` thuần không trạng thái (`master-crypto.helper.ts`, `tcb-crypto.helper.ts`, `payoo-protocol.helper.ts`, `redact-sensitive.helper.ts`, v.v.). **CẤM** tạo subfolder `helpers/` bên trong `src/modules/<gateway>/` hoặc `src/apis/*`.
  - **`src/modules/<gateway>/`**: Giữ cấu trúc **phẳng đồng nhất** (`tcb`, `tcb-ecom`, `msb`, `onepay`, `payoo`, `installment`, `payment-transaction`) chỉ gồm `<gateway>.module.ts`, `*.service.ts`, `<gateway>.const.ts` và `models/` (nếu cần) — áp dụng nguyên tắc **Minimal File Footprint**, không tự ý chẻ thêm sub-service files hay thư mục con `consumers/`, `helpers/`, `services/` bên trong `src/modules/<gateway>/`.
- **Đồng Bộ Đầy Đủ 3 Tác Vụ Hậu Gạch Nợ Cho Mọi Cổng Thanh Toán (`PaymentStaffNotifyService` + `publishPaidTransactionEvents`)**:
  - Bất kỳ cổng thanh toán nào (`VA`, `MSB`, `TCB Ecom`, `Payoo`, `OnePay`) khi giao dịch chuyển trạng thái nguyên tử sang `PaymentTransactionStatus.SUCCESS` (tại IPN Webhook, ReturnURL, Pre-Create Inquiry Auto-Settle hoặc Cron/SFTP Reconcile) **BẮT BUỘC** phát đủ bộ 3 tác vụ qua `publishPaidTransactionEvents()` và `PaymentStaffNotifyService` (`src/modules/payment-transaction/payment-staff-notify.module.ts`):
    1. `TopicFinanceOrderPaidMessage` (cập nhật trạng thái thanh toán đơn hàng bên `ecom-ecommerce` / WMS).
    2. `TopicFinanceSyncPaymentTransactionMessage` (đồng bộ báo cáo thu tiền thời gian thực sang `ecom-statistic`).
    3. `PaymentStaffNotifyService.notifyOrderStaffOnPaid(updatedDoc)` (đẩy `QueueNotificationSendInAppNotificationMessage` kiểu `ActivityType.PAYMENT_TO_COLLECT` để `ecom-worker` lưu In-App Notification và bắn Firebase Cloud Messaging FCM tới nhân viên phụ trách đơn, shipper, quản lý chi nhánh & trưởng phòng ban).

---

## 11. Chuẩn Giao Thức QR Động Virtual Account (MSB Pico & TCB PayLink Nguyễn Kim) & Tự Động Gạch Nợ Đơn Hàng (`qr-va-dynamic-settlement-1`)

- **Phân Tách Mã Tài Khoản Định Danh VA Không Giới Hạn 6 Chữ Số (`PaymentHelper.parseVirtualAccount` & `extractVaSingleId` tại `@internal/core`)**:
  - Cấu trúc chuẩn VA: `{servicePrefix}{branchSegment (5 ký tự)}{payType (99|98|96)}{singleId (6+ chữ số)}` (ví dụ Pico MSB: `PRCHO000991234567`, Nguyễn Kim TCB: `M386NK010991234567`).
  - **CẤM** dùng `vaNumber.slice(-6)` làm cắt mất chữ số hàng triệu khi `Order.singleId >= 1,000,000` (7+ chữ số). Bắt buộc tách từ trái sang phải qua `PaymentHelper.parseVirtualAccount(vaNumber, prefixHint)` để lấy trọn vẹn phần đuôi số `singleId`.
  - Khi mở chi nhánh mới chưa khai báo trong `PICO_BRANCH_SERVICE_MAP`, `resolvePicoServiceId()` phải fallback an toàn về prefix mặc định `'PRC'` thay vì quăng lỗi làm sập luồng tạo đơn hàng.
    + Khi kích hoạt fallback `'PRC'`, bắt buộc ghi cảnh báo vận hành `console.warn('[PAYMENT_ALERT] ...')` kèm mã chi nhánh thiếu mapping.
- **Định Tuyến Giải Mã Đa Pháp Nhân & Fallback `PaymentDetail` Trên TCB VA (`TcbPaymentService.decryptInboundVaPayload` & `resolveQrProvider`)**:
  - TCB PayLink gửi `headerRequest.toNm` là `"RETAILS"` / `"M386"` / `"M866"` cho Nguyễn Kim hoặc để trống `toNm = ""` trên gói tin `receiveIpn`.
  - `resolveQrProvider()` phải ánh xạ đầy đủ `RETAILS` / `M386` / `M866` $\rightarrow$ `NK`, truy vấn đồng thời `$or: [{ legalEntityCode }, { legalEntityCodes: legalEntityCode }]` và **bắt buộc loại trừ cấu hình Ecom Gateway** (`'info.serviceType': { $ne: TechcombankServiceType.ECOM_GATEWAY }`).
  - Khi `toNm` trống hoặc lệch, `decryptInboundVaPayload()` duyệt qua danh sách ứng viên `QR_PAY` có `eksPublicKey`/`eksPrivateKey` để thử giải mã AES-256-GCM (xác thực `authTag`) cho tới khi ra JSON hợp lệ.
  - Khi tra cứu `PaymentDetail` theo `{ variableLayer1, providerId }` (TCB) hoặc `{ serviceId: vaCode, providerId }` (MSB) trả về `null` (do Admin tạo lại cấu hình `PaymentProvider` làm đổi `_id`), bắt buộc fallback tra cứu theo `{ variableLayer1 }` / `{ serviceId: vaCode }` / `{ vaAcctNo }`.
- **Chuẩn Hóa Kiểu Số Tiền, Phân Bổ Đơn Tách Cha-Con & Idempotency Trên `PaymentTransactionConsumerService`**:
  - Dùng `parsePositivePaymentAmount()` chuẩn hóa mọi trường tiền từ IPN (`tranAmount`, `Amt.Value`) và file CSV SFTP (`So tien/Amount` có dấu phẩy ngăn cách nghìn `"1,500,000"`) về `number` dương hữu hạn trước khi đẩy vào `QueueFinanceCreatePaymentTransactionMessage`.
  - Dùng `allocateVaPaymentAcrossOrders(compact([order, orderParent]), totalPaidAmount)` để tách số tiền thực thu tối đa theo `unpaidAmount` của đơn con trước, phần dư mới phân bổ sang đơn cha (cấm đẩy nguyên tổng tiền giao dịch vào cả 2 đơn).
  - Tại `PaymentTransactionConsumerService.execute()`:
    - Với `PaymentMethod.BANK_TRANSFER`: nếu có `trimmedTransCode`, tra cứu giao dịch hiện hữu theo `{ orderCode: order.code, provider, transCode: trimmedTransCode }` để chống tạo đúp khi IPN/SFTP gửi lặp; nếu không có `transCode`, không tra cứu gộp theo `{ orderCode, amount, provider, method }` để không ghi đè nhầm khi khách chuyển khoản nhiều lần cùng mệnh giá.
    - Trước khi `insert()`, xóa `sanitizedRequest.code` nếu `code === transCode` hoặc `code === order.code` để `PaymentTransactionRepository` tự sinh mã phiếu thu chuẩn (`CC/AT/ON...`). **Ngoại lệ bắt buộc cho MSB VA**: `MsbPaymentService` giữ nguyên `code: String(transaction.tranSeq || '')` và `PaymentTransactionConsumerService` **không** xóa `request.code` đối với MSB VA để bảo toàn khóa đối soát kế toán/ERP theo `tranSeq`.
  - Khi bổ sung dependency mới vào constructor của Service đã có unit test khởi tạo trực tiếp `new Service(...)` (như `MsbPaymentService`), luôn đặt ở **cuối danh sách tham số kèm `@Optional()`** (`@Optional() private readonly branchRepository?: BranchRepository`).
- **Ưu Tiên Tuyệt Đối `order.paymentUrl` (QR Động VA) & Đồng Bộ Số Tiền Còn Lại Trên Storefront (`src/utils/qr-payment-display.ts`)**:
  - Trên cả `/checkout/confirm` (`QrCodePayment`, `UnifiedOrderConfirmView`) và `/orders/[orderId]` (`PaymentMethodDetail`, `FormRadioGroup`), luôn ưu tiên hiển thị `order.paymentUrl` (QR Động VA chứa tài khoản định danh theo đơn) thay vì URL QR tài khoản CASA tĩnh trong cấu hình `paymentMethods`.
  - Tự động đồng bộ query param `amount` trên URL VietQR theo số tiền còn phải thanh toán `resolveOrderRemainingAmount(order) = max(0, totalRevenue - paidAmount)` (hỗ trợ đơn đặt cọc / trả góp một phần).
  - Bóc tách trực tiếp tên Ngân hàng, Số tài khoản VA động và Chủ tài khoản từ URL VietQR (`parseVietQrDynamicAccountInfo`) để hiển thị và sao chép khớp 100% với mã QR đang quét; fallback dự phòng theo đúng pháp nhân (`PICO` $\rightarrow$ MSB `970426`/`PRC`, `NK` $\rightarrow$ TCB `970407`/`M386`).

### 11.1. Trả Góp Đa Mô Hình (`package` / `legacy` / `not_payoo`), OnePay Giỏ 1 Sản Phẩm, Fail-Open `resolvePaymentMethods()` & `amountForMinCheck` PDP
- **Ba chế độ trả góp chuẩn hóa**: Hệ thống phải xử lý đồng bộ cả 3 chế độ cấu hình trả góp:
  1. `package`: Tính giao thoa giữa gói trả góp theo pháp nhân (`InstallmentPackage`) và báo cáo kỳ hạn từng SKU (`InstallmentTermReport`).
  2. `legacy`: Giữ tương thích phương thức trả góp cổ điển khi gói mới chưa áp dụng.
  3. `not_payoo` (OnePay): Cho phép OnePay trả góp với giỏ đúng **1 sản phẩm** có giá trị sau chiết khấu $\ge 3.000.000$đ ngay cả khi `terms = []` (không phụ thuộc danh sách kỳ hạn cố định của gói Payoo).
- **Fail-Open cô lập trên `resolvePaymentMethods()`**: Bọc xử lý kiểm tra điều kiện độc lập cho từng phương thức thanh toán (`installment`, `creditCard`, v.v.); nếu một phương thức lỗi hoặc không đủ điều kiện chỉ loại/ẩn đúng phương thức đó, tuyệt đối không chặn lan sang `cod` hay QR chuyển khoản.
- **Guard `amountForMinCheck` trên PDP**: Khi kiểm tra `minAmount` trên trang Chi tiết Sản phẩm (`ecom-catalog` / Storefronts), luôn fallback về `amountForMinCheck` (`orderAmount` / giá bán sản phẩm) nếu `line.price` bị rỗng.

---

## 12. Định Tuyến Thẻ Quốc Tế Đa Cổng E2E (`CYBERSOURCE` vs `TCB_ECOM`), Bảo Toàn Schema Mongoose & Hosted Checkout Form POST (`ecom-iam`, `core`, `ecom-ecommerce`, `ecom-finance`, 5 Storefronts)

- **Phân Giải Cấu Hình Đa Quy Tắc Theo Pháp Nhân Tại `ecom-iam` (`resolveBasePaymentMethodsFromConfig`)**:
  - Khi `Setting[PAYMENT_CONFIGURATION_KEY]` lưu cấu trúc đa quy tắc `{ channels, rules }`, **CẤM** duyệt `Object.entries(parsed)` trực tiếp (sẽ sinh phần tử rác `{ method: 'rules' }` và làm rơi `gateways`/`activeGateway`). Bắt buộc phân giải qua `resolveBasePaymentMethodsFromConfig(parsed, legalEntityCode, AllowSaleType.ONLINE, installmentConfig)`.
  - Không gọi lại `applyInstallmentProvider` vô điều kiện sau `resolveBasePaymentMethodsFromConfig` để tránh ghi đè cấu hình chủ đích tắt trả góp (`rule.methods.installment = []`) của pháp nhân.
- **Bảo Toàn Trường Định Tuyến Trên Mongoose Schema Dùng Chung (`core` — `OrderPaymentMethodModel`)**:
  - `OrderPaymentMethodModel` bắt buộc khai báo `@Prop()` tường minh cho `gateways?: string[]`, `activeGateway?: string`, `activeProvider?: string` bên cạnh `method` và `provider` để Mongoose strict mode không âm thầm cắt bỏ khi `OrderRepository.insert()` lưu đơn hàng.
- **Suy Diễn `order.payment.gateway` Theo `activeGateway` Tại `ecom-ecommerce`**:
  - Vì `provider === 'techcombank'` đại diện cho cả `TCB_ECOM` (Nguyễn Kim) và `CYBERSOURCE` (Pico), khi khởi tạo hoặc đổi phương thức thanh toán sang `creditCard`, bắt buộc gán `gateway = matchedMethod?.activeGateway || matchedMethod?.gateways?.[0]` trước khi fallback, tuyệt đối không gán cứng `'TCB_ECOM'`.
- **Định Tuyến Storefront & Điều Hướng `<form method="POST">` Cho CyberSource (`ecom-*-web`, `nk-*-web`, `cnow-web`)**:
  - Dùng helper `resolveCreditCardGateway()` kiểm tra `activeGateway` / `gateways` của phương thức `creditCard` (kèm `order.payment?.gateway`):
    + **`TCB_ECOM`**: gọi `POST /user/api/payment/tcb-ecom/create` và `window.location.assign(paymentUrl)`.
    + **`CYBERSOURCE`**: gọi `POST /user/api/payment/tcb/international-gateway/sessions`, dựng `<form method="POST" action={targetUrl}>` chỉ chứa đúng các trường form ký số (loại bỏ các khóa metadata nội bộ ngoài `signed_field_names` để bảo toàn chữ ký HMAC-SHA256 của CyberSource Secure Acceptance), gọi `form.submit()` và **`return` ngay lập tức** (`if (redirected) return`) trước lệnh `router.push('/checkout/confirm?...')` để không hủy điều hướng POST cross-origin.
  - Trên trang `/checkout/confirm`, nhận diện callback hoàn tất/hủy cho cả `tcbReturn=1` và `cybersourceReturn=1` (Tránh Anti-pattern #81).
  - **Hợp Đồng Form & Bảng Admin CyberSource (`ecom-admin` $\leftrightarrow$ `ecom-finance`)**: Khi `gateway === 'CYBERSOURCE'` (`serviceType === 'CYBERSOURCE'`), cấu hình phải đồng bộ đầy đủ các trường chuẩn: `profileId`, `accessKey`, `secretKey` (nằm trong `CYBERSOURCE_SECRET_FIELDS`, mã hóa AES-256-GCM + che `[CONFIGURED]` + Safe Preserve khi `PUT`), `cyberIntegrationMode` (`HOSTED_CHECKOUT` / `REST_API`), `hostedCheckoutUrl`, `allowedCardNetworks`, `cyberBranchSplitEnabled`, `billingAddress`, và ép `methods = ['internationalPay']`.

### 12.1. Phòng Thủ 3 Lớp Đa Pháp Nhân Cho QR/VA, Audit Log `/payment/link` & Broadcast Cache Invalidation
- **Tầng 1 — Sinh QR theo pháp nhân đơn hàng + chi nhánh hợp lệ**:
  - Luôn lấy `resolvedLegalEntityCode` theo đơn hàng (`order.legalEntityCode` $\rightarrow$ `orderBranch.legalEntityCode`). Nếu `staffBranch.legalEntityCode === resolvedLegalEntityCode` thì giữ `staffBranch.code`; nếu **lệch pháp nhân** (ví dụ nhân viên `HO` của `PICO` thao tác đơn `SC02` của `NK`), **bắt buộc dùng `order.branchCode`** sau khi xác nhận có `paymentDetail` hợp lệ (không dùng `staffBranch` để tránh rẽ dòng tiền đơn `NK` về `MSB PICO`, cũng không ghép `HO` với prefix `M386` gây lỗi TCB `"Tài khoản không đúng"`).
- **Tầng 2 — Chốt chặn ngân hàng ở `VerifyVA` & `IPN` (MSB & mọi cổng)**:
  - Cả `processVerifyVa()` và `processIpn()` bắt buộc tách `singleId`, tra cứu đơn hàng và đối chiếu **`order.legalEntityCode` khớp với pháp nhân của cổng** trước khi trả `responseCode: '0'` hoặc đẩy queue gạch nợ.
  - Khi truy vấn `paymentDetail` theo `serviceId` (như `'PRC'`), bắt buộc lọc kèm `branchSegment` tách từ `vaNumber` để không map nhầm `HO` sang `NT`.
- **Tầng 3 — Audit Log `/payment/link` & Broadcast Cache Invalidation**:
  - API stateless tạo QR (`POST /admin/api/payment/link`, `POST /app/api/payment/link`) phải ghi `PaymentGatewayLog` / audit log có `userId` để truy vết dòng tiền.
  - Consumer vô hiệu hóa cache RAM trên nhiều pod (như TCB ephemeral key invalidation) **bắt buộc dùng ephemeral auto-delete queue** theo từng pod thay vì dùng chung 1 durable queue cố định.
  - Đối soát Payoo (`payoo-reconcile`) phải bỏ qua giao dịch chuyển khoản (`transfer tx`) và bảo toàn `partnerId`.

---

## 13. Checklist Kiểm Định Trước Khi Bàn Giao

- [ ] Đã kiểm tra gắn `partnerId` PGW không lọc `legalEntityCodes`, bảo toàn `providerId` trên giao dịch cổng khi sửa trên Order Detail (`preservePgwProviderId`), và kiểm `isObjectIdOrHexString` trước mọi `findById`/`$in` sang `Partner`/`PaymentProvider`?
- [ ] Đã đảm bảo `MasterCryptoHelper.encrypt()` fail-fast khi thiếu biến môi trường khóa (chỉ giữ `LEGACY_DECRYPT_ONLY_KEY` cho `decrypt()`, không leo `../../../.env`), consumer RabbitMQ `autoAck` không `return;` sớm nuốt lỗi, tách rạch ròi pháp nhân QR nhân viên/POS (`staffBranch.code` + `staffBranch.legalEntityCode`) vs thanh toán Online/Visa (`order.legalEntityCode`), tách `verifyVA` vs `payVA`, hỗ trợ đủ 3 chế độ trả góp (`package`/`legacy`/`not_payoo` OnePay giỏ 1 SP $\ge 3$tr), `resolvePaymentMethods()` fail-open theo phương thức, `amountForMinCheck` PDP, và không phá vỡ baseline (`tranSeq` MSB VA, không `.trim()`/`INITIAL`-only OnePay, cron worker & log `5xx`)?
- [ ] Đã kiểm tra định tuyến Thẻ Quốc Tế đa cổng (`CYBERSOURCE` vs `TCB_ECOM`), bảo toàn `@Prop()` trên `OrderPaymentMethodModel`, suy diễn đúng `activeGateway` và chặn gọi tiếp `router.push` sau CyberSource form submit?
- [ ] Đã kiểm tra `resolveCredentialsForOrder` đảm bảo cô lập Pháp nhân (`PICO`, `NK`) và tôn trọng công tắc `ecomBranchSplitEnabled` (DB) / `TCB_ECOM_BRANCH_SPLIT_ENABLED` (ENV)?
- [ ] Đã kiểm tra Pre-Create Inquiry Guard (Fail-Closed + Auto-Settle `alreadyPaid: true`), cô lập `TCB_ECOM` khỏi `TCB_VA`, bỏ `code: order.code` khi tạo `PaymentTransaction` và đồng bộ đủ chứng từ hạ nguồn (`OrderDebtReport`, `GoodsIssueReceipt.debt`, `PaymentTransactionStats`)?
- [ ] Đã kiểm tra luồng QR Động VA (`PaymentHelper.parseVirtualAccount` cho `singleId` 7+ chữ số, `decryptInboundVaPayload` đa pháp nhân, `parsePositivePaymentAmount` + `allocateVaPaymentAcrossOrders`, và ưu tiên `order.paymentUrl` qua `qr-payment-display.ts`)?
- [ ] Đã đảm bảo mọi điểm CAS chuyển `SUCCESS` trên cả 5 cổng (`VA`, `MSB`, `TCB Ecom`, `Payoo`, `OnePay`) đều phát đủ `TopicFinanceOrderPaidMessage`, `TopicFinanceSyncPaymentTransactionMessage` và gọi `PaymentStaffNotifyService.notifyOrderStaffOnPaid()` bắn FCM?
- [ ] Đã tuân thủ bố cục phẳng của `ecom-finance/src/` (không sinh subfolder `consumers/`, `helpers/`, `services/` trong `src/modules/*`; toàn bộ `*.helper.ts` nằm tại `src/helpers/`; pass `finance-architecture-invariants.spec.ts`)?
- [ ] Đã kiểm tra byte offset của `TcbCryptoHelper`, verify chữ ký trên `rawBody` và chuỗi 4 đích ký `BODY -> DATA -> COMPOSITE_DATA -> COMPOSITE_BODY` theo từng `action`?
- [ ] Đã áp dụng `redactSensitive()` (24 khóa) cho toàn bộ log lưu vào `PaymentGatewayLog`?
- [ ] Đã đảm bảo nhánh `REFUND` không tự động retry gây trùng lặp giao dịch hoàn tiền và callback `REFUND`/`VOID` được tách riêng?
- [ ] Đã bọc Redis Distributed Lock, Atomic CAS `{ status: { $ne: SUCCESS } }`, chặn `paidAmount <= 0 || !Number.isFinite(paidAmount)` (`AMOUNT_MISMATCH`), xử lý `LATE_SUCCESS` và hỗ trợ fallback `GET -> POST` + Inquiry 2 tầng khi gặp Cloudflare `Error 1101`?
- [ ] Đã chạy unit + E2E tests (`npm test`, `npm run test:e2e`) và build thành công trên `core`, `ecom-finance`, `ecom-ecommerce`, `ecom-inventory`, `ecom-admin` và 5 repo Storefront?


