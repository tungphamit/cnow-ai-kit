---
name: angular-admin-portal
description: "Cẩm nang toàn diện phát triển Admin Portal Angular trong ecom-admin (Angular 19, Ng-Zorro-Antd 18, TypeScript 5.8, pnpm, Node 24), bao gồm tích hợp API, phân quyền RBAC (@Restrict/@Feature), Drawer Forms, Table Sticky Action, bảo toàn mã Master Data, quy trình thao tác an toàn (Bulk Actions, Confirmation Dialogs, Audit Trail)."
---

# Portal Admin Angular Toàn Diện (Angular 19 Admin Portal - Pico & Cnow)

_Last updated: 2026-12-21 (v16 — Flex Chống Tràn `nz-select`, Ảnh Sản Phẩm Đa Pháp Nhân `entityOverrides` & Polling Job Nền Tập Trung)_

Cẩm nang này là nguồn hướng dẫn duy nhất cho việc phát triển, refactor và vận hành các tính năng trong cổng quản trị `ecom-admin`.

---

## 1. Stack Công Nghệ & Lệnh Vận Hành

- **Framework**: Angular `~19.2.18`, Ng-Zorro-Antd `^18.2.1`, TypeScript `~5.8.3`, Tailwind CSS `^3.3.3`.
- **Trình quản lý gói**: BẮT BUỘC dùng **`pnpm`** (Node **`v24.0.0`** qua `.nvmrc`). Tuyệt đối không dùng `npm`.
- **Lệnh thực thi & Kiểm chứng bắt buộc trước khi commit**:
  ```bash
  pnpm start                        # Chạy dev server (port 6486)
  pnpm exec eslint <changed-files>  # BẮT BUỘC: Kiểm tra strict ESLint trước khi commit
  pnpm run build:uat                # BẮT BUỘC KHI SỬA `.ts`/`.html`/`.module.ts` (`aot: true`): Bắt `TS2393`, lệch model & lỗi NG5002/NG0302
  pnpm run build:pico               # Build production Pico (`aot: true`, `optimization: true`)
  pnpm run build:dev                # Build dev (`aot: false` JIT — CẢNH BÁO: KHÔNG kiểm tra cú pháp HTML template lúc build!)
  ```
  - **Cảnh báo Bẫy JIT `build:dev` (`"aot": false` — Tránh Anti-pattern #74)**:
    - Cấu hình `dev` và `local` trong `angular.json` đặt `"aot": false`, nên `pnpm run build` / `pnpm run build:dev` chỉ đóng gói chuỗi HTML thô mà **không kiểm tra cú pháp template**. Nếu 1 component có thẻ đóng lệch (ví dụ mở `<ng-template>` nhưng đóng `</ng-container>`), khi trình duyệt lazy-load `@NgModule` (như `SettingModule`), Angular JIT sẽ văng lỗi ngay giữa vòng lặp `setScopeOnDeclaredComponents()`, làm `pipeDefs` (`translate`, `trans`) của **toàn bộ các component còn lại trong cùng Module bị `null`** và đánh sập cả nhóm menu với lỗi hệ quả `NG0302: The pipe 'translate' could not be found`.
    - **Quy tắc cổng kép trước khi commit/push `dev`/`uat`**: Mọi thay đổi trên `ecom-admin` (kể cả **chỉ sửa file `.ts` component/model**) BẮT BUỘC chạy đồng thời **`pnpm exec eslint <changed-files>`** (bắt `@typescript-eslint/no-shadow` và các rule strict mà Jenkins CI cưỡng chế nhưng `ng build` bỏ qua) **và** **`pnpm run build:uat`** / `pnpm run build:pico` (`"aot": true`, bắt `TS2393: Duplicate function implementation`, thiếu trường trên model và lỗi `NG5002`/`NG0302`). Với logic định dạng/hiển thị dùng lại ở `>= 2` màn hình (như `formatPaymentPartnerLabel`, `resolvePaymentPartnerDisplay`), trích xuất pure helper vào file model dùng chung thay vì nhân bản method trong component.
  - **Lưu ý Strict Type-Checked ESLint (Tránh Anti-pattern #59)**:
    - Không viết union thừa với `unknown` (ví dụ `Record<string, string> | unknown` $\rightarrow$ chỉ dùng `unknown`).
    - Trong `new Promise()`, mọi lệnh `reject(...)` trong `catch (err)` bắt buộc truyền instance `Error`: `reject(err instanceof Error ? err : new Error('...'))`.

---

## 2. Quy Chuẩn Giao Diện & Trải Nghiệm Người Dùng (UI/UX Standards)

### 2.1. Yêu Cầu Mockup UI (`Stitch MCP` — `stitch::generate-design`)
Khi nhận bất kỳ yêu cầu revamp hoặc sửa giao diện (UI/UX), trong `implementation_plan.md` ưu tiên sử dụng **Stitch MCP** (`stitch::generate-design`) để tạo màn hình/hình ảnh xem trước (UI Preview Mockup) và nhúng vào plan cho người dùng duyệt trước khi code (thay vì dùng `generate_image` / Nano Banana; nếu Stitch MCP gặp sự cố thì fallback sang bản xem trước HTML tương tác).

### 2.2. Bảng Dữ Liệu (Table) & Phân Trang (Pagination)
- **Ghim cố định cột Action bên phải (Sticky Action Column)**:
  - Khi bảng scroll ngang: Ghim cột Action ở ngoài cùng bên phải bằng `nzRight="0px"`, độ rộng `nzWidth="90px"`.
  - Ghim các cột kề sát (ví dụ: nhân viên xử lý) bằng `nzRight="90px"`.
  - Áp dụng zebra striping ngược trên các dòng dữ liệu.
- **Quy tắc Căn lề Cột (nzAlign)**:
  - Văn bản dài (Tên SP, địa chỉ, mô tả) $\rightarrow$ `nzAlign="left"`.
  - Số lượng, số tiền, đơn giá $\rightarrow$ `nzAlign="right"`.
  - Mã số ngắn, ngày tháng, trạng thái, badge $\rightarrow$ `nzAlign="center"`.
- **Rút gọn Trạng thái của Dòng (Icons + Tooltips)**:
  - Trạng thái `SUCCESS`: Icon Two-tone `check-circle` xanh lá (`#52c41a`), `text-lg` kèm tooltip.
  - Trạng thái `FAILED`: Icon Two-tone `close-circle` đỏ (`#ff4d4f`), `text-lg` kèm tooltip + nút retry.
  - Trạng thái `PROCESSING`: Icon sync xoay (`[nzSpin]="true"`) xanh dương kèm tooltip + thanh progress mini.
- **Phân trang Server-side & Đồng nhất Giao diện Pagination**:
  - BẮT BUỘC dùng `[nzShowPagination]="true"`, `[nzFrontPagination]="false"`, `nzShowSizeChanger`, `[nzShowTotal]="totalTemplate"`.
  - Liên kết trực tiếp `[(nzPageIndex)]` và `[(nzPageSize)]` với `pagingQuery.page` / `pagingQuery.limit` và gọi `(nzPageIndexChange)="loadData()"` / `(nzPageSizeChange)="loadData()"`.
  - **Đồng nhất kích thước Pagination**: Bảng danh sách chính giữ kích thước mặc định của `<nz-table>` (không gắn `nzSize="small"` hay `nzSize="middle"` lên bảng chính) để thanh pagination không bị thu nhỏ (`ant-pagination-mini`) hoặc lệch padding giữa các màn hình.
  - **Hiển thị tổng số bản ghi (`#totalTemplate`)**: Luôn bổ sung `<ng-template #totalTemplate let-total let-range="range">{{ range ? range[0] + '-' + range[1] + '/' : '' }}{{ total | number }} {{ 'results' | translate | lowercase }}</ng-template>` ngay dưới `</nz-table>`.
- **Phân trang Client-side (khi API trả toàn bộ danh sách 1 lần, ví dụ Đối soát TCB)**:
  - Vẫn BẮT BUỘC giữ nguyên chuẩn giao diện Pagination: **KHÔNG** gắn `nzSize="small"`, phải dùng `[nzShowPagination]="true"`, `[nzFrontPagination]="true"`, `[(nzPageIndex)]="pageIndex"`, `[(nzPageSize)]="pageSize"`, `nzShowSizeChanger`, `[nzPageSizeOptions]="[10, 20, 50, 100]"`, `[nzShowTotal]="totalTemplate"` kèm `<ng-template #totalTemplate ...>` ngay dưới `</nz-table>`.
  - Gắn `#tableRef` trên `<nz-table>` và lặp `*ngFor="let row of tableRef.data"` (cấm lặp trực tiếp mảng nguồn chưa cắt trang).
  - Reset `pageIndex = 1` khi thay đổi bộ lọc, từ khóa tìm kiếm hoặc tải lại dữ liệu.
- **Quy chuẩn Định dạng Thời gian & Ngày tháng (Date / Value Date)**:
  - Ngày giờ đầy đủ: `dd/MM/yyyy HH:mm:ss` (hoặc `DD/MM/YYYY HH:mm:ss` khi parse qua `moment`); chỉ ngày (như `value_date`): `dd/MM/yyyy` / `DD/MM/YYYY`; `nz-range-picker` dùng `nzFormat="dd/MM/yyyy"`.
  - Cấm hiển thị chuỗi thô `YYYY-MM-DD HH:mm:ss` / `YYYY-MM-DD` từ API ngân hàng/đối tác; luôn parse an toàn qua `moment(val).isValid()` và căn lề cột `nzAlign="center"`.
- **Căn hàng Lưới Bộ lọc (Filter Grid) khi có Checkbox**:
  - Khi một ô `nz-col` chứa `nz-checkbox` đứng chung hàng với `nz-select` hoặc `nz-range-picker` (có label phía trên), đặt nhãn đệm ẩn cùng chiều cao (`<div class="hidden md:block text-xs font-medium text-transparent mb-1 select-none" aria-hidden="true">.</div>`) và bọc checkbox trong `min-h-[32px] flex items-center` để căn thẳng hàng tuyệt đối, tránh dùng `pt-4` gây lệch.
- **Bảng Dense UI, Mã Ngắn & Thời Gian 2 Dòng (Audit / Log Tables)**:
  - Với bảng ít cột vừa màn hình: bỏ `[nzScroll]` ngang và bỏ `[nzWidth]` cứng để cột tự co giãn tự nhiên; gom cụm nút thao tác trên dòng thành dropdown `Thao tác`; ưu tiên hiển thị mã ngắn (`legalEntityCode`, `branchCode`) thay vì chuỗi tên dài.
  - Bảng nhật ký/lịch sử hiển thị thời gian 2 dòng (`dd/MM/yyyy` đậm phía trên, `HH:mm:ss` xám nhỏ phía dưới), cột `Thời gian` luôn căn trái (`nzAlign="left"`) và dịch 100% mã hành động enum sang nhãn Tiếng Việt.

### 2.3. Drawer Form Nhập Liệu
- **Kích thước Drawer**: Thống nhất `[nzWidth]="720"` cho các form tạo mới/chỉnh sửa.
- **Bố cục Grid**: Dùng hệ thống lưới Ant Design `<div nz-row [nzGutter]="[10, 10]">`:
  - Form item thông thường: `<div nz-col nzSpan="24" [nzSm]="12">`.
  - Form item dài (textarea, full-width): `<div nz-col nzSpan="24">`.
- **Quản lý Footer**:
  - Khai báo Footer tại `<nz-drawer [nzFooter]="drawerFooter">` ở Parent Component.
  - Sử dụng Template `<ng-template #drawerFooter>` chứa nút Lưu và Đóng cố định ở chân Drawer.
  - Dùng `@ViewChild` để gọi `onSubmit()` và theo dõi `isLoading`.

### 2.3a. Form Validation Inline & Dấu `*` Bắt Buộc Có Điều Kiện
- **Không chỉ bắn toast chung**: Mọi form/modal (kể cả template-driven `[(ngModel)]`) bắt buộc gắn `[nzValidateStatus]="formErrors['<field>'] ? 'error' : ''"` và `[nzErrorTip]="formErrors['<field>'] ? (formErrors['<field>'] | translate) : undefined"` trên `<nz-form-control>` để tô đỏ viền và hiển thị thông báo lỗi ngay dưới từng ô input (tự xóa lỗi ngay trong `(ngModelChange)` khi người dùng nhập/chọn lại).
- **Dấu `*` (`[nzRequired]`) cho trường bắt buộc có điều kiện**:
  - Với cặp trường *"bắt buộc nhập ít nhất 1 trong 2"* (VD: `Template ID` vs `Template ID (partner)`, Vietguys `Refresh token` vs `Mật khẩu`, `SĐT` vs `Mã đơn hàng`), bind `[nzRequired]` động theo trạng thái ô còn lại đang trống — khi cả 2 trống, cả 2 đều hiện `*` và báo lỗi inline rõ ràng.
  - Với trường bí mật khi chỉnh sửa bản ghi đã lưu (`hasSecretKey`, `hasToken`, `hasRefreshToken`, `hasPwd`), tắt `[nzRequired]` động để không gây hiểu nhầm bắt nhập lại.
- **Hợp đồng Xóa Trường Dropdown (`nzAllowClear`) & Đồng nhất Trạng thái Legacy**:
  - Xóa chọn `<nz-select nzAllowClear>` trả về `null`; nếu chuyển `null` thành `undefined` thì `JSON.stringify` sẽ cắt mất key khiến BE không bao giờ xóa giá trị đã lưu. Bắt buộc gửi tường minh `''` khi xóa giá trị tùy chọn trên payload Update (và chuẩn hóa `'' -> undefined` khi mở modal để hiển thị đúng placeholder).
  - Với các collection có bản ghi legacy thiếu trường `status`, dùng chung một helper (như `isConfigActive(item.status)`) cho cả thẻ trạng thái lẫn nút `Kích hoạt` / `Tắt` để tránh lệch UI.
- **Chống Trùng Lặp Cảnh Báo Lỗi API (`HttpService` vs `modalService.error`)**: `HttpService` (`src/app/modules/service/http.service.ts`) đã tự động hiển thị `nzNotification.error('Lỗi yêu cầu', errorMessage)` cho mọi HTTP error từ API. Trong component sau khi nhận `res?.statusCode`, chỉ gán `this.errors = res.validators || {}` và `return` — **CẤM** gọi thêm `this.modalService.error({ nzContent: res.message })` hoặc `this.messageService.error(...)` gây hiện đồng thời 2 cảnh báo; chỉ dùng modal/toast cục bộ cho kiểm tra validate phía client trước khi gọi API.
- **Đồng Bộ Phân Giải Tên Mẫu SMS/Zalo Theo `_id` (`delivery-log`)**: Khi nhật ký gửi tin (`delivery-log`) lưu Mongo ObjectId của mẫu SMS đích danh (chế độ đa mẫu theo chiến dịch), màn hình xem log phải tải danh sách qua endpoint options nhẹ `listSmsTemplateOptions({})` (không lệ thuộc quyền `SmsConfiguration:SHOW`), index `smsTemplateById[tpl._id]`, đăng ký cả `_id` và `type` vào dropdown bộ lọc, và hiển thị `matched.name` kèm subtext `matched.type` đồng nhất với kênh Zalo ZBS.

### 2.4. Đa Ngôn Ngữ (i18n) & Bảo Toàn Mã Master Data
- **Quy tắc i18n nghiêm ngặt**: Cấm hardcode text hiển thị. Dùng pipe `| translate` trong HTML và `TranslateService.instant('key')` trong file `.ts`. Bổ sung đồng thời vào cả `vi.json` và `en.json`.
- **Bảo toàn Mã Master Data khi Lookup (Fallback to Code)**: Khi map hoặc hiển thị tên chi nhánh (`branchCode`), kho hàng (`warehouseCode`), pháp nhân (`legalEntityCode`), nhà vận chuyển (`carrierCode`), nếu API IAM/danh mục không trả về nhãn tên, BẮT BUỘC fallback về mã gốc:
  ```typescript
  // Trong TypeScript:
  this.name = (item ? item.name : code) || '';
  // Trong HTML template:
  {{ (item.name | trans) || item.code || '' }}
  ```
  Tuyệt đối cấm gán `''` làm mất vết dữ liệu khiến hiểu nhầm là lỗi backend không lưu được dữ liệu (Tránh Anti-pattern #35).

### 2.5. Nhận Diện Môi Trường Tự Động Trên Favicon & Tiêu Đề Tab (`PreloaderService`)
- **Tự động phân biệt môi trường (`getEnvironmentBadge`)**:
  - **UAT** (`env === 'uat'` hoặc `hostname.includes('uat.')`): Vẽ nhãn pill `UAT` nền Tím (`#7c3aed`), chấm tín hiệu `#a855f7` và thêm tiền tố `[UAT] ` vào `document.title`.
  - **DEV / Local** (`!environment.production`, `env: 'dev' | 'beta' | 'local' | 'casper-dev'` hoặc domain `localhost`, `127.0.0.1`, `*.ionah.com`, `dev.*`, `beta.*`): Vẽ nhãn pill `DEV` nền Cam đậm (`#ea580c`), chấm tín hiệu `#f97316` ở nửa dưới Favicon (`28px/64px` kèm viền trắng tách nền) và thêm tiền tố `[DEV] ` vào `document.title`.
  - **Production** (`env === 'prod'`, `production: true`): Giữ nguyên 100% Favicon và tiêu đề gốc sạch sẽ.
- **Chống lỗi CORS S3 (`loadImageAndDrawBadge`)**:
  - Tự động thêm tham số `?fav_env=dev|uat` vào URL tuyệt đối (`http://` / `https://`) để tránh đụng độ cache không-CORS của thẻ `<img>`.
  - Tự động fallback về `/assets/icons/favicon.png` nội bộ cùng domain nếu ảnh trên S3 chặn `canvas.toDataURL()`.

### 2.6. Kiến Trúc Trình Dựng Cây Đa Chế Độ & Mega Menu Builder (`MenuComponent` / `MenuDetailComponent`)
- **Mô hình Đa Chế Độ (Multi-Mode Builder)**:
  - Kết hợp **3-Tier Miller Columns (Cấp 1 | Cấp 2 | Cấp 3)** có kéo-thả `@angular/cdk/drag-drop` (`cdkDropList` / `cdkDrag`) + **Collapsible Tree Table** (tìm kiếm tức thì, mở rộng/thu gọn tất cả) + **Synchronized Live Storefront Preview**.
- **Quy tắc Hiển thị & Cảnh báo Thông minh Mega Menu Storefront (`global_top` / `global_ws_top`)**:
  - Đồng bộ với `CateDropdown` trên Storefront: Nhóm Cấp 2 đầu tiên (`childMegaMenu[0]`) hiển thị dạng **Lưới Icon 7 cột (`64x64`, tối đa 12 mục Cấp 3)**; các Nhóm Cấp 2 tiếp theo (`childMegaMenu.slice(1)`) hiển thị dạng **Lưới Text 4 cột (tối đa 3 mục Cấp 3 mỗi nhóm)**.
  - Cảnh báo trực quan trên UI Admin khi mục Cấp 3 ở Nhóm #1 thiếu `icon` hoặc vượt quá 12 mục, ở Nhóm #2+ vượt quá 3 mục, hoặc thực thể liên kết (`ProductCat`, `Product`, `Post`, `PostCat`, `Keyword`) đang `INACTIVE` / bị xóa.
- **Tách biệt Tên Hiển Thị Tùy Chỉnh (`customName`) & Tên Gốc (`originName`)**:
  - Lưu trữ tách biệt `item.customName` (tên ghi đè) và `item.originName` (tên gốc từ thực thể liên kết). Khi cập nhật nhanh thứ tự (`order`) hoặc `highlight`, chỉ gửi `customName` lên trường `name` của API để không ghi đè cứng `originName` vào DB.
  - Làm sạch các trường `parentId`, `objId`, `icon`, `image` rỗng (`""` $\rightarrow$ `undefined`/`null`) trong `sanitizePayload` trước khi gọi API để ngăn lỗi `CastError: Cast to ObjectId failed for value ""` của Mongoose và `@IsUrl()` của `class-validator`.
- **Phân rã `*FacadeService` & Progressive 404 Fallback**:
  - Tách các truy vấn Master Data đa nguồn (`ProductCat`, `Product`, `Post`, `PostCat`, `Keyword`, `Branch`, `LegalEntity`) sang `*FacadeService` cấp component (`providers: [MenuBuilderFacadeService]`) dùng `Promise.allSettled` khi cần dùng chung hoặc giảm tải khởi tạo đa API (không bắt buộc tách nhỏ các component hiện hữu khác chỉ vì số dòng).
  - Trang bị cơ chế **Client-Side 404 Fallback** cho các API tăng tốc (`clone`, `bulkCreate`, `reorder`, `itemCount`) để giao diện hoạt động mượt mà ngay cả khi môi trường Beta chưa kịp redeploy backend.

### 2.7. Chống Vòng Lặp Change Detection Ng-Zorro (`nz-select` / `nz-table` OOM Crash), Cây Danh Mục & `UploadService`
- **Cấm bind getter trả mảng/object mới hoặc literal inline trong template (`*ngFor`, `[nzData]`, `[nzScroll]`, `[nzShowTime]`) (Tránh Anti-pattern #93)**:
  - Khi bind nhiều `<nz-select>` / `<nz-option *ngFor>` hoặc `<nz-table [nzData]>` bằng getter trả về mảng/object mới trên mỗi chu kỳ Change Detection (như `get zaloTemplateOptions()`, `get filteredBranches()`, `get selectedCategories()`) thiếu `trackBy`, Angular hủy và dựng lại toàn bộ `<nz-option>` $\rightarrow$ kích hoạt `@ContentChildren.changes` của `NzSelectComponent` $\rightarrow$ tái kích hoạt Change Detection vô hạn gây CPU 100% và OOM crash tab.
  - Bắt buộc cache kết quả vào plain class field + lookup map (`zaloTemplateOptions = []`, `smsTemplateContentMap = {}`) và chỉ tính lại bằng `rebuild*()` trong `ngOnChanges` / event handler; tách config object (`readonly timePickerOptions`, `readonly triggerTableScroll`) thay cho object literal inline; gắn `trackBy` cho `*ngFor`; bảo đảm `paging.data` luôn là array trong TypeScript thay vì `[nzData]="paging.data || []"`.
- **Liên kết Cây Danh Mục $O(N)$ & Guard Chống Vòng Lặp Đệ Quy**:
  - Khi nối `cat.parent` ở client, tạo `Map<string, ProductCatModel>` ($O(N)$) kèm chặn tự trỏ (`cat.parentId !== cat._id`) thay vì `.find()` lồng nhau $O(N^2)$; mọi hàm đệ quy dựng đường dẫn (`getCategoryPath`) bắt buộc truyền `visited = new Set<string>()` để ngắt ngay nếu dữ liệu có cycle.
- **Chuẩn Upload Tệp/Ảnh Dùng `UploadService.upload(file)`**:
  - Luôn gọi `this.uploadService.upload(file)` (gửi FormData field `'files'`) và trích xuất URL theo thứ tự `data[0]?.fullPath || first?.url || first?.path`; cấm tự đóng gói `FormData` với field `'file'` sai contract backend.

### 2.8. Màn Hình Trình Chiếu TV (`lucky-wheel-stage`) & Animation-Gated Reveal
- **Đồng bộ công bố kết quả theo hoạt ảnh**: Tuyệt đối không cập nhật badge kết quả tại chân vòng quay, popup chúc mừng hay bảng kết quả trực tiếp ngay khi API trả về trong lúc hoạt ảnh quay đang chạy (`spinning`); chỉ chốt dữ liệu hiển thị vào thời điểm hoạt ảnh kết thúc (`onSpinComplete`).
- **Co giãn khung trình chiếu TV & Popup**: Dùng kích thước logic cố định (`1856×1091`) co giãn đồng tỉ lệ qua CSS `transform: scale(...)` kèm `renderScale` cho màn hình 4K, và giới hạn tỉ lệ popup theo chiều cao viewport (`~76% vh`) để không bị cắt nút trên TV/laptop.

### 2.9. `<nz-select>` Nhãn Dài, Ảnh Sản Phẩm Đa Pháp Nhân & Polling Job Nền Tập Trung
- **Chống `<nz-select>` đẩy tràn nút thao tác**: KHÔNG bọc `<nz-select>` nhãn dài bên trong `<nz-input-group nzSearch [nzAddOnAfter]>` (vốn dùng `display: table; table-layout: auto` dễ kéo phình vượt `max-width` và đè lên các nút kế bên). Dùng trực tiếp Flex container (`flex items-center`) với `<nz-select class="w-0 min-w-0 flex-1" [nzDropdownMatchSelectWidth]="false" [nzDropdownStyle]="readonlyDropdownStyle">` và nút gắn kèm `class="shrink-0 -ml-px rounded-l-none"` (tránh khai báo object literal `{ ... }` trực tiếp trong template gây re-render CDK overlay).
- **Auto-fill ảnh sản phẩm catalog đa pháp nhân**: Khi tìm sản phẩm theo SKU trên form, luôn truyền `fields` gồm `thumbnail,images,entityOverrides`; ưu tiên lấy ảnh theo thứ tự `entityOverrides` khớp `legalEntityCode` $\rightarrow$ `product.thumbnail` / `images[0]` $\rightarrow$ override đầu tiên có ảnh, chuẩn hóa URL qua `environment.uploadUrl`.
- **Chọn đủ 3 cấp `product-cat-bus` & Polling tập trung**: Tải cây ngành hàng kinh doanh bằng `productCatBusService.filter({})` (không truyền `type` cố định để chọn được cả `catBus`/`subCatBus`/`segmentSubCatBus`). Với tác vụ chạy nền (như Quét cấp bù), đặt **1 vòng polling duy nhất** ở component cha (`DetailComponent`), hiển thị banner cảnh báo toàn trang và truyền trạng thái khóa xuống các tab con (tránh trùng polling và khóa đồng bộ thao tác sửa/quay thưởng).

---

## 3. Quy Trình Thao Tác Vận Hành An Toàn (Admin Operational Workflows)

### 3.1. Phân Quyền RBAC Phản Ứng (Reactive RBAC)
- Khai báo `@Feature('<name>')` ở backend Controller và kiểm tra `@Restrict([Perm.*])`.
- Trên UI Admin: Ẩn/hiện các nút bấm hành động nhạy cảm dựa trên quyền thực tế của user bằng directive hoặc permission service.
- Không có hành động đặc quyền nào được phép hiển thị trên UI mà không có sự kiểm tra tương ứng ở backend.

### 3.2. Luồng Thao Tác Hàng Loạt (Bulk Actions) & Hộp Thoại Xác Nhận
- Mọi thao tác làm thay đổi dữ liệu trên nhiều bản ghi (duyệt hàng loạt, xuất file lớn, hủy đơn hàng loạt, gán kho hàng loạt) BẮT BUỘC phải có **Hộp thoại Xác nhận (Confirmation Modal)** hiển thị số lượng bản ghi chịu tác động và cảnh báo rủi ro.
- Thao tác bất đồng bộ: Hiển thị trạng thái accepted $\rightarrow$ processing (polling `history/:id`) $\rightarrow$ completed/failed kèm progress bar.
- Dừng polling khi đạt trạng thái `SUCCESS` hoặc `FAILED`; luôn có timeout và max-retry guard.
- Tải file: Sử dụng `downloadUrl` (S3 presigned URL ngắn hạn) do backend trả về, không tự dựng URL tĩnh ở client.

### 3.3. Xử Lý Thất Bại Một Phần (Partial Failure) & Ghi Vết Kiểm Toán (Audit Trail)
- Khi thực thi batch action, hiển thị chi tiết số bản ghi thành công và số bản ghi thất bại kèm lý do cụ thể (không nuốt lỗi âm thầm).
- Mọi thao tác admin quan trọng phải ghi nhận audit trail (actor, timestamp, hành động, ID bản ghi).

### 3.4. Quy Chuẩn Import/Export Excel Hàng Loạt & Kiểm Thử Pure Helper
- **Chia lô bắt buộc khi tra cứu qua `BaseService.filter()`**: `BaseService._filter` gửi HTTP `GET` qua query string (`?codeErpList=...` / `?ids=...`). Khi đối chiếu danh sách mã từ file Excel, BẮT BUỘC `_.uniq(...)` và chia lô `chunk(..., 100)` (kết hợp `_.uniqBy(fetched, '_id')`) để tránh lỗi Nginx `414 Request-URI Too Large` khiến hàm trả về mảng rỗng `[]` và báo sai `productNotFound` hàng loạt.
- **Partial Import 2 Pha & Chỉ số `warningLines` khi xuất file lỗi**:
  - Bóc tách bước đọc/thẩm định dòng Excel sang pure helper (`*.helper.ts`), **không mutate** danh sách hiện tại trên form trước khi người dùng bấm **Xác nhận**; mở nút **Xác nhận** khi `totalImportSuccess > 0`, chỉ nạp dòng hợp lệ và tự động tải file lỗi nếu `totalImportFailed > 0`.
  - Cột mã định danh trong file lỗi luôn fallback `SKU: row.erpSku || row.code || ''` (bảo toàn mã gốc theo Anti-pattern #35).
  - `HelperService.exportExcelFile` tô màu dòng `r = line - 1` (`line = 2` ứng với `data[0]`); do đó `warningLines` truyền vào sheet xuất lỗi phải tính từ chỉ số mảng kết quả `newProducts` (`idx + 2`), không dùng chỉ số dòng thô của file gốc nếu đã lọc bỏ dòng trống.
- **Chạy Probe Test cho Pure Helper ngoài `ecom-admin/src` (Tránh Anti-pattern #58)**:
  - `ecom-admin` không cài `@types/jest` / `@types/jasmine` và `.gitignore` không bỏ qua `*.spec.ts`. Đặt script kiểm thử độc lập tại `<artifactDir>/scratch/<name>.ts` và chạy bằng:
    ```bash
    NODE_PATH={{WORKSPACE_ROOT}}/ecom-admin:{{WORKSPACE_ROOT}}/ecom-admin/node_modules \
      ./node_modules/.bin/ts-node -P tsconfig.json -O '{"module":"commonjs","importHelpers":false}' <scratch-file>.ts
    ```

### 3.5. Quy Chuẩn Ô Tìm Kiếm Đa Mã Chứng Từ (`CommaSeparatedDirective` — `[commaSeparated]`)
- Khi một ô input bộ lọc cần hỗ trợ dán danh sách mã từ cột Excel hoặc văn bản nhiều dòng (`code`, `refCode`, `erpCode`, `parentCode`, mã phiếu kho, mã vận đơn):
  - Gắn directive `commaSeparated` (đã export sẵn trong `HelperModule`, pure logic tách riêng tại `comma-separated.helper.ts`).
  - Directive tự động bắt đủ 3 sự kiện: `paste` (ghép tại đúng vùng chọn `selectionStart..selectionEnd`), `blur`, và `keydown.enter` (bắt buộc bỏ qua khi `event.isComposing === true` để không ngắt bộ gõ Tiếng Việt Telex/VNI).
  - Tự động tách theo `/[\r\n,\s\t;]+/`, `trim()`, khử trùng lặp bằng `Set` giữ nguyên thứ tự xuất hiện, giới hạn tối đa `200` mã và nâng `Validators.maxLength(4000)` trên `FormControl` tương ứng để tránh lỗi `414 URI Too Long`.

---

## 4. Chẩn Đoán Lỗi Trắng Trang / Bấm Menu Không Phản Hồi Trên `ecom-admin` (`GlobalErrorHandler` Silent Trap)

- **Bẫy nuốt lỗi trên Console**: `GlobalErrorHandler.handleError` (`src/app/modules/service/global-error-handler.service.ts`) chỉ kiểm tra regex `Failed to fetch dynamically imported module` và **không `console.error` các lỗi khác**. Do đó mọi lỗi `NavigationError`, `NG5002` (JIT template parse), `NG0302` (missing pipe), `NullInjectorError` đều bị nuốt âm thầm (bấm menu không chuyển trang và DevTools Console trống).
- **Quy trình bắt lỗi & kiểm thử trình duyệt 100% qua `chrome-devtools-mcp` và `modern-web-guidance`**:
  1. Tận dụng cấu hình MCP `--autoConnect` (bật `chrome://inspect/#remote-debugging` trên Chrome đang đăng nhập `ecom-admin`) để giữ nguyên JWT/RBAC session mà không cần đăng nhập lại; dùng `--categoryNetworkMocks` (`mock_network`) khi cần giả lập lỗi 4xx/5xx/timeout hoặc payload biên, và `--workspace={{WORKSPACE_ROOT}}` để lưu screenshot/trace trực tiếp vào workspace.
  2. Khi bắt lỗi trắng trang bị `GlobalErrorHandler` nuốt: đi từ `window.ng.getDirectives(document.querySelector('router-outlet'))[0]` ngược lên root `R3Injector` (`r3.records instanceof Map`), hook `GlobalErrorHandler.handleError` và `Router.events` (`NavigationError`) vào `window.__ANGULAR_ERRORS__` trước khi gọi `router.navigateByUrl(...)` để thu được stack trace gốc ngay lập tức.
  3. Trước khi viết UI/CSS/form/a11y mới, tra cứu chuẩn web hiện đại qua `npx -y modern-web-guidance@latest search "<query>"` → `retrieve "<id>"`.
- **Bảo toàn Key Dịch & Xử Lý UTF-8 BOM Khi Giải Quyết Merge Conflict (`vi.json` / `en.json`)**:
  - Khi đọc hoặc xử lý xung đột `src/assets/i18n/vi.json` và `en.json` bằng script (Python/Node), luôn xử lý UTF-8 BOM (`encoding="utf-8-sig"` hoặc strip `\ufeff`), chèn khóa mới đúng thứ tự A–Z và kiểm tra bảo toàn 100% khóa cũ.
  - Sau khi giải quyết xung đột, bắt buộc chạy kiểm tra parse JSON hợp lệ và kiểm tra `git diff <merge-parent-1>..HEAD -- src/assets/i18n/` để đảm bảo không làm rơi cụm key của nhánh đã merge trước đó.
