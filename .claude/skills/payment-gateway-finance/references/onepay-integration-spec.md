# Đặc Tả Tích Hợp Cổng Thanh Toán & Trả Góp OnePay — Chuẩn Giao Thức VPC v2 (`HD01-KT-TS` v1.2 & Installment Spec v2.4)

_Last updated: 2026-11-04 (v1 — Trích xuất chuẩn hóa từ Tài liệu Hướng dẫn Tích hợp Cổng Thanh toán OnePay `HD01-KT-TS` Lần ban hành 03 / Version 1.2 ngày 23/02/2026 & OnePay Integration Specification Installment Payment Version 2.4)_

## 1. Tài Liệu Gốc & Phạm Vi Dịch Vụ (Official Specifications & Scope)

- **Tài liệu tích hợp tổng quát (`HD01-KT-TS`)**: *Tài liệu Hướng dẫn Tích hợp Cổng Thanh toán OnePay* — Lần ban hành: `03`, Phiên bản: `1.2`, Ngày hiệu lực: `23/02/2026` (Bộ phận: Merchant Implement — 35 trang).
- **Tài liệu đặc tả trả góp (`Installment Spec v2.4`)**: *OnePay Payment Gateway — Integration Specification Installment Payment* — Phiên bản: `2.4`, Ban hành: `09/2023` (16 trang).
- **Hướng dẫn hiển thị Logo thẻ & Điều khoản thanh toán**: `https://mtf.onepay.vn/client/logo_term_guide/Logo_term_guide_VN_EN.html`
- **4 Nhóm Dịch Vụ Thanh Toán OnePay Hỗ Trợ**:
  1. **Trả ngay / Thanh toán một lần (`Pay Now`)**: Thẻ quốc tế (`Visa`, `MasterCard`, `JCB`, `AMEX`, `CUP`), Thẻ nội địa ATM (`9704**`), Quét mã QR (`VietQR`, `VietQRPay`, `VietQR Global`, `UnionPay`, `QR Mobile Banking`, `Ví điện tử`), Ví ApplePay / GooglePay / SamsungPay, và Mua trước trả sau (`BNPL`).
  2. **Trả góp qua thẻ tín dụng (`Installment Payment`)**: Trả góp qua thẻ tín dụng quốc tế (`Visa`, `MasterCard`, `JCB`, `AMEX`, `CUP`). Giá trị giao dịch trả góp tối thiểu mặc định từ **`3.000.000 VND` trở lên** (`INSTALLMENT_MIN_AMOUNT = 3000000`, hoặc theo `minAmount` của gói `InstallmentPackage` đang áp dụng).
  3. **Thanh toán áp dụng chương trình khuyến mại (`Promotion` — theme `generalv2`)**: Tự động giảm giá theo đầu BIN thẻ hoặc loại thẻ/ngân hàng phát hành đã cấu hình trước trên OnePay (`vpc_Promotion_List`, `vpc_Promotion_Amount_List`).
  4. **Thanh toán và lưu thông tin thẻ (`Tokenization` — theme `generalv2`)**: Thay thế số thẻ, ngày hết hạn, CVV bằng mã token tuân thủ PCI DSS cho thẻ Quốc tế (`Visa`, `MasterCard`, `JCB`, `AMEX`) và thẻ Nội địa ATM, định danh theo `vpc_Customer_Id`.

---

## 2. Môi Trường Tích Hợp & Tài Khoản Kỹ Thuật Kiểm Thử (Sandbox MTF vs Production)

> [!WARNING]
> **Nguyên tắc Bảo mật Khóa Bí Mật (`Zero Plaintext in Code / Git`)**:
> - Toàn bộ khóa `merchantHashCode` (`HashCode` / `SECURE_SECRET`) và `sftpPassword` / `sftpPrivateKey` của OnePay trên môi trường thực tế phải được cấu hình qua Admin Portal (`/#/page/setting/payment-configuration`) để tự động mã hóa **`AES-256-GCM` (`enc:v1:`)** qua `MasterCryptoHelper.encrypt()` trước khi lưu vào MongoDB.
> - Tuyệt đối không hardcode khóa Production vào mã nguồn hoặc đẩy lên Git.

### 2.1. Bảng Ánh Xạ Cấu Hình Kết Nối (`OnepayPaymentProviderInfo`)

| Thành phần / Endpoint | Trường trên Cnow (`OnepayPaymentProviderInfo`) | Môi trường Kiểm thử (Sandbox / MTF) | Môi trường Thật (Production) |
| :--- | :--- | :--- | :--- |
| **Base Host** | `info.host` | `https://mtf.onepay.vn` | `https://onepay.vn` |
| **Payment Gateway URL** | `${info.host}/paygate/vpcpay.op` | `https://mtf.onepay.vn/paygate/vpcpay.op` | `https://onepay.vn/paygate/vpcpay.op` |
| **Get Installment Info API** | `GET ${info.host}/msp/api/v1/merchants/{merchantID}/installments?amount={amount}` | `https://mtf.onepay.vn/msp/api/v1/merchants/{merchantID}/installments?amount={amount}` | `https://onepay.vn/msp/api/v1/merchants/{merchantID}/installments?amount={amount}` |
| **QueryDR API (Truy vấn GD)** | `POST ${info.host}/msp/api/v1/vpc/invoices/queries` | `https://mtf.onepay.vn/msp/api/v1/vpc/invoices/queries` | `https://onepay.vn/msp/api/v1/vpc/invoices/queries` |
| **Merchant ID (`vpc_Merchant`)** | `info.merchantCode` | Xem bảng 4 tài khoản MTF mục `2.2` | Do OnePay cấp riêng theo từng Pháp nhân (`PICO`, `NK`) & dịch vụ |
| **Access Code (`vpc_AccessCode`)** | `info.accessCode` | Xem bảng 4 tài khoản MTF mục `2.2` | Do OnePay cấp kèm `vpc_Merchant` |
| **HashCode (`SECURE_SECRET`)** | `info.merchantHashCode` *(mã hóa `AES-256-GCM`)* | Xem bảng 4 tài khoản MTF mục `2.2` | Chuỗi Hex bí mật dùng ký `HMAC-SHA256` |
| **IPN Webhook Endpoint** | `GET /external/api/payment/onepay/ipn` | `<PUBLIC_API_HOST>/external/api/payment/onepay/ipn` | Cấu hình IPN tĩnh trên OnePay hoặc truyền động qua `vpc_CallbackURL` |
| **SFTP Đối soát (`/outbox`)** | `info.sftpHost`, `sftpPort`, `sftpUsername`, `sftpPassword`, `sftpPrivateKey` | Theo thông số SFTP Sandbox | Đối soát file CSV hàng ngày `/outbox/*YYYYMMDD*` qua `OnepayService.reconcile()` |

### 2.2. Bốn Bộ Tài Khoản Kỹ Thuật Môi Trường Kiểm Thử (`HD01-KT-TS` Mục II.4.1 & III.7)

| Loại hình thanh toán | `vpc_Merchant` (`merchantCode`) | `vpc_AccessCode` (`accessCode`) | `HashCode` / `Secure Secret Key` (`merchantHashCode`) | Thông số bổ sung trên Sandbox |
| :--- | :--- | :--- | :--- | :--- |
| **1. Trả thẳng (Trả ngay)** | `TESTMERCHANT` | `6BEB2546` | `6D0870CDE5F24F34F3915FB0045120DB` | `vpc_User`: `op01`<br>`vpc_Password`: `op123456` *(dùng cho `QueryDR`)* |
| **2. Trả góp (`Installment`)** | `TESTTRAGOP` | `D51C5CD6` | `EB1B7F75EBB2FAABD6763FC37A3628AF` | Hỗ trợ cả chọn kỳ hạn trên cổng (`generalv2`) và truyền `vpc_Ita*` |
| **3. Khuyến mại (`Promotion`)** | `TESTPR` | `6BEB0511` | `6D0870CDE5F24F34F3915FB0045120D2` | Chương trình mẫu: *Discount 10% with Visa*<br>`vpc_Promotion_List`: `86DDBBC1F8C3FA418CE9AE4ECE43DD86` |
| **4. Lưu thẻ (`Token OnePay`)** | `TESTTOKENOP` | `6BEB2546` | `6D0870CDE5F24F34F3915FB0045120DB` | Bắt buộc truyền `vpc_Customer_Id` duy nhất cho từng khách hàng |

