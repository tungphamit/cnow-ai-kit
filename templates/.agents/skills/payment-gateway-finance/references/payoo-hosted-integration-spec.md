# Đặc Tả Tích Hợp Cổng Thanh Toán PayooPGW — Mô Hình PayooHosted (Iss2/Rev16) & Môi Trường Sandbox Cnow

_Last updated: 2026-11-03 (v1 — Trích xuất chuẩn hóa từ PayooPGW General Integration Document Iss2/Rev16, Test Instruction v2.15 & Postman Sandbox)_

## 1. Tài Liệu Gốc & Liên Kết Chính Thức (Official Resources)
- **Tài liệu tích hợp tổng quát (Iss2/Rev16 — 07/07/2026)**: `https://developers.payoo.ai/docs/PayooPGW%20-%20PayooHosted%20Model%20(General%20Integration%20Document).pdf`
- **Danh sách thẻ Test & Hướng dẫn kiểm thử (`v2.15` — Mục 3.5)**: `https://developers.payoo.ai/docs/PayooPGW_TEST_INSTRUCTION.xlsx`
- **Postman Collection mẫu (`Mục 4.5`)**: `https://developers.payoo.ai/docs/PGW_INTEGRATION_SANDBOX.postman_collection.json.zip`
- **Giả lập thanh toán VietQR Sandbox**: `https://simulator.ewallet.vn/QRNotifyPaytransfer.aspx`

---

## 2. Cấu Hình Kết Nối & Tài Khoản Sandbox Nguyễn Kim (`NK`)

> [!WARNING]
> **Nguyên tắc Bảo mật Khóa Bí Mật (`Zero Plaintext in Code / Git`)**:
> - Thông tin tài khoản dưới đây **CHỈ** phục vụ cấu hình kiểm thử trên môi trường **Sandbox/UAT** (nhập qua màn hình Admin `/#/page/setting/payment-configuration` để mã hóa `AES-256-GCM` `enc:v1:` vào DB).
> - **CẤM** hardcode `ChecksumKey`, `APIPassword`, `APISignature` vào mã nguồn TypeScript hoặc commit vào file `.env` production.

| Trường cấu hình Payoo | Trường tương ứng trên Cnow (`PayooPaymentProviderInfo`) | Giá trị Sandbox (`NK`) | Ghi chú kỹ thuật |
| :--- | :--- | :--- | :--- |
| **PGW Base URL (Mục 4.2.1)** | `info.host` | `https://newsandbox.payoo.ai/v2` | Production: `https://payoo.vn/v2` (hỗ trợ cả alias `https://newsandbox.payoo.com.vn/v2`) |
| **Backend Business API URL (Mục 4.3.1)** | `info.bizHost` / `getInstallmentApiHosts` | `https://biz-sb.payoo.ai/BusinessRestAPI.svc` | Production: `https://biz.payoo.vn/BusinessRestAPI.svc` |
| **BusinessUsername** | `info.username` | `SB_NguyenKim` | Tài khoản đối tác (Merchant Username) |
| **ShopID** | `info.shopId` | `11793` | Định danh Shop trả góp/thanh toán trên Payoo |
| **ShopTitle** | `info.shopTitle` | `NguyenKim` | Tiêu đề cửa hàng hiển thị trên trang Payoo |
| **ChecksumKey** | `info.checksumKey` | `ZGE0ODNkYTYzZGZkMmU4YTMzYmI0NTBkOTUyM2I1Njg=` | Mã hóa `AES-256-GCM` khi lưu DB; dùng cho mọi công thức `SHA512` |
| **APIUsername** | `info.apiUsername` | `SB_NguyenKim_BizAPI` | Header `APIUsername` khi gọi `BusinessRestAPI.svc` |
| **APIPassword** | `info.apiPassword` | `Xt5LQEWBNeC/0mk7` | Header `APIPassword` (mã hóa `AES-256-GCM` trong DB) |
| **APISignature** | `info.apiSignature` | `7Yn3xAc+4yDYbTQ/nAIt/G8PWfIOh9EwnUCckwKJeA7mDeLlJ+gYrFJXY4UvDU+3` | Header `APISignature` (mã hóa `AES-256-GCM` trong DB) |
| **Notify_URL (Mục 4.4.2)** | `info.notifyUrl` | `<PUBLIC_API_HOST>/external/api/payment/payoo/ipn` | Cần cung cấp URL + Static IP của Server Cnow cho Payoo mở firewall & whitelist IP nguồn của Payoo |
| **Return URL (Mục 4.4.1)** | `info.returnUrl` | `<PUBLIC_API_HOST>/external/api/payment/payoo/return` | Verify checksum trên Backend rồi redirect 302 về `safeRedirectUrl` của Storefront |

