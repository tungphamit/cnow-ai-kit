# excel-import-packaging-and-base-field-1

- adopted: `agg1` (run `cnow-oc-agg1/excel-import-packaging-and-base-field-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across Catalog (`core`, `ecom-catalog`, `ecom-admin`) for Jira `IO-5877`: standardized 2-sheet Excel import templates with explicit `erpSku` & decimal rules, prevented raw error value loss in preview/error exports, eliminated MongoDB `subdoc: null` dot-notation crash during partial updates, locked base-only physical fields across `core`/`ecom-catalog`/`ecom-admin`, and closed the `ecom-admin` ESLint CI verification gap.

## What each edit did
component: .agents/skills/verify/SKILL.md, .agents/rules/code-review.md, core/product.model.ts, ecom-catalog/import-product.service.ts, ecom-admin/import-product-packaging.model.ts
candidates: inv1, dom1
change: added mandatory `npx eslint <changed-ts-files>` gate for `ecom-admin` in `verify` & `code-review`, standardized 2-sheet Excel template (`Du_lieu_import` with `textColumns` + `Huong_dan_nhap_lieu`), strict single-comma decimal parser (`50,3` -> `50.3`), raw-cell preview/error export, in-memory merge before `$set` on `packagingDimension`, and 3-layer `BLOCKED_FIELDS` guard
observed: caught 5 Jenkins CI ESLint errors (`no-base-to-string`, `restrict-template-expressions`, `max-len`) that `ng build` silently passed, preserved original invalid user input in preview and error Excel, and avoided MongoDB dot-notation error on legacy `packagingDimension: null` docs
verdict: helped

## Transferable lesson
- **cue**: Khi xây dựng chức năng Import Excel 2 bước (validate/preview/partial update) trên `ecom-admin` & `ecom-catalog`, bổ sung trường vật lý gốc không override theo pháp nhân trên `ProductModel`, hoặc verify `ecom-admin` trước khi đẩy Jenkins CI
- **lesson**: (1) `pnpm run build` (`ng build`) trên `ecom-admin` KHÔNG chạy ESLint — bắt buộc chạy `npx eslint <các-file-ts-trong-git-diff>` (0 errors, không dùng `pnpm run lint` có `--fix` toàn repo) sau mọi chỉnh sửa cuối để chặn `@typescript-eslint/no-base-to-string`, `restrict-template-expressions` và `max-len: 200`; (2) File mẫu Excel tải về qua `HelperService.exportExcelFile` nên tách 2 sheet: Sheet 1 (`Du_lieu_import`) kèm `textColumns` cho cột `erpSku` chống mất số `0` đầu mã, và Sheet 2 (`Huong_dan_nhap_lieu`) ghi rõ quy tắc dùng `erpSku`, đơn vị, định dạng số & partial update; (3) Parse ô số thập phân hỗ trợ dấu phẩy VN (`50,3` -> `50.3`) nhưng chỉ đổi 1 dấu `,` khi không có `.` và khớp `/^[+-]?\d+(\.\d+)?$/`; bảng Preview và file lỗi bắt buộc lấy từ `rawRows` thay vì `parsedRows` để giữ nguyên giá trị nhập sai; (4) Khi partial update sub-document trên MongoDB (`packagingDimension`), đọc `.lean().select(...)` rồi merge trong bộ nhớ trước khi `$set` nguyên object để tránh lỗi dot-notation trên document cũ có giá trị `null`; (5) Trường vật lý gốc không override theo pháp nhân phải đồng bộ 3 điểm: `PRODUCT_OVERRIDE_BLOCKED_FIELDS` (`core`), ngoài `PRODUCT_GENERAL_INFO_OVERRIDE_FIELDS` (`ecom-catalog`), và `BLOCKED_FIELDS` + disable khi `!!selectedLegalEntity` (`ecom-admin`); (6) Tuân thủ triệt để Clean Code Comment (`cnow-engineering-rules.md` §10): mặc định không comment khi tên biến/hàm/DTO đã tự rõ, cấm lặp chú thích giữa nhiều file/repo; khi viết Jest spec cho service có inject `ProductService` trong `ecom-catalog`, mock `./product.service` trước khi import và dùng `git add -f` do `.gitignore` chặn `*.spec.ts`.
- **evidence**: Triển khai và kiểm chứng trên `IO-5877` (`core`, `ecom-catalog`, `ecom-admin`): Jest `4/4` PASS, `nest build` + strict `tsc --noUnusedLocals --noUnusedParameters` `0` lỗi, `npx eslint` `0` errors + `ng build --configuration=dev` `exit 0` (`11.955s`), `check-harness2-surface.py` & `check-governance.sh` `OK`.
- **confidence**: high