---

## 3. Luồng Giao Dịch Tổng Thể & Hai Chế Độ Tích Hợp Trả Góp

### 3.1. Luồng Giao Dịch Chuẩn (Transaction Flow — `HD01-KT-TS` Mục II.3 & `Installment Spec` Mục II.1)
1. **Khởi tạo yêu cầu thanh toán (`Payment Request`)**:
   - Khách hàng chọn thanh toán hoặc trả góp trên Storefront $\rightarrow$ Backend (`OnepayService.createPaymentLink`) kiểm tra điều kiện đơn hàng, cô lập Pháp nhân (`legalEntityCode`), sinh mã tham chiếu duy nhất `transCode` (`vpc_MerchTxnRef`, tối đa 34–40 ký tự), tạo bản ghi `paymentTransaction` ở trạng thái `WAIT_TO_CONFIRM` và ký `vpc_SecureHash` (`HMAC-SHA256`).
   - Trình duyệt khách hàng được điều hướng (`HTTP GET`) sang `https://{host}/paygate/vpcpay.op?...`.
2. **Xử lý thanh toán & xác thực 3D-Secure / OTP trên OnePay**:
   - Khách hàng chọn phương thức/ngân hàng/kỳ hạn (nếu chưa chọn trước), nhập thông tin thẻ và xác thực OTP/3D-Secure với Ngân hàng phát hành (Issuer Bank).
3. **Nhận kết quả giao dịch qua 2 kênh độc lập**:
   - **Kênh Frontend (`vpc_ReturnURL` — Browser Redirect GET)**: Chuyển hướng trình duyệt khách hàng về lại trang kết quả trên Storefront.
   - **Kênh Backend Server-to-Server (`IPN` — `vpc_CallbackURL` hoặc IPN tĩnh)**: OnePay gọi về `/external/api/payment/onepay/ipn` để cập nhật trạng thái đơn hàng chính thức.
4. **Truy vấn dự phòng (`QueryDR API`) & Đối soát SFTP**:
   - Nếu sau **15–30 phút** chưa nhận được kết quả từ ReturnURL/IPN (do đứt mạng hoặc timeout), gọi `POST /msp/api/v1/vpc/invoices/queries` (`QueryDR`) định kỳ cho đến khi nhận được trạng thái cuối cùng (`vpc_TxnResponseCode = "0"` hoặc khác `"100"`/`"300"`), kết hợp cronjob đối soát file CSV qua SFTP (`OnepayService.reconcile()`).

### 3.2. Hai Chế Độ Tích Hợp Trả Góp Trên OnePay
- **Chế độ A — Chọn Ngân hàng & Kỳ hạn trên Cổng OnePay (`HD01-KT-TS` Mục II.4.2 tr.13 & Chế độ Gói `InstallmentPackage` trên Cnow)**:
  - Khi tạo Payment Request, chỉ sử dụng `vpc_Merchant` riêng có cấu hình trả góp, không bắt buộc truyền trước `vpc_ItaBank` / `vpc_ItaTime`.
  - Trong Cnow (`OnepayService.resolveLinkInstallment`), nếu Pháp nhân đang áp dụng gói trả góp (`plan.mode === 'package'`), hệ thống kiểm tra toàn bộ SKU chính thuộc `InstallmentTermReport`, kiểm tra `payAmount >= minAmount`, và chụp lại danh sách kỳ hạn của gói (`installmentTerms`) vào `paymentTransaction`. Khi IPN trả về `vpc_ItaTime`, nếu khách chọn kỳ hạn trên trang OnePay nằm ngoài gói thì hệ thống vẫn ghi nhận thanh toán thành công nhưng gắn cờ cảnh báo `InstallmentTermWarning.TERM_NOT_IN_PACKAGE` để kế toán đối soát.
- **Chế độ B — Chọn Ngân hàng, Loại thẻ & Kỳ hạn trước trên Website Merchant (`Installment Spec v2.4` Mục II.2 & II.3)**:
  - Bước 1: Gọi API `GET /msp/api/v1/merchants/{merchantID}/installments?amount={amount}` lấy danh sách Ngân hàng (`bank_id`), Loại thẻ (`VC`, `MC`, `JC`, `AE`), Kỳ hạn (`time`) và Phí (`fee_amount`).
  - Bước 2: Hiển thị trên Website để khách chọn theo đúng thứ tự: **1. Ngân hàng (`bank_id`) $\rightarrow$ 2. Loại thẻ (`cards.type`) $\rightarrow$ 3. Kỳ hạn (`times.time`)**.
  - Bước 3: Truyền kèm `vpc_ItaBank`, `vpc_CardList`, `vpc_ItaTime`, `vpc_ItaFeeAmount` (nhân 100) và `vpc_Theme = 'ita'` trong Payment Request.

---

## 4. Đặc Tả Chi Tiết Các API & Thuật Toán Chữ Ký Số `vpc_SecureHash`

### 4.1. Thuật Toán Tạo & Xác Thực Chữ Ký `vpc_SecureHash` (`HD01-KT-TS` Mục II.4.4 & `Installment Spec` Mục III.1)

OnePay sử dụng thuật toán **`HMAC-SHA256`** với khóa bí mật ở định dạng **Hexa bytes** và đầu ra là chuỗi Hexa **64 ký tự in hoa (`UPPERCASE`)**:

1. **Bước 1 — Lọc và sắp xếp tham số tạo chuỗi `RawData`**:
   - Chỉ lấy các tham số có tên bắt đầu bằng tiền tố **`"vpc_"`** hoặc **`"user_"`**.
   - **Loại bỏ** tham số `vpc_SecureHash` và `vpc_SecureHashType` (nếu có).
   - **Bỏ qua** toàn bộ các tham số có giá trị rỗng (`value === ""`, `null`, hoặc `undefined`).
   - **Sắp xếp tự động** tên tham số (key) theo thứ tự bảng chữ cái **ASCII (alphabetical order) có phân biệt chữ hoa, chữ thường** (`Object.keys(params).sort()`). Tuyệt đối không sắp xếp thủ công cố định vì số lượng tham số trả về từ OnePay thay đổi động theo loại thẻ và trạng thái giao dịch.
   - Sử dụng **giá trị gốc** của tham số (**KHÔNG URL-encode** khi tạo chuỗi `RawData`).
   - Nối các cặp `key=value` bằng ký tự `"&"`:
     $$\text{RawData} = \text{key}_1\text{=value}_1\text{\&key}_2\text{=value}_2\text{\&}\dots\text{\&key}_n\text{=value}_n$$
   - Đảm bảo chuỗi `RawData` không có khoảng trắng thừa ở hai đầu và không chứa ký tự xuống dòng (`\n`, `\r\n`).
2. **Bước 2 — Băm `HMAC-SHA256` với Khóa Hexa**:
   - Chuỗi `RawData` được encode sang mảng byte `UTF-8`.
   - Khóa `HashCode` (`merchantHashCode`) do OnePay cấp là **chuỗi Hexa** (ví dụ `6D0870CDE5F24F34F3915FB0045120DB`), bắt buộc **chuyển từ Hexa string sang byte array** (`CryptoJS.enc.Hex.parse(decryptedHashCode)` hoặc `Buffer.from(decryptedHashCode, 'hex')`) trước khi làm khóa cho hàm `HMAC-SHA256`.
   - Chuyển kết quả băm sang chuỗi Hexa 64 ký tự và đổi toàn bộ sang **chữ in hoa (`UPPERCASE`)**.