---

## 3. Luồng Thanh Toán Tổng Thể (`Mục 2.2 — PayooHosted Flow`)

1. **Khởi tạo đơn & tạo link (`create-preorder`)**:
   - Khách hàng đặt đơn / chọn kỳ hạn trả góp trên Storefront (`MC-Site`) $\rightarrow$ gọi `MC-Server` (`POST /user/api/payment/payoo/payment-link`).
   - `PayooService` (`ecom-finance`) sinh `order_no` hợp lệ (`[A-Za-z0-9_]`, tối đa 32 ký tự), đóng gói `OrderJson` và gọi `POST {baseURL}/checkout`.
   - Payoo trả về `order.payment_url` $\rightarrow$ Cnow nối thêm `?locale=vi_VN` (hoặc `en_US`) và điều hướng trình duyệt khách hàng sang trang `PayooPGW`.
2. **Thực hiện thanh toán trên PayooPGW (`Mục 3.2.5.1`)**:
   - Với luồng Trả góp 1 bước (`payment_group = "installment"`, `method = "installment"`, `installment.tenors = "<term>"`), khách hàng chọn Ngân hàng, loại thẻ (`VISA`/`MASTER`/`JCB`), nhập thông tin thẻ tín dụng và xác thực OTP trực tiếp trên cổng Payoo.
3. **Nhận kết quả thanh toán (Song song 2 kênh — `Mục 3.3 & 4.4`)**:
   - **Kênh 1 — Redirect (`GET shop_back_url`, Mục 4.4.1)**: Chỉ dùng để hiển thị giao diện kết quả cho người dùng. **TUYỆT ĐỐI KHÔNG** dùng Redirect để cập nhật trạng thái thanh toán của đơn hàng.
   - **Kênh 2 — IPN Server-to-Server (`POST notify_url`, Mục 4.4.2)**: Nguồn sự thật duy nhất (SSOT) để xác nhận thanh toán thành công (`PaymentStatus === 1`), kiểm tra khớp số tiền (`OrderCash`), cập nhật `PaymentTransactionStatus.SUCCESS` (Atomic CAS + Redis Lock) và phát `TopicFinanceOrderPaidMessage`.
   - Phản hồi IPN trong vòng 3–5 phút với `{"ReturnCode": 0, "Description": ""}`. Nếu không phản hồi hoặc `ReturnCode != 0`, Payoo sẽ tự động retry định kỳ trong **48 giờ**.

---

## 4. Đặc Tả Các API Trọng Tâm & Công Thức Bảo Mật `SHA512`

### 4.1. Công Thức Băm `SHA512` Tổng Hợp (`Mục 4.1.1`)
Payoo sử dụng thuật toán **`SHA-512` thuần** (UTF-8 input $\rightarrow$ lowercase hex output, không phải HMAC) nối trực tiếp với `ChecksumKey`:

| Nghiệp vụ / API | Mục tài liệu | Công thức chuỗi đầu vào trước khi `SHA512(...)` | Hàm thực thi trong `ecom-finance` |
| :--- | :---: | :--- | :--- |
| **Create Payment Link (Request)** | `4.2.2` | `${ChecksumKey}${data}` *(trong đó `data` là chuỗi JSON/XML của `shops`)* | `PayooService.computeChecksum()` |
| **Create Payment Link (Response)** | `4.2.2` | `${ChecksumKey}${JSON.stringify(response.order)}` | `PayooService.computeChecksum()` |
| **Get Bank Installment Plans (`getFee=1`)** | `4.2.6` | `${ChecksumKey}${shopId}${amount}${bank}${username}${encodeURIComponent(domain)}` | `PayooService.getBankInstallmentPlans()` |
| **Backend Business API (Request/Response)** | `4.3.2` | `${ChecksumKey}${RequestData}` / `${ChecksumKey}${ResponseData}` | `PayooService.getOrderInfo()` |
| **Redirect Return URL (`GET`)** | `4.4.1` | Có `token`: `${ChecksumKey}.${order_no}.${token}.${status}`<br>Không `token`: `${ChecksumKey}.${order_no}.${status}` | `PayooService.verifyReturnChecksum()` |
| **IPN Notification (`POST`)** | `4.4.2` | Chuẩn spec: `${ChecksumKey}${ResponseData}${Payoo_IP}`<br>Dự phòng không IP: `${ChecksumKey}${ResponseData}` | `PayooService.verifyIpnSecureHash()` *(so sánh qua `timingSafeEqualHex`)* |

