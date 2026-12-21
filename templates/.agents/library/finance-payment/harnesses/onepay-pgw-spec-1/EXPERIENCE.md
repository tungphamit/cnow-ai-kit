# onepay-pgw-spec-1

- adopted: `onepay-vpc-v2-and-installment-spec`
- components: 1 skill (`payment-gateway-finance` + `references/onepay-integration-spec.md`), 2 domain contexts (`installment-financing/CONTEXT.md`, `payment-gateway/CONTEXT.md`)

## Why this was chosen
Canonical distillation of the official OnePay **Tài liệu Hướng dẫn Tích hợp Cổng Thanh toán OnePay (`HD01-KT-TS`, Lần ban hành 03, Version 1.2 — 23/02/2026)** and **OnePay Integration Specification — Installment Payment (`Version 2.4 — Sep 2023`)**, preserving 0 additional characters in Always-On `AGENTS.md`.

## What each edit did
component: .agents/skills/payment-gateway-finance/SKILL.md & .agents/skills/payment-gateway-finance/references/onepay-integration-spec.md
candidates: dom_onepay_hmac_sha256_hex_key, dom_onepay_installment_and_querydr_contracts, dom_onepay_sandbox_and_testcase_matrix
change: Standardized OnePay VPC v2 protocol across all 4 services (Pay Now, Installment Payment, Promotion `generalv2`, Tokenization `generalv2`), `vpc_SecureHash` `HMAC-SHA256` with Hex-decoded key and ASCII key sorting, `GET /msp/api/v1/merchants/{merchantID}/installments`, `POST /msp/api/v1/vpc/invoices/queries` (`QueryDR`), IPN `responsecode=1&desc=confirm-success` with 3x50s retry rule, 4 MTF Sandbox accounts (`TESTMERCHANT`, `TESTTRAGOP`, `TESTPR`, `TESTTOKENOP`), 26 Swift Codes, 42 domestic BINs, 29 response codes, and 26 UAT test cases.
observed: Unified reference for Backend (`ecom-finance`), Admin (`ecom-admin`), Storefronts (`cnow-web`, `ecom-*-web`, `nk-*-web`), and QA/UAT verification with OnePay.
verdict: helped

## Transferable lesson
- **cue**: Khi tích hợp, cấu hình Sandbox/Production (`TESTMERCHANT`, `TESTTRAGOP`, `TESTPR`, `TESTTOKENOP`), tạo link thanh toán (`GET /paygate/vpcpay.op`), lấy biểu phí trả góp (`GET /msp/api/v1/merchants/{merchantID}/installments`), xử lý ReturnURL/IPN, truy vấn `QueryDR` (`POST /msp/api/v1/vpc/invoices/queries`) hoặc đối soát SFTP của cổng thanh toán **OnePay**
- **lesson**: (1) Mọi trường số tiền truyền sang cổng (`vpc_Amount`, `vpc_ItaFeeAmount`) **bắt buộc nhân với `100`** (thêm `"00"`, không dấu thập phân/ngăn cách nghìn), riêng API `/installments?amount={amount}` truyền số tiền VNĐ nguyên bản chưa nhân 100 và giao dịch trả góp yêu cầu tối thiểu `3.000.000 VND` (hoặc theo `minAmount` gói); (2) Chữ ký `vpc_SecureHash` tính trên các tham số tiền tố `"vpc_"` và `"user_"` có giá trị khác rỗng (bỏ `vpc_SecureHash`, `vpc_SecureHashType`), sắp xếp tự động theo thứ tự **ASCII phân biệt hoa-thường** trên **giá trị gốc chưa URL-encode**, dùng khóa `merchantHashCode` **decode từ Hex sang byte array** (`CryptoJS.enc.Hex.parse(decryptedHashCode)`) để băm `HMAC-SHA256` ra 64 ký tự Hex `UPPERCASE` và kiểm tra chiều về bằng `PaymentSecurityHelper.timingSafeEqualHex()`; (3) Giao dịch chỉ thành công khi `vpc_TxnResponseCode === '0'` (so sánh chuỗi chặt để không ép nhầm các mã chữ `B`, `D`, `E`, `F`, `U`, `Z` về số `0`) VÀ `vpc_SecureHash` hợp lệ — nếu `vpc_TxnResponseCode === '0'` nhưng sai `vpc_SecureHash` (`SEC-02`, `OC-05`) thì phải giữ trạng thái `WAIT_TO_CONFIRM` (`pending`), không lên `SUCCESS` và không đánh `FAILED`; (4) IPN bọc trong khóa Redis `lock:onepay:ipn:${transCode}`, kiểm tra khớp `Number(vpc_Amount) / 100` với `trans.amount`, cập nhật nguyên tử `{ status: { $ne: SUCCESS } }`, phản hồi HTTP `200` `responsecode=1&desc=confirm-success` (OnePay retry 3 lần cách nhau 50s nếu HTTP $\ne 200$), và sau 15–30 phút chưa có kết quả thì gọi `QueryDR` (kiểm tra `vpc_DRExists = Y/N` trước, mã `100`/`300` là đang xử lý phải query tiếp).
- **evidence**: Trích xuất và đối chiếu trực tiếp từ *Tài liệu Hướng dẫn Tích hợp Cổng Thanh toán OnePay (`HD01-KT-TS`, Lần ban hành 03, Version 1.2 — 23/02/2026)*, *OnePay Integration Specification Installment Payment (`Version 2.4 — Sep 2023`)* và thực thi trong `ecom-finance/src/modules/onepay/onepay.service.ts` + `ecom-finance/src/apis/external-api/payment/services/onepay-payment-service.ts`.
- **confidence**: high