3. **Bước 3 — Xác thực chữ ký chiều về (ReturnURL / IPN / QueryDR Response)**:
   - Thực hiện lại Bước 1 & Bước 2 trên tập tham số thực tế nhận được từ OnePay.
   - So sánh hằng thời gian bằng `PaymentSecurityHelper.timingSafeEqualHex(computedSignature, query.vpc_SecureHash)` để chống tấn công Timing Attack.
   - **Lưu ý**: Chuỗi `vpc_SecureHash` lúc gửi đi (Request) và lúc nhận về (Response) là **khác nhau**; tuyệt đối không lấy hash lúc gửi đi để so sánh với hash trả về.

---

### 4.2. API Lấy Thông Tin Trả Góp (`Get Installment Information API` — `Installment Spec v2.4` Mục II.2)

- **Endpoint**: `GET {host}/msp/api/v1/merchants/{merchantID}/installments?amount={amount}`
- **Headers**: `Accept: application/json` (kèm `Signature` nếu OnePay yêu cầu theo cấu hình merchant).
- **Query Parameters**:
  - `merchantID` (*Mandatory*, `String(12)`): Mã `vpc_Merchant` dành cho trả góp do OnePay cấp.
  - `amount` (*Mandatory*, `String(10)`): Số tiền đơn hàng cần trả góp (đơn vị VNĐ nguyên bản, **chưa nhân 100**).
- **Cấu trúc JSON Response**:
  - `installments[]`:
    - `id`: Mã định danh gói trả góp (ví dụ `"ITA_000001"`).
    - `bank_id` (`String(10)`): Mã Swift Code của ngân hàng (tra cứu tại Mục `6.2`, ví dụ `"TPBVVNVX"`, `"VTCBVNVX"`).
    - `bank_name`: Tên ngân hàng (trong Cnow ánh xạ qua `BankRepository` theo `bank.installmentCode === installment.bank_id`).
    - `cards[]`:
      - `type` (`String(3)`): Loại thẻ quốc tế — `VC` (Visa), `MC` (MasterCard), `JC` (JCB), `AE` (Amex).
      - `name`, `description`: Tên và mô tả loại thẻ.
      - `times[]`:
        - `time` (`Number` / `String(2)`): Kỳ hạn trả góp theo tháng (`3`, `6`, `9`, `12`...).
        - `fee_amount` (`Number` / `String(10)`): Phí chuyển đổi trả góp do OnePay tính dựa trên số tiền đơn hàng.
        - `monthly_amount` (`Number`): Số tiền góp mỗi tháng theo công thức:
          $$\text{Monthly Installment Amount} = \frac{\text{Order Amount} + \text{fee\_amount}}{\text{Time}}$$

---

### 4.3. Tạo Yêu Cầu Thanh Toán — `Payment Request` (`HD01-KT-TS` Mục II.4.2 & `Installment Spec` Mục II.3)

- **Endpoint**: `GET {host}/paygate/vpcpay.op?[key=value]&[Key=value]&...`
- **Quy tắc định dạng dữ liệu**:
  - **CẤM** sử dụng tiếng Việt có dấu và các ký tự đặc biệt `(`, `/`, `&`, `?`, `)` trong giá trị tham số (ngoại trừ URL trong `vpc_ReturnURL`, `vpc_CallbackURL`, `AgainLink` được URL-encode khi ghép lên query string).
  - Với mọi trường số tiền truyền sang cổng (`vpc_Amount`, `vpc_ItaFeeAmount`), **bắt buộc nhân với `100`** (thêm `"00"` vào cuối đối với VNĐ, không chứa dấu chấm/phẩy ngăn cách phần nghìn hay thập phân; ví dụ `25.000 VND` $\rightarrow$ `"2500000"`).

#### A. Bảng Tham Số Chuẩn Trong `Payment Request`

| Tham số (`Key`) | Bắt buộc | Kiểu & Độ dài | Mô tả kỹ thuật & Quy tắc trong Cnow (`OnepayService`) |
| :--- | :---: | :---: | :--- |
| `vpc_Version` | **Có (M)** | `number(2)` | Phiên bản module cổng thanh toán, mặc định là `"2"`. |
| `vpc_Currency` | **Có (M)** | `string(3)` | Đơn vị tiền tệ cấu hình theo `vpc_Merchant` (`"VND"` hoặc `"USD"`). Nếu web hiển thị USD nhưng tài khoản OnePay là VND thì phải tự quy đổi sang VND trước khi gửi. |
| `vpc_Command` | **Có (M)** | `string(16)` | Chức năng thanh toán, mặc định là `"pay"`. |
| `vpc_AccessCode` | **Có (M)** | `string(8)` | Mã truy cập do OnePay cấp cho từng `vpc_Merchant` (`providerInfo.accessCode`). |
| `vpc_Merchant` | **Có (M)** | `string(12)` | Mã định danh đơn vị do OnePay cấp (`providerInfo.merchantCode`). |
| `vpc_Locale` | **Có (M)** | `string(2)` | Ngôn ngữ hiển thị trên trang OnePay: `"vn"` (Tiếng Việt) hoặc `"en"` (Tiếng Anh). |
| `vpc_ReturnURL` | **Có (M)** | `string(128)` | URL nhận kết quả chuyển hướng về Frontend sau khi thanh toán. Bắt buộc lọc qua `PaymentSecurityHelper.sanitizeRedirectUrl()` chống Open Redirect (`CWE-601`). |
| `vpc_CallbackURL` | Không (O) | `string(200)` | Đường dẫn nhận thông báo kết quả Server-to-Server (IPN động). Nếu truyền, OnePay sẽ ưu tiên gọi `vpc_CallbackURL` thay cho IPN tĩnh. |
| `vpc_MerchTxnRef` | **Có (M)** | `string(40)` | Mã giao dịch duy nhất cho mỗi lượt thanh toán (`transCode`), chỉ dùng chữ/số, `_` và `-`. Trong Cnow sinh qua `buildNextTransCode(order.code, existingTxs, '-', 34)`. |
| `vpc_OrderInfo` | **Có (M)** | `string(34)` | Mã đơn hàng hoặc thông tin đơn hàng không dấu (`order.code`). Có thể chứa khoảng trắng, `-`, `_`. |
| `vpc_Amount` | **Có (M)** | `string(12)` | Số tiền thanh toán **đã nhân 100** (`${payAmount * 100}`). Với trả góp, số tiền phải $\ge 3.000.000\text{ VND}$ (tức `vpc_Amount >= 300000000`) hoặc theo `minAmount` của gói. |
| `vpc_TicketNo` | **Có (M)** | `string(15)` | Địa chỉ IPv4 của khách hàng thực hiện thanh toán (`(dto.ip \|\| '').split(',')[0]`). Không được đặt cố định 1 IP. |
| `vpc_CardList` | Không (O) | `string(256)` | Giới hạn hoặc nhóm các phương thức hiển thị trên cổng (ngăn cách bằng dấu phẩy `,`). Xem bảng giá trị chi tiết bên dưới. |
| `AgainLink` | Có (v2.4) / O | `string(64)` | Đường dẫn trang web trước khi chuyển sang OnePay (lọc qua `sanitizeRedirectUrl`). |
| `Title` | Có (v2.4) / O | `string(64)` | Tiêu đề cổng thanh toán hiển thị trên trình duyệt (`"Nguyen Kim - Tra gop"` / `"Pico - Tra gop"`). |
| `vpc_Customer_Phone` | Không (O) | `string(16)` | Số điện thoại khách hàng. |
| `vpc_Customer_Email` | Không (O) | `string(24)` | Địa chỉ email khách hàng. |
| `user_Xxxxxx` | Không (O) | `string(64)` | Tham số tự định nghĩa bắt đầu bằng `"user_"` (tên trường tối đa 20 ký tự alphanumeric, giá trị tối đa 64 ký tự). OnePay giữ nguyên và trả lại trong Response. |
| `vpc_SecureHash` | **Có (M)** | `string(64)` | Chữ ký bảo mật `HMAC-SHA256` (Hexa 64 ký tự in hoa) tính theo Mục `4.1`. |