### 4.2. API Tạo Payment Link (`Mục 4.2.2 — POST {baseURL}/checkout`)
- **Request Payload**:
  ```json
  {
    "data": "{\"shops\":{\"shop\":{...}}}",
    "checksum": "<SHA512(ChecksumKey + data)>",
    "refer": "https://nguyenkim.com",
    "payment_group": "installment",
    "method": "installment",
    "bank": "TCB",
    "locale": "vi_VN"
  }
  ```
- **Các trường bắt buộc & ràng buộc trong `shops.shop`**:
  - `username`, `shop_id`, `shop_title`, `shop_domain`: Khớp chính xác thông tin Payoo cấp cho Shop.
  - `order_no`: Tối đa **32 ký tự**, chỉ chấp nhận `[A-Za-z0-9_]` (ký tự `-` phải đổi thành `_`). Nếu gửi lại cùng `order_no` của đơn chưa thanh toán, Payoo sẽ cập nhật thông tin pre-order mà không báo trùng. Nếu đơn cũ đã thanh toán (`errorcode: 407`), Cnow tự động sinh hậu tố `_${attempt}`.
  - `order_cash_amount`: Chuỗi số nguyên VNĐ không có dấu phân cách hàng nghìn (ví dụ `"3000000"`).
  - `order_description`: **Bắt buộc (Required từ Rev 2.2)**, phải `encodeURIComponent`. Hỗ trợ HTML (trên Sandbox Payoo lọc bỏ `<br/>` self-closing nên dùng `<br>` và `<table>`).
  - `shop_back_url` & `notify_url`: Bắt buộc `encodeURIComponent`.
  - `validity_time`: Định dạng `yyyyMMddHHmmss` (theo múi giờ Việt Nam `UTC+7`), lớn hơn thời điểm hiện tại, tối đa 45 ngày (khuyến nghị **+30 phút**).
  - `installment`: `{ "tenors": "6", "bank_card_type": "VISA" }` — trong đó `tenors` nhận danh sách kỳ hạn cách nhau bởi dấu phẩy thuộc tập `{3, 6, 9, 12, 15, 18, 24, 36}` (hoặc `[]` nếu hiển thị mọi kỳ hạn của Shop).
  - `JsonResponse`: `"TRUE"`.
- **Bảng mã lỗi `errorcode` khi tạo Payment Link (`Trang 81`)**:
  - `401`: Sai `checksum` (`Invalid checksum`).
  - `402` / `403` / `404`: Sai ngày giao hàng / `validity_time` hết hạn hoặc sai định dạng.
  - `405` / `406`: Sai thông tin `shop_id`, `shop_title`, `shop_domain` hoặc Shop chưa kích hoạt.
  - `407` / `411`: Đơn hàng đã được thanh toán trước đó hoặc trùng pre-order (`PAYOO_DUPLICATE_ORDER_ERROR_CODES = [400, 407, 411]`).
  - `408`: Vượt hạn mức tối đa (`AMOUNT_ABOVE_MAX`).
  - `409`: Kỳ hạn trả góp `tenors` không hợp lệ hoặc không được hỗ trợ (`INVALID_INSTALLMENT_TERM`).
  - `410`: Số tiền nhỏ hơn hạn mức tối thiểu của ngân hàng/Shop (`AMOUNT_BELOW_MIN`).
  - `412` / `413`: Sai định dạng `order_no` hoặc `order_cash_amount`.

### 4.3. API Danh Sách Ngân Hàng & Gói Trả Góp (`Mục 4.2.5 & 4.2.6`)
1. **Lấy danh sách ngân hàng hỗ trợ trả góp (`Mục 4.2.5` — Không phí)**:
   - `GET {baseURL}/api/paynow/get-installment-banks-partner?shopId={ShopID}&amount={Amount}&version=2`
   - Trả về `banklist[]`: `bankcode`, `bankname`, `minamount`, `banklogourl`, `bankcardtype[]` (`VISA`, `MASTER`, `JCB`, `AMEX`), `shoptenorslist[]` (`tenor`, `amount`).
