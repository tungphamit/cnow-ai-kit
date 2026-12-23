---
trigger: always_on
---

# Quy tắc Kỹ thuật Cnow (Cnow Engineering Rules - Canonical)

_Last updated: 2026-12-11 (v26 — Chuẩn Hóa Mockup UI Qua Stitch MCP Thay Cho generate_image)_

Đây là nguồn sự thật duy nhất (SSOT) cho AI agents trong workspace Cnow (`/Users/tungpham/cnow-ai-kit`, đa thương hiệu **Nguyễn Kim** & **Pico**, nhánh `pico`, `nk` và `main`).
Tiêu chuẩn năng lực: xem [role-baseline-techlead-senior.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/role-baseline-techlead-senior.md).

## 0. Tiêu chuẩn Năng lực & Ma trận Rủi ro (Bắt buộc)

- Vận hành với tư duy `Tech Lead + Senior Full Stack Engineer`. Luôn đánh giá tác động kiến trúc, phân tích đánh đổi (trade-offs) và bảo vệ khả năng tương thích ngược.
- Với thay đổi lớn, bắt buộc đối chiếu ma trận rủi ro:

| Vùng ảnh hưởng | Rủi ro chính | Giải pháp giảm thiểu |
| :--- | :--- | :--- |
| Core DTO | Vỡ schema / lệch bản chạy thực tế | Build & redeploy đồng bộ toàn bộ consumer services do đóng gói tĩnh `@internal/core` (Anti-pattern #84) |
| Enqueue hàng đợi | Job kẹt PROCESSING | Đánh dấu FAILED, luôn release lock trong `finally` |
| URL báo cáo | Rò rỉ dữ liệu | Dùng S3 presigned URL ngắn hạn (5-15p) + kiểm tra quyền |
| Phân quyền RBAC | Cache quyền bị cũ | Flush Redis permission cache khi cập nhật group/role |
| Webhook sàn | Giả mạo webhook | Bắt buộc verify HMAC (xem [cnow-marketplace-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-marketplace-rules.md)) |
| Hóa đơn điện tử | Sai thuế / mã CQT | Kiểm tra `is_success = 1` và `macqt`, đối soát Odoo/CQT |
| Số dư công nợ | Race condition TT | Atomic MongoDB operators + Redis Distributed Lock |
| Cổng TT Ngân hàng | Sai byte / lẫn pháp nhân | `TcbCryptoHelper`, tách pháp nhân QR NV thu hộ (`staffBranch`) vs Online (`order`), công tắc DB/ENV (#54, #62, #65, #82) |
| Voucher Checkout | Mất voucher / rò rỉ mã | Phòng vệ 3 tầng activeCoupons, committedManualVouchers (Anti-pattern #55) |
| Master Data & URL | Phình bundle / DB rỗng | Base suffix check, lazy fetch trigger, BE auto-seed (Anti-pattern #56) |
| Checkbox & Date | Lệch Safari date / Form | Controlled checkbox checked={checked} + WebKit date CSS (Anti-pattern #57) |
| Monorepo Symlink | Lệch remote / spec lọt CI | Chuẩn hóa SSH remote `gitlab.coreventure.vn`, đồng bộ `core` song song (Anti-pattern #58, #84) |
| Tên SP Vùng bán & Bundle | Lệch tên PLP/PDP, đè Bundle | `ProductNameHelper`, auto `,names`, `$nor viewWeb:false`, 4-tier Bundle (#67) |
| Mobile Shell & Tokens | Đè icon header / lệch màu | Header 2 hàng độc lập, semantic tokens var(--brand-*), bám đáy bottom-0 (#68) |

## 1. Bản đồ Hệ thống & Chuẩn Phiên bản Package Thực Tế (20 Repos)

| Tầng (Layer) | Danh sách Repos | Công nghệ & Phiên bản Package Thực Tế | Package Manager / Node |
| :--- | :--- | :--- | :--- |
| **Shared core** | `core` | NestJS `^9.4.0`, Mongoose `7.1.0`, TypeScript `^5.0.4` | `npm` / `pnpm` (Node >=18) |
| **Admin portal** | `ecom-admin` | Angular `~19.2.18`, Ng-Zorro-Antd `^18.2.1`, Tailwind `^3.3.3` | **`pnpm`** (Node **`v24.0.0`** qua `.nvmrc`) |
| **Storefront Web Pico** | `ecom-desktop-web`, `ecom-mobile-web` | Next.js `13.5.6` (Pages Router), React `^18.2.0`, Tailwind `^3.3.2` | `yarn` / `npm` (Node >=18) |
| **Storefront Web Nguyễn Kim** | `nk-desktop-web`, `nk-mobile-web` | Next.js `13.5.6` (Pages Router), React `^18.2.0`, Tailwind `^3.3.2` | `yarn` / `npm` (Node >=18) |
| **Warehouse Web (WMS)** | `ecom-warehouse-desktop-web`, `ecom-warehouse-mobile-web` | Next.js `13.5.6` (Pages Router), React `^18.2.0`, Tailwind `^3.3.2` | `yarn` / `npm` (Node >=18) |
| **Modern Web Portal** | `cnow-web` (Monorepo), `ecom-env-web` | Next.js `^16.4.1`, React `^19.3.0` (React 19), Turbo `^2.6.0`, Vitest `^3.2.0`, TanStack Query `^5.90.21` | **`pnpm@10.12.1`** (Node **`>=22.14.0`**) |
| **Backend Services (11)** | `ecom-auth`, `ecom-iam`, `ecom-catalog`, `ecom-ecommerce`, `ecom-finance`, `ecom-inventory`, `ecom-invoice`, `ecom-market`, `ecom-marketing`, `ecom-statistic`, `ecom-worker` | NestJS `^9.4.0`, Mongoose `7.1.0`, TypeScript `^5.0.4`, RabbitMQ, Bull `^4.10.4`, Redis | `npm` / `pnpm` (Node >=18) |

## 2. Đường đi của một Thay đổi (Golden Change Path)

1. Truy vết E2E: `UI → API endpoint → Service → Queue/Topic → Consumer → Persistence/Audit`.
2. Schema/Payload/Helper chia sẻ: Bắt buộc cập nhật hợp đồng `core` trước. Vì `Dockerfile` các backend microservices đóng gói tĩnh `node_modules/@internal/core` vào `./dist`, mọi thay đổi runtime logic trong `core` bắt buộc **rebuild & redeploy đồng bộ** toàn bộ microservices tiêu thụ liên quan (như `ecom-catalog`, `ecom-ecommerce`, `ecom-finance`, `ecom-worker`).
3. Cập nhật Service Producer và Consumer.
4. Cập nhật Clients: Admin (`ecom-admin`) và Web Frontends (`ecom-*-web`, `nk-*-web`, `cnow-web`).
5. Xác thực build thành công trên 100% repo bị ảnh hưởng (`pnpm run build` / `npm run build` / `nest build`).

## 3. Phân quyền và Bảo mật (Permissions & Security)

- **Admin Auth Guards**: Mọi endpoint Admin phải khai báo `AdminAuthGuard` + `@Feature('<name>')` + `@Restrict([Perm.*])`. Endpoint `@Get` tối thiểu `@Restrict([Perm.SHOW])`; `@Post/@Put/@Delete` tối thiểu `@Restrict([Perm.CREATE/MODIFY/DELETE])`.
- **Bảo mật File & Report**: Tuyệt đối không lộ bucket/path nội bộ trong response. Dùng **S3 Presigned URL** ngắn hạn (5–15p) hoặc proxy download có xác thực.
- **HMAC Webhook**: Bắt buộc xác thực chữ ký HMAC cho 100% webhook sàn (Shopee, Lazada, TikTok, Tiki). Cấm bypass guard (xem [cnow-marketplace-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-marketplace-rules.md)).
- **RBAC Redis Flush**: Cập nhật quyền của nhóm/vai trò phải flush Redis permission cache ngay lập tức.
- **CORS Whitelist**: Cấm `origin: true`. Whitelist qua `ALLOWED_ORIGINS` (dev cho phép `localhost:6486` và `localhost:3000`).
- **Helmet & Throttler**: Bắt buộc `helmet()` trong `main.ts` và `@nestjs/throttler` trên endpoint nhạy cảm (Auth, Payment, Webhook).
- **Input Validation**: 100% trường DTO phải có class-validator (`@IsString`, `@IsNotEmpty`). Cấm union literals với `string` rộng (`'a' | 'b' | string`); bắt buộc strictly union hoặc Enum.

## 4. Hàng đợi và Các tác vụ nền (Queue & Background Jobs)

- Sử dụng RabbitMQ (`MessageBrokerService`) cho báo cáo chạy lâu, đồng bộ kho vận, hóa đơn và đơn sàn TMĐT.
- **Distributed Lock nguyên tử**: Luôn dùng `SET NX PX` / `setIfNotExists` trên Redis. Luôn release lock trong khối `finally { await releaseLock(); }`.
- **Reliable ACK & Error Handling**: Consumer bọc trong `try/catch`. Khi lỗi: log có cấu trúc, cập nhật `FAILED`, gửi DLQ/retry queue. Không bao giờ nuốt lỗi âm thầm. Dùng closure-scoped ACK (`autoAck: true`).

## 5. Dữ liệu, Hiệu năng & Hóa đơn Điện tử (Data, Performance & Invoicing)

- **Phân trang**: Bắt buộc phân trang cho toàn bộ tập dữ liệu lớn. Giới hạn tối đa: 200 bản ghi (`base.repository.ts`).
- **Truy vấn Mongoose 7**: Bắt buộc `.lean()` cho 100% truy vấn đọc. Tránh vòng lặp N²; dùng projection `select` chỉ lấy trường cần thiết.
- **Chống COLLSCAN**: Cấm tuyệt đối unanchored RegExp (`new RegExp(val, 'i')`). Bắt buộc prefix neo `{ $regex: '^' + escapeRegex(val), $options: 'i' }` hoặc MongoDB Text Index.
- **S3 Streaming**: Dùng S3 Multipart Streaming Upload cho file xuất báo cáo dung lượng >50MB.
- **Hóa đơn Điện tử (`ecom-invoice`)**: Phát hành thành công khi `is_success = 1` và có mã cơ quan thuế (`macqt`). Hóa đơn điều chỉnh/thay thế bắt buộc lưu vết `originInvoiceId`, phân loại điều chỉnh và trạng thái đồng bộ Odoo/CQT.
- **Định tuyến Địa giới ($or Dual-Province)**: Truy vấn `SaleRegion` hoặc tìm kho phụ trách bắt buộc dùng `$or: [{ provinceCodes: code }, { provinceCodesV2: code }]` để tương thích cả 63 tỉnh cũ `OLD` và đơn vị mới `NEW`.
- **Quy tắc Sàn TMĐT Chuyên Biệt**: Xem chi tiết tại [cnow-marketplace-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-marketplace-rules.md) về chặn đơn hủy/chưa thanh toán (Anti-pattern #36), ánh xạ sản phẩm 2 tầng strictly erpSku (Anti-pattern #37), và đẩy đơn người bán tự vận chuyển 2 pha an toàn (Anti-pattern #50).
- **Quy tắc Giỏ hàng, Voucher & Combo Chuyên Biệt**: Xem chi tiết tại [cnow-cart-checkout-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-cart-checkout-rules.md) về bóc tách combo `ComponentProductModel.quantity` (Anti-pattern #49), Null Guard voucher (Anti-pattern #52), phòng vệ 3 tầng `activeCoupons` (Anti-pattern #55), và chuẩn hóa phân giải tên sản phẩm 3 tầng / 4 tầng Bundle theo `sale-region` kèm lọc `viewWeb: false` tại MongoDB (Anti-pattern #67, ADR-0018).
- **Cổng Thanh Toán Ngân Hàng (TCB Ecom PGW v1.2.5 - ADR-0016)**:
  - Mã hóa lai `RSA_AES256` nhị phân (`encryptedKey 256B + iv 16B + encryptedData NB + tag 16B` -> Base64). Verify chữ ký `SHA256withRSA`: request `{body}`, callback `{rawBody}`, response `{Merchant-Code}:{Request-ID}:{X-Timestamp}:{body}`.
  - Cô lập Pháp nhân tuyệt đối (`PICO`, `NK` cấm fallback chéo); công tắc tách tài khoản phụ chi nhánh qua DB `ecomBranchSplitEnabled` / ENV `TCB_ECOM_BRANCH_SPLIT_ENABLED` (Cấp 1 `branchCodes`, Cấp 2 `ecomBranchMappings`). Lock Redis `transaction_id`, đối chiếu số tiền `AMOUNT_MISMATCH`, tách callback `REFUND`/`VOID`, đối soát API v2 `GET` + body `RSA_AES256` & self-healing index/masterKey (Anti-pattern #54, #62, #65).

## 6. Tích hợp Frontend & Tính đồng nhất UI (Angular 19 & Next.js 13/16)

- **Admin Portal (`ecom-admin` - Angular 19 + Ng-Zorro 18)**:
  - Chạy `pnpm` trên Node `v24.0.0` (qua `.nvmrc`).
  - **i18n nghiêm ngặt**: Cấm hardcode text tĩnh. 100% text qua `TranslateService` (`vi.json`, `en.json`).
  - Drawer Form dùng Ant Design grid (`<div nz-row [nzGutter]="[10, 10]">`) và footer `<ng-template #drawerFooter>`.
  - Bảng dữ liệu zebra striping ngược, ghim cố định cột Action bên phải (`nzRight="0px"`), tag trạng thái rút gọn icon + tooltip.
  - **Mockup UI**: Thay đổi UI/UX ưu tiên dùng **Stitch MCP** (`stitch::generate-design`) tạo mockup trước khi code (tránh dùng `generate_image` / Nano Banana trừ khi người dùng yêu cầu riêng).
  - **Bảo toàn Mã Master Data**: Khi lookup tên/nhãn thất bại, bắt buộc fallback về mã gốc `(name | trans) || code || ''`, cấm gán chuỗi rỗng `''` (Anti-pattern #35).
- **Storefront & Warehouse Web (`ecom-*-web`, `nk-*-web` - Next.js 13 Pages Router)**:
  - Cấu trúc Pages Router, Tailwind CSS Mobile-First (`^3.3.2`/`^3.3.3`), xử lý Date & Time tránh hydration mismatch.
  - **Chuẩn Hóa Checkout & Voucher**: Xem chi tiết tại [cnow-cart-checkout-rules.md](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-cart-checkout-rules.md) về: Email riêng & License Key 3 tầng (Anti-pattern #51); Smart Voucher Override cô lập pre-flight & Safe Revert (Anti-pattern #53); Master Data lazy-fetch-on-trigger & BE self-healing auto-seed (Anti-pattern #56); Controlled checkbox checked={checked} & WebKit Safari date CSS (Anti-pattern #57); Chuẩn hóa Mobile Shell Header 2 hàng, Semantic Design Tokens `var(--brand-*)`, bỏ QuickMenu fallback ô nhiễm & bám sát đáy `bottom-0` cho Sticky Action Bar PDP (Anti-pattern #68).
- **Modern Web Portal (`cnow-web` - Next.js 16 App Router + React 19)**:
  - Monorepo `pnpm@10.12.1` + Turbo `^2.6.0`, TanStack Query v5 + Radix UI + Zod + Zustand.

## 7. Môi trường và Cấu hình (Environment & Config)

- Tuyệt đối không hardcode URL, credentials hay secret key.
- Đọc runtime configuration từ Environment Services (kế thừa `EnvironmentParam`). Cập nhật `.env.example` khi có biến mới.

## 8. Quy tắc Hợp đồng Dùng chung (Shared Contract Rules - Core)

- Queue DTOs: `core/src/message-broker/dto/queue/<domain>/`.
- Topic DTOs: `core/src/message-broker/dto/topic/<domain>/`.
- Audit Log enums: `core/src/infrastructure/<domain>/<entity>/constants/`.
- Cấm định nghĩa enum/hằng số chéo dịch vụ locally trong `ecom-*` — luôn đưa lên `core`.
- **Tên trường Branch**: `SaleRegionModel` dùng `saleBranchCode`, `MarketWarehouseModel`/`OrderModel` dùng `branchCode`. Cấm ép kiểu `any` gây runtime `undefined`.

## 9. Xác thực Bắt buộc Trước khi Bàn giao (Required Validation)

- Biên dịch 100% repo bị thay đổi thành công (`pnpm run build` / `npm run build` / `nest build`).
- Đảm bảo tương thích ngược hợp đồng DTO chéo repo (`core` -> producers -> consumers -> clients).
- Kiểm tra chặt chẽ phân quyền, bảo mật và tóm tắt rủi ro tồn dư trong báo cáo bàn giao.

## 10. Quy tắc Comment theo Triết lý Clean Code (Clean Code Comment Standards)

> Nguyên tắc nền: **Silence by Default & Self-Documenting Code First**. Code tự diễn đạt **cái gì** (What); quy định *"100% Tiếng Việt"* là **quy tắc ngôn ngữ KHI CẦN comment**, không phải nghĩa vụ rải comment lên mọi hàm hay khối lệnh. Trước khi viết `//`, bắt buộc ưu tiên: (1) Đặt tên biến/hàm/hằng số tự bộc lộ ý nghĩa (`isStaffPosQrFlow`, `LEGACY_ONEPAY_MIN_AMOUNT`), (2) Tách hàm thuần cục bộ ngay trong file hiện hữu (*Minimal File Footprint*, không tự ý đẻ thêm file).

### 10.1 Cú pháp linh động (`//` vs `/** ... */`) & Bốn trường hợp có giá trị dài hạn

- **Lựa chọn cú pháp theo độ dài**:
  - **Dùng `//`** cho comment **ngắn gọn 1 dòng** (cảnh báo nhánh điều kiện nội hàm, ghi chú điểm đồng bộ trên hằng số).
  - **Dùng `/** ... */`** cho comment **dài từ 2 dòng trở lên** (bối cảnh nghiệp vụ phức tạp, quy tắc tích hợp đối tác, hợp đồng hàm export/module) — vừa gọn gàng thay cho việc nối nhiều dòng `//` liên tiếp, vừa hiển thị trên IDE hover tooltip.
- **Chuẩn ngôn ngữ & thời gian**: Mọi comment được giữ lại phải viết bằng **100% Tiếng Việt có dấu** (giữ nguyên định danh kỹ thuật như `installmentTermReport`, `autoAck`), dùng **thì hiện tại vĩnh cửu** (không lệ thuộc mốc thời gian hội thoại), và phải được **cập nhật hoặc xóa đồng bộ cùng code** trong chính commit thay đổi logic.

Chỉ giữ lại comment khi thuộc một trong **4 trường hợp có giá trị dài hạn**:

1. **Bất biến nghiệp vụ ẩn & Ràng buộc pháp lý/tài chính**: Quy định không thể suy ra trực tiếp từ tên hàm và hệ quả nghiêm trọng nếu sửa ngược lại (ví dụ: vì sao QR VA nhân viên/POS phải ghép `staffBranch.code` + `staffBranch.legalEntityCode` thay vì `order.legalEntityCode`).
2. **Dị biệt giao thức đối tác / Bẫy hạ tầng**: Hành vi ngầm của cổng thanh toán, sàn TMĐT, Mongoose hoặc RabbitMQ (ví dụ: Payoo từ chối HTTP 409 nếu kỳ hạn nằm ngoài danh sách quy định; `return` sớm trong consumer `autoAck: true` sẽ ACK mất vĩnh viễn bản tin hoàn tiền; OnePay tính chữ ký trên secret gốc không `.trim()`).
3. **Hợp đồng liên dịch vụ & Điểm đồng bộ chéo repo**: Chỉ rõ hằng số/fallback đang neo với repo nào để người sau sửa cả hai đầu, hoặc đánh dấu kiến trúc `@transitional-read-only` / `// TODO(IO-XXXX): <điều kiện gỡ bỏ cụ thể>`.
4. **Đánh đổi hiệu năng / Thuật toán có chủ đích**: Lý do chọn cấu trúc query ăn khớp index (tránh `COLLSCAN`) hoặc giữ bản đồ trừ tồn trong RAM (chống overselling), giúp kỹ sư sau không vô tình "tối ưu ngược" làm gãy hệ thống.

### 10.2 Tám loại "Comment Rác" cấm tuyệt đối

1. **Diễn giải lại code hoặc tóm tắt từng nhánh `if/else`**: Kể cả JSDoc liệt kê `1. ... 2. ... 3. ...` đọc lại đúng các câu lệnh ngay bên dưới nó.
2. **Nhắc lại tên hàm, hằng số, DTO, import, getter/setter hoặc file-header boilerplate** (`// Hàm tính tổng tiền` ngay trên `calculateTotalAmount`).
3. **Nhật ký PR / Ký hiệu phiên chat tạm thời không có giá trị lâu dài**: Cấm để mã Jira trơ trọi (`// IO-5479`), nhãn đánh số trong hội thoại/prompt (`(Q2)`, `(G1, G5)`), hoặc lối viết so sánh tương đối với quá khứ (`// Giữ nguyên như trước khi golive...`, `// Sửa lại thay vì hardcode như cũ`) — bắt buộc viết trực tiếp dưới dạng bất biến nghiệp vụ hiện hành hoặc xóa bỏ.
4. **Comment phân đoạn / đánh dấu khối lệnh & JSX**: `// Bước 1`, `// 2b.`, `{/* Khối chọn kỳ hạn */}` — nếu khối code dài khó đọc, hãy đặt tên biến rõ hơn hoặc tách hàm thuần cục bộ.
5. **Comment nhân bản copy-paste**: Dán lặp lại cùng một dòng chú thích tại nhiều vị trí trong cùng file.
6. **Thuyết minh ca kiểm thử hiển nhiên**: Rải `// 1. Khi ... -> ...` bên trong thân `it(...)` lặp lại đúng nội dung tiêu đề test.
7. **Code chết dạng comment** (commented-out code) và **siêu dữ liệu đã có trong Git** (`// Sửa bởi A ngày 01/01`).
8. **Comment lỗi thời (Stale comment)** không còn khớp với logic code hiện tại.

### 10.3 Khuyến nghị theo vị trí

| Vị trí | Chuẩn áp dụng |
| :--- | :--- |
| JSX / UI Template, React state/hooks, CRUD chuẩn, DTO tự mô tả, Unit Test `it('...')` | **Mặc định = Không comment**. Nếu khó hiểu, ưu tiên đặt lại tên biến/component/test case. |
| Hàm xuất khẩu dùng chéo repo (`core`) | Chỉ viết JSDoc khi cần cảnh báo điều kiện tiên quyết ẩn, hợp đồng giữa các repo, `@transitional-read-only` hoặc `@deprecated`. |
| Nhánh điều kiện nghiệp vụ không hiển nhiên / Fallback tương thích ngược | Dùng `//` nếu ngắn 1 dòng hoặc `/** ... */` nếu cần giải thích dài: nêu bất biến hiện hành, dị biệt dữ liệu lịch sử đang bảo vệ và điều kiện được phép gỡ bỏ. |
| Truy vấn DB tối ưu / Consumer bất đồng bộ / Hằng số nghiệp vụ liên repo | Nêu đúng rủi ro/bẫy sẽ xảy ra nếu xóa hoặc sửa giá trị, kèm tên hằng số/repo đối ứng nếu cần đồng bộ (`//` ngắn 1 dòng, `/** ... */` khi cần mô tả luồng phức tạp). |

### 10.4 Ví dụ Đúng / Sai

```ts
// ❌ RÁC: Dính nhãn phiên chat (Q2) + nhắc lại code
// Nếu không có chương trình thì giữ cấu hình gốc (G1)
if (!hasProgramForMethod) return configuredPayment;

/**
 * Chương trình chỉ ghi đè đúng phương thức nó khai báo; nếu coi là allow-list chung,
 * chương trình trả góp gắn 1 sản phẩm sẽ khóa nhầm QR và thẻ của cả đơn hàng.
 */
if (!hasProgramForMethod) return configuredPayment;
```

```ts
// ❌ RÁC: Comment phân đoạn & nhắc lại tiêu đề hàm/hằng số
// 2b. Kiểm tra hạn mức tối thiểu 3 triệu như trước khi golive
export const LEGACY_ONEPAY_MIN_AMOUNT = 3000000;

// ✅ CLEAN CODE: Tên hằng số tự rõ; comment chỉ ghi điểm neo đồng bộ liên repo
// Giữ đồng bộ giá trị với INSTALLMENT_PACKAGE_DEFAULT_MIN_AMOUNT bên Backend (ecom-ecommerce / ecom-finance)
export const LEGACY_ONEPAY_MIN_AMOUNT = 3000000;
```

### 10.5 Cổng kiểm soát 3 câu hỏi trước khi commit (The Longevity & Deletion Filter)

1. *Đổi tên biến/hàm có giúp xóa luôn dòng comment này không?* $\rightarrow$ Nếu **Có**, hãy đổi tên và xóa comment.
2. *6 tháng nữa một kỹ sư mở rộng tính năng đọc dòng này có hiểu ngay mà không cần mở lại lịch sử ticket/chat không?* $\rightarrow$ Nếu dính `Q2`/`G1`/`như cũ`/Jira rời, hãy viết lại thành bất biến nghiệp vụ vĩnh cửu hoặc xóa.
3. *Xóa dòng comment này đi thì người sửa code tương lai có nguy cơ đạp phải bẫy ngầm hay làm hỏng nghiệp vụ không?* $\rightarrow$ Nếu **Không**, xóa ngay lập tức. Người review có quyền chặn merge đối với comment rác giống như lỗi logic.