#### B. Tập Giá Trị Hợp Lệ Của Tham Số `vpc_CardList` (`HD01-KT-TS` Mục II.2 & II.4.2 tr.12)

Có thể truyền 1 giá trị đơn lẻ hoặc ghép nhiều giá trị bằng dấu phẩy `,` (ví dụ: `INTERCARD,DOMESTIC,QR` hoặc `DOMESTIC,QR`):
- `INTERNATIONAL`: Sử dụng các phương thức thanh toán quốc tế (bao gồm thẻ quốc tế, ApplePay,...).
- `INTERCARD`: Chỉ sử dụng thẻ quốc tế (`Visa`, `MasterCard`, `JCB`, `AE`, `CUP`).
- `DOMESTIC`: Chỉ sử dụng thẻ nội địa ATM.
- `VIETQR`: Thanh toán qua VietQR.
- `VIETQRPAY`: Thanh toán qua VietQRPay.
- `VIETQRPAYGLOBAL`: Thanh toán qua VietQR Global.
- `QR`: Thanh toán QR Code (bao gồm UnionPay, QR Mobile Banking, Ví điện tử).
- `BNPL`: Mua trước trả sau (Buy Now Pay Later).
- `9704**`: Mã đầu BIN 6 số tương ứng với ngân hàng nội địa cụ thể (ví dụ `970436` cho Vietcombank — xem Mục `6.3`).
- `APPLEPAY` / `GOOGLEPAY` / `SAMSUNGPAY`: Thanh toán trực tiếp qua ví thiết bị tương ứng.
- `MOBILEBANKING`: Chỉ thanh toán QR Code qua ứng dụng ngân hàng.
- `EWALLET`: Chỉ thanh toán QR Code qua ví điện tử.
- `VC` | `MC` | `JC` | `AE`: Mã loại thẻ quốc tế truyền trong luồng Trả góp chọn trước (`Installment Spec v2.4`).

#### C. Tham Số Truyền Thêm Theo Từng Dịch Vụ Chuyên Biệt

| Dịch vụ | Tham số | Bắt buộc | Kiểu & Độ dài | Mô tả kỹ thuật |
| :--- | :--- | :---: | :---: | :--- |
| **Trả góp (Chọn trước ở Merchant — Spec v2.4)** | `vpc_ItaBank` | Theo luồng | `string(8..12)` | Mã Swift Code ngân hàng trả góp lấy từ API `/installments` (ví dụ `VTCBVNVX`, `BFTVVNVX`). |
| | `vpc_ItaTime` | Theo luồng | `string(2)` | Kỳ hạn trả góp theo tháng (`3`, `6`, `9`, `12`...). |
| | `vpc_ItaFeeAmount` | Theo luồng | `string(12)` | Phí trả góp **đã nhân 100** (ví dụ phí `25.000 VND` $\rightarrow$ `"2500000"`). |
| | `vpc_Theme` | Theo luồng | `string(10)` | Truyền `"ita"` khi đã chọn trước `vpc_ItaBank` từ Merchant. Nếu dùng theme `generalv2` chọn trên cổng OnePay thì không cần truyền các tham số `vpc_Ita*`. |
| **Khuyến mại (`Promotion` — `generalv2`)** | `vpc_Promotion_List` | Không | `string(1000)` | Mã Promotion ID do OnePay cấp cho chương trình khuyến mại. |
| | `vpc_Promotion_Amount_List` | Không | `string(1000)` | Số tiền thanh toán tương ứng cho chương trình ID nếu đơn vị tự tính giảm giá. |
| **Lưu thẻ (`Tokenization` — `generalv2`)** | `vpc_Customer_Id` | **Có (M)** | `string(64)` | ID duy nhất của khách hàng trên hệ thống đơn vị. **CẤM** truyền giá trị mặc định/dùng chung giữa nhiều khách hàng vì các khách hàng sẽ nhìn thấy thẻ đã lưu của nhau. Nếu 2 hệ thống dùng chung token group thì `vpc_Customer_Id` phải duy nhất trên cả 2 hệ thống. |

---

### 4.4. Xử Lý Kết Quả Trả Về — `ReturnURL` & `IPN` (`HD01-KT-TS` Mục II.4.3 & `Installment Spec` Mục II.4, II.6)

OnePay trả kết quả giao dịch qua 2 đường có cùng tập tham số query string (`[url]?[key=value]&[Key=value]&...`):
- **Đường `ReturnURL`**: Chuyển hướng trình duyệt khách hàng về trang nhận kết quả của Storefront.
- **Đường `IPN` (`Instant Payment Notification`)**: Gọi Server-to-Server về Backend (`/external/api/payment/onepay/ipn`) qua phương thức `GET` (query params) hoặc `POST` (`application/x-www-form-urlencoded`).

#### A. Bảng Tham Số Trả Về Trong `Payment Response` / `IPN`

| Tham số (`Key`) | Bắt buộc | Kiểu & Độ dài | Mô tả kỹ thuật |
| :--- | :---: | :---: | :--- |
| `vpc_Command` | Có | `string(16)` | Giá trị `vpc_Command` đã gửi sang cổng (`"pay"`). |
| `vpc_MerchTxnRef` | Có | `string(40)` | Mã giao dịch duy nhất đơn vị đã gửi sang cổng (`trans.transCode`). |
| `vpc_Merchant` | Có | `string(12)` | Mã `vpc_Merchant` đã gửi sang cổng (`providerInfo.merchantCode`). |
| `vpc_OrderInfo` | Có | `string(34)` | Mã đơn hàng đã gửi sang cổng (`trans.orderCode`). |
| `vpc_Amount` | Có | `string(12)` | Số tiền đã thanh toán (**đã nhân 100**).<br>- Với giao dịch trả góp có cộng phí trên cổng: `vpc_Amount` có thể lớn hơn `vpc_OrderAmount`.<br>- Với giao dịch Promotion: `vpc_Amount` có thể nhỏ hơn `vpc_OrderAmount`. |
| `vpc_TxnResponseCode` | Có | `string(3)` | Mã kết quả giao dịch. **Chỉ duy nhất giá trị chuỗi `"0"` là giao dịch thành công**. Mọi giá trị khác (`"1"`, `"99"`, `"253"`, `"B"`, `"F"`, `"Z"`...) đều là từ chối/thất bại. |
| `vpc_Message` | Có | `string(200)` | Mô tả chi tiết kết quả hoặc lỗi giao dịch (ví dụ `"Approved"`). |
| `vpc_Version` | Có | `string(2)` | Phiên bản cổng thanh toán (`"2"`). |
| `vpc_TransactionNo` | Không | `string(32)` | Mã giao dịch duy nhất sinh bởi OnePay (`extTransId`). |
| `vpc_PayChannel` | Không | `string(12)` | Kênh thanh toán: `"WEB"` (trên website) hoặc `"APP"` (qua Mobile Banking / Ví điện tử). |
| `vpc_Card` | Không | `string(7)` | Loại thẻ đã thanh toán: Quốc tế (`VC`, `MC`, `JC`, `AE`, `CUP`), Nội địa (6 số đầu BIN ngân hàng như `970436`), hoặc Ứng dụng thanh toán. |
| `vpc_CardNum` | Không | `string(16)` | Số thẻ đã che (masking 6 số đầu / 4 số cuối, ví dụ `412345xxxxxx1234`). |
| `vpc_CardUid` | Không | `string(32)` | Mã định danh duy nhất cho mỗi thẻ (không trả về cho `TCB`, `VIB`, `DongABank`). |
| `vpc_CardHolderName` | Không | `string(64)` | *(Trả góp)* Tên chủ thẻ. |
| `vpc_ItaBank` | Không | `string(12)` | *(Trả góp)* Mã Swift Code ngân hàng trả góp (`bankCode`). |
| `vpc_ItaFeeAmount` | Không | `string(12)` | *(Trả góp)* Phí trả góp (**đã nhân 100**; trong Cnow lưu `fee = parseFloat(vpc_ItaFeeAmount \|\| '0') / 100`). |
| `vpc_ItaTime` | Không | `string(2)` | *(Trả góp)* Kỳ hạn trả góp thực tế theo tháng (`paymentTerm`). |
| `vpc_ItaMobile` / `vpc_ItaEmail` | Không | `string(12/32)` | *(Trả góp)* Số điện thoại và Email khách hàng trả góp. |
| `vpc_OrderAmount` | Không | `string(12)` | *(Trả góp & Promotion)* Số tiền gốc của đơn vị truyền sang OnePay trước khi cộng phí trả góp hoặc trừ khuyến mãi. |
| `user_Xxxxxx` | Không | `string(64)` | Các tham số tùy chỉnh đơn vị đã truyền trong Request. |
| `vpc_SecureHash` | Có | `string(64)` | Chữ ký bảo mật `HMAC-SHA256` để đơn vị xác thực tính toàn vẹn của dữ liệu trả về. |