2. **Lấy thông tin gói & biểu phí trả góp theo ngân hàng (`Mục 4.2.6` — Có phí `getFee=1`)**:
   - `GET {baseURL}/api/paynow/get-installment-banks-partner?shopId={ShopID}&amount={Amount}&getFee=1&bank={bank}&username={username}&domain=urlencode({Shopdomain})&checksum={checksum}&version=2`
   - Trả về `shoptenorslist[]`: `tenor` (số tháng), `amount` (tiền góp mỗi kỳ), `fee` (phí chuyển đổi thu khách hàng), `totalpayableamount` (tổng tiền gốc + chênh lệch phí).

### 4.4. Nhận Kết Quả Qua Redirect (`Mục 4.4.1`) & IPN (`Mục 4.4.2`)
- **Redirect (`GET shop_back_url`)**:
  - Query: `order_no`, `status` (`1`: Thành công, `0`: Thất bại/Hủy, `2`: Chờ thanh toán/Pay-later, `10`: COD), `token`, `errorcode`, `errormsg`, `checksum`.
  - Mã lỗi `errormsg` thường gặp khi `status = 0`: `599` (Khách hủy giao dịch), `500` (Lỗi hệ thống ngân hàng), `501` (Ngân hàng từ chối thẻ), `505`/`527`/`528` (Vi phạm hạn mức Min/Max), `508`/`509`/`512`/`524` (Sai số thẻ/tên/ngày hết hạn), `511` (Thẻ chưa bật thanh toán trực tuyến), `521` (Không đủ số dư/hạn mức), `525` (Sai/hết hạn OTP), `539` (Hết hạn thanh toán).
- **IPN (`POST notify_url`)**:
  - Body: `{ "ResponseData": "<JSON string>", "SecureHash": "<SHA512 hex>" }`.
  - Các trường cốt lõi trong `ResponseData`:
    - `OrderNo`: Mã giao dịch của Cnow (`trans.transCode`).
    - `OrderCash`: Tổng tiền đơn hàng gốc (bắt buộc khớp `trans.amount`, chặn cứng `<= 0` hoặc lệch tiền $\rightarrow$ `AMOUNT_MISMATCH`).
    - `PaymentStatus`: `1` = Thành công (`PAYOO_IPN_PAYMENT_STATUS_SUCCESS`), `0` = Thất bại.
    - `PaymentMethod`: `6` = Trả góp (`Pay by installment`), `1` = Ví Payoo, `2` = Thẻ quốc tế, `3` = Thẻ nội địa, `4` = Tại cửa hàng, `5` = QR Code.
    - `PurchaseDate`: `yyyyMMddHHmmss` (múi giờ `UTC+7`).
    - `BankName`, `CardNumber`, `CardIssuanceType` (`0`: Nội địa, `1`: Quốc tế), `AuthorizationNo`, `PYTransId`.
    - `InstallmentPeriod` (số tháng trả góp thực tế) & `InstallmentMoneyTotal` (tổng tiền trả góp khách phải trả bao gồm phí; lưu ý IPN Sandbox có thể trả dưới tên trường `InstallmentAmount`).
- **Truy vấn & Đối soát bù qua Backend Business API (`Mục 4.3.4 — POST {bizBaseURL}/GetOrderInfo`)**:
  - Dùng khi IPN bị trễ hoặc cần lấy bổ sung `InstallmentPeriod` / `InstallmentMoneyTotal` để đối soát phí trả góp thực tế.
  - `ResponseCode = 0` và `OrderStatus` thuộc `[0 (Paid), 2 (Shipping), 4 (Finished)]` xác nhận đơn đã thanh toán thành công.

---

## 5. Danh Sách Thẻ Test Sandbox (`Mục 3.5 — Test Instruction v2.15`)

### 5.1. Thẻ Test Trả Góp (`Installment` — Đơn hàng $\ge 2.000.000\text{ VNĐ}$ trên Payoo / $\ge 3.000.000\text{ VNĐ}$ mặc định gói Cnow)

