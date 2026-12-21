# multi-code-search-1

- adopted: `agg1` (run `cnow-oc-agg1/multi-code-search-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across OMS (`core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`) for Jira `IO-5494`: eliminated `new RegExp(query.code, 'gi')` pre-remake mutation in `OrderRepository.paginate`, prevented top-level `query.$or` overwrite against `phone` / `fullTextSearch`, guarded `hasParent` against whitespace-only `parentCode`, and standardized `CommaSeparatedDirective` (`paste`, `blur`, `keydown.enter`, dedup, max 200 items).

## What each edit did
component: docs/architecture/domains/order-management/CONTEXT.md, docs/architecture/adr/ADR-0023-multi-order-and-refcode-search-architecture.md
candidates: inv1, dom1
change: centralized `applyOrderMultiCodeFilters` & `filterOrderCodesByCodeQuery` in `@internal/core` using field-level `{ $regex: RegExp }` (1 item) / `{ $in: RegExp[] }` (>= 2 items) with `^${escaped}` for `code`/`erpCode`/`parentCode` and `^${escaped}([-_].*)?$` for `refCode`
observed: preserved `query.$or` (`shippingAddress.phone` / `alternatePhone`), preserved `{ parentCode: { $exists: true } }` on `hasParent` tabs when `parentCode` has only delimiters, and kept 1:1 parity across `OrderInfoService` (`paginate`, `getStatistic`, `getFinanceStatistic`) and `SaleOrderReportFilterService.build`
verdict: helped

## Transferable lesson
- **cue**: Khi triển khai tìm kiếm nhiều mã chứng từ/tham chiếu (copy-paste từ Excel xuống dòng/khoảng trắng) trên `ecom-admin` kết hợp phân trang, thống kê tab và xuất báo cáo S3 trên `core` / `ecom-*`
- **lesson**: (1) Cấm gán danh sách RegExp vào top-level `query.$or` (sẽ ghi đè bộ lọc SĐT `query.phone` hoặc xung đột `$text`); bắt buộc gán trực tiếp `{ $regex: RegExp }` (1 mã) hoặc `{ $in: RegExp[] }` ($\ge 2$ mã) lên từng trường với biểu thức neo đầu chuỗi `^` (`^${escaped}([-_].*)?$` cho `refCode` có hậu tố `-`/`_`); (2) Không đặt biến đổi RegExp tiền tố bên trong `BaseRepository.remakeQuery()` vì sẽ làm sai lệch `find({ code })` / `findOneAndUpdate({ code })` — chỉ gọi tại `paginate`, `getStatistic`, `getFinanceStatistic` và `ReportFilterService`; (3) Trên Angular `ecom-admin`, `CommaSeparatedDirective` phải bắt đủ 3 sự kiện `paste` (chèn theo `selectionStart..selectionEnd`), `blur`, `keydown.enter` (bỏ qua khi `event.isComposing`), khử trùng lặp bằng `Set` và khóa trần 200 mã (`maxLength(4000)`) chống `414 URI Too Long`.
- **evidence**: Triển khai trên `IO-5494` (`core`, `ecom-ecommerce`, `ecom-statistic`, `ecom-admin`) đạt `17/17` Jest tests PASS (`3/3` suites), `7/7` helper assertions PASS, và `4/4` repos build (`tsc`, `nest build`, `ng build --configuration=uat` AOT) `exit 0`.
- **confidence**: high