#### B. Năm Bất Biến Bảo Mật & Độ Tin Cậy Khi Xử Lý `ReturnURL` / `IPN`

1. **Không bắt cố định danh sách tham số trả về**: Số lượng tham số OnePay trả về phụ thuộc vào trạng thái giao dịch và loại thẻ. Hàm tạo chuỗi ký phải duyệt tự động toàn bộ tham số `vpc_*` và `user_*` có mặt trong request URL.
2. **Chống ép kiểu số lỏng lẻo trên `vpc_TxnResponseCode`**: OnePay có trả về các mã lỗi dạng chữ cái (`"B"`, `"D"`, `"E"`, `"F"`, `"U"`, `"Z"`). Trong một số ngôn ngữ hoặc phép ép kiểu lỏng, chuỗi chữ có thể bị ép về số `0`. Bắt buộc so sánh chuỗi nghiêm ngặt `query.vpc_TxnResponseCode === '0'`.
3. **Quy tắc xử lý khi `vpc_SecureHash` không khớp (Test Cases `SEC-02`, `OC-05`)**:
   - Nếu `vpc_TxnResponseCode === '0'` nhưng chữ ký `vpc_SecureHash` **KHÁC** chữ ký đơn vị tự tính (hoặc khách hàng tự ý sửa `vpc_TxnResponseCode=0` trên thanh địa chỉ ReturnURL), hệ thống **TUYỆT ĐỐI KHÔNG** cập nhật đơn hàng thành công và cũng **KHÔNG** chuyển đơn sang thất bại (`FAILED`), mà phải giữ nguyên trạng thái đang chờ (`WAIT_TO_CONFIRM` / `pending`) và chờ IPN chính thức hoặc gọi `QueryDR` để xác minh.
4. **Khóa Phân Tán Redis, Kiểm Tra Khớp Số Tiền & Atomic CAS (`OnepayPaymentService.receiveIpn`)**:
   - Bọc xử lý IPN trong khóa phân tán Redis `lock:onepay:ipn:${transCode}` (TTL `30.000ms`), luôn giải phóng trong `finally`.
   - Kiểm tra khớp số tiền: `paidAmount = Number(query.vpc_Amount) / 100` so với `expectedAmount = Number(trans.amount)`. Nếu `isNaN(paidAmount) || paidAmount <= 0 || Math.abs(paidAmount - expectedAmount) > 1`, đánh dấu `reconcileStatus: PaymentReconcileStatus.AMOUNT_MISMATCH`, phát cảnh báo `[ACCOUNTING_ALERT]` và không phát sự kiện thanh toán thành công.
   - Cập nhật trạng thái sang `SUCCESS` bằng điều kiện nguyên tử `{ _id: trans._id, status: { $ne: PaymentTransactionStatus.SUCCESS } }` để chống xử lý trùng khi IPN và ReturnURL đến đồng thời hoặc IPN gửi lặp (`IPN-02`, `IPN-03`, `IPN-04`). Không bao giờ cập nhật lùi từ `SUCCESS` về `FAILED`.
5. **Định dạng Phản hồi IPN & Cơ chế Retry của OnePay (`HD01-KT-TS` Mục II.4.3.2 tr.18)**:
   - Khi đơn vị ghi nhận IPN thành công: phản hồi HTTP Status `200` với nội dung `responsecode=1&desc=confirm-success`.
   - Khi IPN lỗi chữ ký: `responsecode=0&desc=confirm-fail` (hoặc `responsecode=0` theo Mục II.6.2 Spec v2.4).
   - Khi OnePay nhận được HTTP Status Code $\ne 200$ (ví dụ `500` hoặc timeout), OnePay sẽ tự động kích hoạt cơ chế **Retry IPN tối đa 3 lần, mỗi lần cách nhau 50 giây** (số lần và khoảng cách có thể cấu hình theo yêu cầu đơn vị).

---

### 4.5. API Truy Vấn Kết Quả Giao Dịch — `QueryDR API` (`HD01-KT-TS` Mục II.5 & `Installment Spec` Mục II.5)

- **Thời điểm gọi**: Sau **15–30 phút** kể từ khi tạo yêu cầu thanh toán mà chưa nhận được kết quả từ `ReturnURL` và `IPN`, hệ thống chủ động gọi `QueryDR API` (tần suất tối đa 1 phút/lần) và dừng lại ngay khi nhận được trạng thái cuối cùng.
- **Endpoint**: `POST {host}/msp/api/v1/vpc/invoices/queries`
- **Content-Type**: `application/x-www-form-urlencoded`
- **Tham số Request (`QueryDR`)**:
  - `vpc_Command`: `"queryDR"` (*Mandatory*, `string(16)`)
  - `vpc_Version`: `"2"` (*Mandatory*, `string(2)` — tài liệu `HD01-KT-TS` 2026 quy định mặc định là `"2"`; tài liệu trả góp v2.4 2023 ghi `"1"`)
  - `vpc_MerchTxnRef`: Mã giao dịch `transCode` cần truy vấn (*Mandatory*, `string(40)`)
  - `vpc_Merchant`: Mã Merchant ID của giao dịch (*Mandatory*, `string(12)`)
  - `vpc_AccessCode`: Access Code đi kèm Merchant ID (*Mandatory*, `string(8)`)
  - `vpc_User`: Tài khoản truy vấn do OnePay cấp — Sandbox: `"op01"` (*Mandatory*, `string(32)`)
  - `vpc_Password`: Mật khẩu truy vấn do OnePay cấp — Sandbox: `"op123456"` (*Mandatory*, `string(50)`)
  - `vpc_SecureHash`: Chữ ký `HMAC-SHA256` tính trên toàn bộ tham số `vpc_*` ở trên theo Mục `4.1` (*Mandatory*, `string(64)`)