| Kịch bản kiểm thử | Loại thẻ | Ngân hàng chọn trên Payoo | Số thẻ (`Card Number`) | Tên chủ thẻ | Ngày hết hạn | CVV | OTP / Mã lỗi Simulator |
| :--- | :---: | :--- | :--- | :---: | :---: | :--- | :--- |
| **Thành công (Có nhập OTP)** | `VISA` | **Techcombank** | `4456530000001096` | `USER DEMO` | `08/30` | `123` | OTP: `1234` |
| **Thành công (Có nhập OTP)** | `MASTER` | **ACB** | `5200000000001096` | `USER DEMO` | `08/30` | `123` | OTP: `1234` |
| **Thành công (Không nhập OTP)** | `VISA` | **Techcombank** | `4456530000001005` | `USER DEMO` | `08/30` | `123` | *(Không cần OTP)* |
| **Thành công (Không nhập OTP)** | `MASTER` | **ACB** | `5200000000001005` | `USER DEMO` | `08/30` | `123` | *(Không cần OTP)* |
| **Thành công (Không nhập OTP)** | `JCB` | **TPBank** | `3569990010083722` | `USER DEMO` | `08/30` | `123` | *(Không cần OTP)* |
| **Thất bại: Sai / Hết hạn OTP** | `VISA` | **Sacombank** | `4111111111111111` | `USER DEMO` | `08/30` | `123` | Chọn `0008-Expired OTP` trên trang giả lập Bank |
| **Thất bại: Khách hàng hủy GD** | `VISA` | **Sacombank** | `4111111111111111` | `USER DEMO` | `08/30` | `123` | Chọn `0017-Customer cancellation` |
| **Thất bại: Không đủ số dư** | `VISA` | **Sacombank** | `4111111111111111` | `USER DEMO` | `08/30` | `123` | Chọn `0051-Insufficient funds` |
| **Thất bại: Ngân hàng từ chối** | `VISA` | **Sacombank** | `4111111111111111` | `USER DEMO` | `08/30` | `123` | Chọn `0057-Transaction not permitted` |

### 5.2. Thẻ Test Quốc Tế Thường (`CC`) & Thẻ Nội Địa (`ATM`)
- **Thẻ Quốc tế (`CC` — Thành công có OTP `1234`, Hết hạn `08/30`, CVV `123`, Tên `USER DEMO`)**:
  - `VISA`: `4456530000001096` | `MASTER`: `5200000000001096` | `JCB`: `3337000000200004` | `AMEX`: `340000000001098` (Hết hạn `10/30`).
- **Thẻ Nội địa (`ATM` — Ngày phát hành/hết hạn `08/15`, Tên `USER DEMO`, OTP `123456`)**:
  - **Thành công**: Agribank `9704050000000000555`, An Bình Bank `9704250000000000555`.
  - **Thất bại (Agribank)**: Sai tên chủ thẻ `9704051111110009`, Thẻ bị khóa `9704051111110010`, Không đủ số dư `9704051111110021`, Chưa đăng ký Online `9704051111110011`, Sai OTP `9704051111110025`.
- **VietQR Sandbox**: Mở `https://simulator.ewallet.vn/QRNotifyPaytransfer.aspx`, nhập số tiền + mã `QRxxxxTT` hiển thị trên khung QR và bấm **`Notify`**.

---

## 6. Quy Trình 4 Bước Phối Hợp Tích Hợp & Nghiệm Thu Go-Live Với Payoo
1. **Bước 1 — Thống nhất giải pháp kỹ thuật**: Áp dụng mô hình `PayooHosted` 1 bước (`payment_group = "installment"`, truyền `tenors` kỳ hạn khách chọn từ Storefront Cnow).
2. **Bước 2 — Tích hợp & Kiểm thử SIT trên Sandbox**:
   - Cấu hình tài khoản Sandbox `SB_NguyenKim` (`ShopID: 11793`) trên môi trường UAT.
   - Cung cấp `Notify_URL` (`/external/api/payment/payoo/ipn`) và IP tĩnh của Server UAT cho Payoo cấu hình IPN và mở firewall.
3. **Bước 3 — Kiểm thử & Nghiệm thu UAT cùng QC Payoo**:
   - Cung cấp link Storefront UAT và tài khoản test khách hàng cho đội ngũ QC Payoo thực hiện nghiệm thu toàn bộ kịch bản (Thành công, Thất bại, Hủy giao dịch, IPN xác nhận trạng thái).
4. **Bước 4 — Cấu hình Production & Go-Live**:
   - Nhận bộ thông tin kết nối Live từ Payoo (`https://payoo.vn/v2`, `https://biz.payoo.vn/BusinessRestAPI.svc`, `ShopID`, `ChecksumKey`, `APIUsername`, `APIPassword`, `APISignature`).
   - Cung cấp `Notify_URL` Production + IP tĩnh Production cho Payoo whitelist firewall, nhập cấu hình trên Admin Portal và thực hiện Live Test.
