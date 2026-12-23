# Library — admin-portal

Each entry is an earlier task in THIS domain whose harness was chosen, stored with its FULL component tree and why it was picked. Browse this index, then open the entries that look relevant to the matter in front of you.

## `harnesses/master-data-fallback-1/`
- harness: `harnesses/master-data-fallback-1/harness/` — 1 skills, 1 scripts; 304 always-on chars
- why:     `harnesses/master-data-fallback-1/EXPERIENCE.md`
- cue:     Khi hiển thị tên kho, chi nhánh hoặc danh mục Master Data qua pipe dịch i18n trên ecom-admin

## `harnesses/mega-menu-builder-1/`
- harness: `harnesses/mega-menu-builder-1/harness/` — 1 skills, 1 scripts; 304 always-on chars
- why:     `harnesses/mega-menu-builder-1/EXPERIENCE.md`
- cue:     Khi phát triển hoặc tối ưu hóa trình cấu hình cây đa cấp (Menu, Mega Menu, Danh mục) trên `ecom-admin` và `ecom-iam`

## `harnesses/jit-aot-module-scope-1/`
- harness: `harnesses/jit-aot-module-scope-1/harness/` — 1 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/jit-aot-module-scope-1/EXPERIENCE.md`
- cue:     Khi sửa template `.html` / `.module.ts` hoặc điều tra lỗi bấm menu không chuyển trang / mất bản dịch trên `ecom-admin` (`dev` / `beta`)

## `harnesses/variant-group-auto-1/`
- harness: `harnesses/variant-group-auto-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/variant-group-auto-1/EXPERIENCE.md`
- cue:     Khi kết hợp bộ lọc tùy chỉnh (`mode`, `catId`, mảng tham chiếu) với tìm kiếm từ khóa `textSearchFields` trong `BaseRepository.remakeQuery` hoặc thiết kế DTO đa chế độ (`manual` | `auto`) giữa `core` và `ecom-*`

## `harnesses/multi-code-search-1/`
- harness: `harnesses/multi-code-search-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/multi-code-search-1/EXPERIENCE.md`
- cue:     Khi triển khai tìm kiếm nhiều mã chứng từ/tham chiếu (copy-paste từ Excel xuống dòng/khoảng trắng) trên `ecom-admin` kết hợp phân trang, thống kê tab và xuất báo cáo S3 trên `core` / `ecom-*`

## `harnesses/message-config-validation-and-zbs-ops-1/`
- harness: `harnesses/message-config-validation-and-zbs-ops-1/harness/` — 1 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/message-config-validation-and-zbs-ops-1/EXPERIENCE.md`
- cue:     Khi tích hợp MobileBranding OTT/Report API (`ecom-zns`, `ecom-notification`) hoặc xây dựng/sửa form cấu hình đa điều kiện, bộ lọc & i18n trên `ecom-admin` (`message-configuration`, `delivery-log`)

## `harnesses/multi-provider-template-merge-and-strict-tsc-1/`
- harness: `harnesses/multi-provider-template-merge-and-strict-tsc-1/harness/` — 3 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/multi-provider-template-merge-and-strict-tsc-1/EXPERIENCE.md`
- cue:     Khi mở rộng cấu hình mẫu/kênh đa nhà cung cấp & đa pháp nhân trên collection sẵn có (`zaloTemplate`/`smsTemplate`), xử lý xóa trường `nzAllowClear` / `BaseRepository.remakeQuery`, hoặc kiểm chứng refactor NestJS tránh lỗi CI `TS6133`

## `harnesses/ng-zorro-cd-crash-and-worktree-merge-1/`
- harness: `harnesses/ng-zorro-cd-crash-and-worktree-merge-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/ng-zorro-cd-crash-and-worktree-merge-1/EXPERIENCE.md`
- cue:     Khi xây dựng form chi tiết có nhiều `<nz-select>`/`<nz-table>` hoặc bảng dense UI + upload ảnh trên `ecom-admin`, hoặc commit/merge từ Git Worktree Next.js 13 có Husky sang `dev` mà repo chính đang mở `uat`

## `harnesses/excel-import-packaging-and-base-field-1/`
- harness: `harnesses/excel-import-packaging-and-base-field-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/excel-import-packaging-and-base-field-1/EXPERIENCE.md`
- cue:     Khi xây dựng chức năng Import Excel 2 bước (validate/preview/partial update) trên `ecom-admin` & `ecom-catalog`, bổ sung trường vật lý gốc không override theo pháp nhân trên `ProductModel`, hoặc verify `ecom-admin` trước khi đẩy Jenkins CI

## `harnesses/lucky-wheel-sms-and-reminder-lifecycle-1/`
- harness: `harnesses/lucky-wheel-sms-and-reminder-lifecycle-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/lucky-wheel-sms-and-reminder-lifecycle-1/EXPERIENCE.md`
- cue:     Khi tích hợp gửi SMS VietGuys (`type=0`/`'auto'`), xây dựng màn hình `delivery-log` / form gọi `HttpService` / màn hình TV stage trên `ecom-admin`, đồng bộ sự kiện trạng thái đơn hàng `ecom-ecommerce` -> `ecom-marketing` (kích hoạt/thu hồi mã), hoặc thiết kế cronjob nhắc lịch định kỳ có thể thay đổi giờ quay/thời gian nhắc

## `harnesses/lucky-wheel-catbus-async-backfill-guards-1/`
- harness: `harnesses/lucky-wheel-catbus-async-backfill-guards-1/harness/` — 2 skills, 1 guardrails; 0 always-on chars added
- why:     `harnesses/lucky-wheel-catbus-async-backfill-guards-1/EXPERIENCE.md`
- cue:     Khi cấu hình phạm vi ngành hàng kinh doanh (`product-cat-bus`), xử lý tác vụ quét cấp bù dữ liệu lớn chống 504 Gateway Timeout, khóa chỉnh sửa/quay thưởng theo vòng đời dữ liệu trên `ecom-marketing` + `ecom-admin`, hoặc xử lý `<nz-select>` nhãn dài / auto-fill ảnh catalog đa pháp nhân

## `harnesses/lucky-wheel-guard-1/`
- harness: `harnesses/lucky-wheel-guard-1/harness/` — 1 skills, 1 scripts; 365 always-on chars
- why:     `harnesses/lucky-wheel-guard-1/EXPERIENCE.md`
- cue:     Khi bảo vệ vòng đời chương trình Vòng quay may mắn trên `ecom-marketing` + `ecom-admin` (`IO-5905` backfill lock & `IO-5818` draw lock)