- **Tham số Response (`QueryDR`) & Quy tắc Xử lý**:
  1. **Kiểm tra `vpc_DRExists` (`string(1)`) ĐẦU TIÊN**:
     - `"N"`: Không tồn tại giao dịch thanh toán trên OnePay.
     - `"Y"`: Có tồn tại giao dịch thanh toán $\rightarrow$ kiểm tra tiếp `vpc_TxnResponseCode`.
  2. **Kiểm tra `vpc_TxnResponseCode` (`string(3)`)**:
     - `"0"`: Giao dịch thanh toán **thành công** (trạng thái cuối cùng — cần kiểm tra khớp `vpc_Amount` và `vpc_SecureHash`).
     - `"300"`: Giao dịch đang **pending** (chưa phải kết quả cuối) $\rightarrow$ **tiếp tục gọi QueryDR ở chu kỳ sau**.
     - `"100"`: Giao dịch **đang tiến hành hoặc chưa thanh toán** (chưa phải kết quả cuối) $\rightarrow$ **tiếp tục gọi QueryDR ở chu kỳ sau**.
     - Khác `"0"`, `"100"`, `"300"`: Giao dịch **không thành công / thất bại** (trạng thái cuối cùng — dừng QueryDR).

---

### 4.6. Tích Hợp Trên Mobile App Qua Webview (`HD01-KT-TS` Mục II.6 tr.23–24)

- App Client gọi xuống Backend của đơn vị để tạo URL thanh toán OnePay, sau đó mở trang thanh toán trong **Webview của App** (không mở trình duyệt ngoài).
- Khi OnePay chuyển hướng về `vpc_ReturnURL` (trên Webview) và gọi `IPN` (về Backend), App đóng Webview và hiển thị màn hình kết quả thanh toán.
- **Lưu ý đặc biệt cho Ví thiết bị (`APPLEPAY`, `GOOGLEPAY`, `SAMSUNGPAY`)**:
  - Kiểm tra hệ điều hành của thiết bị người dùng để chỉ hiển thị phương thức tương thích.
  - Riêng **`GOOGLEPAY` bắt buộc phải mở trên Browser (trình duyệt ngoài)** để thực hiện thanh toán, không chạy trong Webview.

---

## 5. Bảng Mã Lỗi `vpc_TxnResponseCode` & Ánh Xạ Nội Bộ Cnow (`HD01-KT-TS` Mục III.1 & `Installment Spec` Mục III.3)

| Mã (`RC`) | Tên mã lỗi (OnePay) | Mô tả Tiếng Việt (`HD01-KT-TS`) | Mô tả Tiếng Anh | Trạng thái ánh xạ trong Cnow (`OnepayPaymentService.mapStatus`) |
| :---: | :--- | :--- | :--- | :--- |
| **`0`** | **Approved** | Giao dịch thành công. | Successful Transaction. | `PaymentTransactionStatus.SUCCESS` |
| `1` | Unspecified Failure | Ngân hàng từ chối cấp phép giao dịch (hoặc thẻ chưa kích hoạt thanh toán Internet). | Unspecified failure in the authorization process of your Card Issuer. | `PaymentTransactionStatus.FAILED` |
| `2` | Declined | Ngân hàng phát hành thẻ từ chối cấp phép giao dịch. | Card Issuer declined to authorize the transaction. | `PaymentTransactionStatus.DECLINED` |
| `3` | Timed Out | Không nhận được kết quả phản hồi từ Tổ chức phát hành thẻ. | No response from Card Issuer. | `PaymentTransactionStatus.TIMEOUT` |
| `4` | Expired Card | Tháng/Năm hết hạn của thẻ không đúng hoặc thẻ đã hết hạn sử dụng. | Invalid Expiration Date or your card is now expired. | `PaymentTransactionStatus.EXPIRED_CARD` |
| `5` | Insufficient Funds | Số dư/Hạn mức của thẻ không đủ để thanh toán. | Your card credit limit/account balance was not enough to cover the payment. | `PaymentTransactionStatus.INSUFFICIENT_FUNDS` |
| `6` | Error Communicating with Bank | Không nhận được kết quả phản hồi từ Tổ chức phát hành thẻ. | No response from Card Issuer. | `PaymentTransactionStatus.FAILED` |
| `7` | System Error | Lỗi trong quá trình xử lý giao dịch của Ngân hàng. | System error while processing transaction. | `PaymentTransactionStatus.FAILED` |
| `8` | Not Supported / Incorrect Card Number | Ngân hàng phát hành thẻ không hỗ trợ thanh toán trực tuyến / Số thẻ không đúng. | Card Issuer does not support online payment / Incorrect card number. | `PaymentTransactionStatus.INVALID_CARD` |
| `9` | Invalid Card Name | Tên chủ thẻ/tài khoản không hợp lệ. | Card Issuer declined / Incorrect card holder name. | `PaymentTransactionStatus.INVALID_CARD` |
| `10` | Expired / Locked Card | Thẻ hết hạn / Thẻ bị khóa. | Your card is now expired or deactivated. | `PaymentTransactionStatus.FAILED` |
| `11` | Not Registered | Thẻ/Tài khoản chưa đăng ký dịch vụ hỗ trợ thanh toán trực tuyến. | Your card/account was not activated features supporting for online payment. | `PaymentTransactionStatus.INVALID_CARD` |
| `12` | Invalid Card Date | Tháng/Năm phát hành hoặc hết hạn của thẻ không hợp lệ. | Invalid Issue Date or Expiration Date. | `PaymentTransactionStatus.INVALID_CARD` |
| `13` | Exist Amount | Giao dịch vượt quá hạn mức thanh toán trực tuyến theo quy định của Ngân hàng. | Your transaction was exceeded online payment limit. | `PaymentTransactionStatus.FAILED` |
| `14` | Invalid Card Number | Số thẻ không hợp lệ. | Invalid card number. | `PaymentTransactionStatus.FAILED` |
| `21` | Insufficient Fund | Số dư tài khoản không đủ để thanh toán. | Your account balance was not enough to cover the payment. | `PaymentTransactionStatus.INSUFFICIENT_FUNDS` |
| `22` | Invalid Account | Thông tin tài khoản không hợp lệ. | Invalid Account Information. | `PaymentTransactionStatus.INVALID_CARD` |
| `23` | Account Lock | Thẻ/Tài khoản bị khóa hoặc chưa được kích hoạt. | Your card/account is now blocked or not activated. | `PaymentTransactionStatus.INVALID_CARD` |
| `24` | Invalid Card Info | Thông tin thẻ/tài khoản không hợp lệ. | Invalid Card/Account Information. | `PaymentTransactionStatus.INVALID_CARD` |
| `25` | Invalid OTP | Mã xác thực OTP không hợp lệ. | Invalid OTP. | `PaymentTransactionStatus.INVALID_CARD` |
| `26` | Expired OTP | Mã xác thực OTP đã hết hiệu lực. | OTP has expired. | `PaymentTransactionStatus.INVALID_CARD` |
| `98` | Authentication Cancelled | Xác thực giao dịch bị hủy. | Authentication was cancelled. | `PaymentTransactionStatus.CANCELED_TRANSACTION` |
| `99` | User Cancel | Người dùng hủy giao dịch. | User cancelled transaction. | `PaymentTransactionStatus.CANCELED_TRANSACTION` |
| `100` | In Progress / Unpaid | *(QueryDR / SFTP)* Giao dịch đang tiến hành hoặc chưa thanh toán. | Transaction is in progress or unpaid. | Giữ nguyên trạng thái chờ *(tiếp tục QueryDR)* |
| `253` | Expired | Hết thời hạn nhập thông tin thanh toán (Session timeout). | Your session has expired / Transaction timed out. | `PaymentTransactionStatus.TIMEOUT` |
| `300` | Pending | *(QueryDR / SFTP)* Giao dịch đang chờ xử lý (Pending). | Pending transaction. | Giữ nguyên trạng thái chờ *(tiếp tục QueryDR)* |
| `B` | Transaction Blocked | Lỗi trong quá trình xác thực 3D-Secure của Ngân hàng phát hành thẻ. | Not authorized 3D-Secure complete / Authentication failed. | `PaymentTransactionStatus.FAILED_AUTHORIZATION` |
| `D` | Awaiting Processing | Lỗi trong quá trình xác thực giao dịch của Ngân hàng phát hành thẻ. | Authentication failed. | `PaymentTransactionStatus.FAILED_AUTHORIZATION` |
| `E` | CSC / Issuer Declined | Nhập sai CSC (Card Security Code) hoặc ngân hàng từ chối cấp phép. | Wrong CSC or Issuer Bank declined transaction. | `PaymentTransactionStatus.FAILED` |
| `F` | 3D Secure Failure | Xác thực giao dịch 3D-Secure không thành công. | 3D Secure Authentication Failed. | `PaymentTransactionStatus.FAILED_AUTHORIZATION` |
| `U` | Card Security Code Failed | Xác thực mã CSC không thành công. | CSC authentication was not successful. | `PaymentTransactionStatus.INVALID_CARD` |
| `Z` | Cannot Process Card | Giao dịch bị từ chối bởi hệ thống kiểm soát rủi ro OnePay. | Your transaction was declined. | `PaymentTransactionStatus.FAILED_AUTHORIZATION` |
| `Other` | Unspecified Error | Lỗi không xác định (liên hệ Hotline OnePay `1900 633 927`). | Unspecified failure. | `PaymentTransactionStatus.FAILED` |

---

## 6. Danh Sách Thẻ Test Sandbox, Mã Swift Code Trả Góp & BIN Ngân Hàng Nội Địa

### 6.1. Danh Sách Thẻ Thanh Toán Môi Trường Kiểm Thử (`HD01-KT-TS` Mục III.7 tr.29–30 & `Installment Spec` tr.13)

| Loại thẻ / Kịch bản | Tên chủ thẻ (`Card Holder Name`) | Số thẻ (`Card Number`) | Ngày phát hành / Hết hạn (`MM/YY`) | Mã `OTP` / `CVV` (`CSC`) | Ghi chú kiểm thử |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **ABB - ATM (Nội địa)** | `NGUYEN VAN A` | `9704250000000001` | `01/13` | `123456` | Thẻ ATM nội địa ABBank |
| **VCB - ATM (Nội địa)** | `NGUYEN VAN A` | `9704360000000000002` | `01/13` | `123456` | Thẻ ATM nội địa Vietcombank |
| **Visa (Quốc tế trả thẳng)** | *(Bất kỳ không dấu)* | `4000000000001091`<br>`4000000000001000`<br>`4440000009900010` | `05/2040` *(hoặc `05/2027`)* | `123` | Hỗ trợ test Trả thẳng, Promotion Visa 10% & Token |
| **MasterCard (Trả thẳng & Trả góp)** | *(Bất kỳ không dấu)* | `5123450000000008` | `05/2040` *(hoặc `05/2027`)* | `123` | Hỗ trợ cả Trả thẳng và Trả góp |
| **Visa chuyên dụng Trả góp** | `NGUYEN VAN A` | `4000000000001091` | `05/2040` *(hoặc `05/2027`)* | `123` | **Chọn ngân hàng `Vietcombank` (`BFTVVNVX`)** khi test trả góp |

### 6.2. Bảng 26 Mã Ngân Hàng Trả Góp (`Swift Code` — `vpc_ItaBank` / `Installments.bank_id`)

| STT | Tên Ngân hàng / Tổ chức Tài chính | Mã `Swift Code` (`vpc_ItaBank`) | STT | Tên Ngân hàng / Tổ chức Tài chính | Mã `Swift Code` (`vpc_ItaBank`) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | **SCB** | `SACLVNVX` | 14 | **TPBank** | `TPBVVNVX` |
| 2 | **BIDV** | `BIDVVNVX` | 15 | **Standard Chartered** | `SCBLVNVX` |
| 3 | **Sacombank** | `SGTTVNVX` | 16 | **Vietcombank** | `BFTVVNVX` |
| 4 | **VIB** | `VNIBVNVX` | 17 | **Eximbank** | `EBVIVNVX` |
| 5 | **MBBank** | `MSCBVNVX` | 18 | **OCB** | `ORCOVNVX` |
| 6 | **SHB** | `SHBAVNVX` | 19 | **Kien Long Bank** | `KLBKVNVX` |
| 7 | **VPBank** | `VPBKVNVX` | 20 | **ACB** | `ASCBVNVX` |
| 8 | **Techcombank** | `VTCBVNVX` | 21 | **VietinBank** | `ICBVVNVX` |
| 9 | **MSB** | `MCOBVNVX` | 22 | **PVcomBank** | `WBVNVNVX` |
| 10 | **SeABank** | `SEAVVNVX` | 23 | **HDBank** | `HDBCVNVX` |
| 11 | **ShinhanBank** | `SHBKVNVX` | 24 | **FE CREDIT** | `VPBKVNVXFE` |
| 12 | **Nam A Bank** | `NAMAVNVX` | 25 | **Citibank** | `CITIVNVX` |
| 13 | **HSBC** | `HSBCVNVX` | 26 | **HomeCredit** | `HMCRVNVX` |

### 6.3. Bảng 42 Mã BIN Ngân Hàng Nội Địa (`vpc_Card` / `vpc_CardList` — `HD01-KT-TS` Mục III.2 tr.26–27)

| STT | Ngân hàng | Mã BIN | STT | Ngân hàng | Mã BIN | STT | Ngân hàng | Mã BIN |
| :---: | :--- | :---: | :---: | :--- | :---: | :---: | :--- | :---: |
| 1 | Vietcombank | `970436` | 15 | HDBank | `970437` | 29 | LienVietPostBank | `970449` |
| 2 | BIDV | `970418` | 16 | SeABank | `970440` | 30 | KienlongBank | `970452` |
| 3 | Agribank | `970405` | 17 | ABBANK | `970425` | 31 | PG BANK | `970430` |
| 4 | VietinBank | `970415` | 18 | BAC A BANK | `970409` | 32 | Woori Bank | `970457` |
| 5 | Techcombank | `970407` | 19 | Nam A Bank | `970428` | 33 | SAIGONBANK | `970400` |
| 6 | VPBank | `970432` | 20 | NCB | `970419` | 34 | BAOVIET BANK | `970438` |
| 7 | Sacombank | `970403` | 21 | OceanBank | `970414` | 35 | IVB | `970434` |
| 8 | TPBank | `970423` | 22 | PVcomBank | `970412` | 36 | UOB VIETNAM | `970458` |
| 9 | MB Bank | `970422` | 23 | SCB | `970429` | 37 | VRB | `970421` |
| 10 | DongA Bank | `970406` | 24 | Viet Capital Bank | `970454` | 38 | GP Bank | `970408` |
| 11 | VIB | `970441` | 25 | VietABank | `970427` | 39 | Public Bank | `970439` |
| 12 | Eximbank | `970431` | 26 | ACB | `970416` | 40 | Viet Bank | `970433` |
| 13 | SHB | `970443` | 27 | Shinhan Bank | `970424` | 41 | VietCredit | `970460` |
| 14 | MSB | `970426` | 28 | OCB | `970448` | 42 | Viettel Money | *(App)* |

---

## 7. Ma Trận 26 Test Cases Nghiệm Thu Chuẩn OnePay & Checklist Go-Live (`HD01-KT-TS` Mục III.8 & IV)

### 7.1. Ma Trận 26 Kịch Bản Kiểm Thử Bắt Buộc (`HD01-KT-TS` Mục III.8 tr.30–33)

| Nhóm | Mã TC | Kịch bản kiểm thử (`Scenario`) | Điều kiện / Các bước thực hiện | Kết quả kỳ vọng (`Expected Result`) |
| :--- | :---: | :--- | :--- | :--- |
| **8.1 Payment Request** | `PR-01` | Redirect thành công sang OnePay | Cấu hình Merchant đúng, gọi yêu cầu thanh toán | Chuyển hướng sang trang thanh toán OnePay thành công |
| | `PR-02` | Thiếu `vpc_Merchant` | Bỏ tham số `vpc_Merchant` khi gọi sang OnePay | OnePay báo lỗi tham số |
| | `PR-03` | Sai `vpc_AccessCode` | Sửa sai `vpc_AccessCode` | OnePay báo lỗi tham số |
| | `PR-04` | `vpc_Amount` hợp lệ | Truyền `vpc_Amount` đúng định dạng (đã nhân 100) | Chuyển hướng sang trang thanh toán OnePay thành công |
| | `PR-05` | `vpc_Amount` sai định dạng | Truyền chữ vào `vpc_Amount` | OnePay báo lỗi tham số |
| | `PR-06` | `vpc_OrderInfo` chứa ký tự đặc biệt | Truyền ký tự đặc biệt `( / & ? )` vào `vpc_OrderInfo` | OnePay báo lỗi tham số |
| | `PR-07` | Trùng `vpc_MerchTxnRef` | Gửi lại mã `vpc_MerchTxnRef` cũ đã sử dụng | OnePay báo lỗi trùng tham số giao dịch |
| **8.2 Payment Process** | `PP-01` | Thanh toán thành công | Nhập đúng thẻ test và OTP hợp lệ | `vpc_TxnResponseCode = "0"` |
| | `PP-02` | Thanh toán thất bại (Fail 3D Secure) | Thanh toán bằng thẻ lỗi 3D Secure | `vpc_TxnResponseCode != "0"` |
| | `PP-03` | Khách hàng hủy giao dịch (`User cancel`) | Bấm nút Hủy giao dịch trên cổng OnePay | `vpc_TxnResponseCode = "99"` |
| | `PP-04` | Hóa đơn hết hạn (`Invoice expired`) | Tạo yêu cầu thanh toán và đợi hết timeout | `vpc_TxnResponseCode = "253"` |
| **8.3 ReturnURL & IPN** | `IPN-01` | Nhận IPN thành công | Thanh toán thành công, OnePay gọi IPN | Backend cập nhật trạng thái đơn hàng `SUCCESS` |
| | `IPN-02` | `ReturnURL` tới trước `IPN` | Giả lập ReturnURL về trước IPN | Đơn hàng cập nhật thành công, không xung đột |
| | `IPN-03` | `IPN` tới trước `ReturnURL` | Giả lập IPN về trước ReturnURL | Không cập nhật trùng lặp (`duplicate update`) giao dịch |
| | `IPN-04` | `IPN` gửi 2 lần liên tiếp | Giả lập IPN trả về 2 lần | Giữ trạng thái thành công, **tuyệt đối không cập nhật lùi từ thành công thành thất bại** |
| | `IPN-05` | Merchant trả HTTP $\ne 200$ | Giả lập Backend trả HTTP `500` ở lần 1 | OnePay tự động retry IPN, Backend bắt lại và cập nhật thành công |
| | `IPN-06` | Retry lần 2 thành công (tổng tối đa 3 lần) | Lần 1 `500` $\rightarrow$ Lần 2 `200` (`responsecode=1`) | Đơn vị cập nhật đơn hàng, OnePay dừng không retry lần thứ 3 |
| **8.4 Security (`SecureHash`)** | `SEC-01` | Chữ ký `vpc_SecureHash` hợp lệ | Verify `vpc_SecureHash` khớp 100% | Chấp nhận và cập nhật giao dịch thành công |
| | `SEC-02` | Chữ ký `vpc_SecureHash` sai | Sửa sai `vpc_SecureHash` trả về | Giữ trạng thái `pending` (`WAIT_TO_CONFIRM`), không xác nhận thành công |
| **8.5 QueryDR API** | `QDR-01` | Truy vấn giao dịch tồn tại | Truyền đúng `vpc_MerchTxnRef` đã tạo | `vpc_DRExists = "Y"` |
| | `QDR-02` | Truy vấn giao dịch không tồn tại | Truyền `vpc_MerchTxnRef` không tồn tại | `vpc_DRExists = "N"` |
| | `QDR-03` | Giao dịch vẫn đang xử lý | Tạo giao dịch nhưng chưa hoàn tất thanh toán | `vpc_TxnResponseCode = "100"` hoặc `"300"` |
| | `QDR-04` | Retry query tới trạng thái cuối (`final`) | Đợi 10p mới thanh toán hoặc để hết timeout | Trả lại trạng thái cuối cùng (`"0"` hoặc mã lỗi xác định) |
| **8.6 Other Cases** | `OC-01` | User bấm `Back` trình duyệt khi đang TT | Đang ở trang OnePay bấm nút Back browser | Đơn hàng **không** bị cập nhật thành `FAILED`, đợi IPN trả về |
| | `OC-02` | Double click nút Thanh toán | Bấm liên tục 3–4 lần nút Thanh toán | Chỉ tạo/xử lý 1 giao dịch hợp lệ duy nhất (hoặc tách mã `transCode` an toàn) |
| | `OC-03` | Mạng mất kết nối ngay sau khi nhập OTP | Ngắt mạng client ngay sau khi submit OTP | Backend vẫn nhận IPN từ OnePay và cập nhật trạng thái đơn hàng chính xác |
| | `OC-04` | Tải lại (`Reload`) trang `ReturnURL` nhiều lần | Nhấn F5 nhiều lần tại trang kết quả | Idempotent — không cập nhật duplicate giao dịch |
| | `OC-05` | Giả mạo URL thành công | Sửa `vpc_TxnResponseCode=0` trên ReturnURL rồi tải lại | Kiểm tra `vpc_SecureHash` phát hiện sai chữ ký $\rightarrow$ giữ giao dịch ở trạng thái `pending` (`WAIT_TO_CONFIRM`), không lên `SUCCESS` và không chuyển `FAILED` |

### 7.2. Checklist 6 Hạng Mục Nghiệm Thu & Triển Khai Production (`HD01-KT-TS` Mục IV.1 tr.34)
1. **Thay đổi Endpoint**: Chuyển toàn bộ Base URL từ `https://mtf.onepay.vn` sang `https://onepay.vn`.
2. **Cập nhật Thông số Thật**: Thay thế `vpc_Merchant`, `vpc_AccessCode` và `HashCode` (`merchantHashCode`) môi trường Test bằng thông số Production do OnePay cấp cho từng Pháp nhân (`PICO`, `NK`).
3. **Cấu hình IPN Chính thức**: Cung cấp URL nhận IPN Production (`https://<prod-api-domain>/external/api/payment/onepay/ipn`) cho OnePay cấu hình trên hệ thống thật.
4. **Kiểm thử Thực tế (Live Smoke Test)**: Thực hiện ít nhất 01 giao dịch thanh toán thật thành công (giá trị nhỏ) để xác minh toàn bộ luồng từ Payment Request $\rightarrow$ ReturnURL $\rightarrow$ IPN $\rightarrow$ `TopicFinanceOrderPaidMessage`.
5. **Bảo mật Khóa (`Key Security`)**: Đảm bảo `merchantHashCode` được mã hóa `AES-256-GCM` trong DB (`MasterCryptoHelper`), tuyệt đối không lộ trên Frontend hoặc log.
6. **Xác thực Chứng chỉ SSL**: Đảm bảo chứng chỉ HTTPS trên cả Storefront (`ReturnURL`) và Backend (`IPN URL`) còn hạn và hợp lệ.
- **Đầu mối kỹ thuật OnePay (`HD01-KT-TS` Mục IV.2)**:
  - Mr. Dương: `duongtt@onepay.vn` — `0367573937`
  - Mr. Đại: `dait@onepay.vn` — `0964370527`
  - Hotline hỗ trợ OnePay: `1900 633 927` — Email: `support@onepay.vn`

