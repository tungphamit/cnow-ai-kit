# multi-provider-template-merge-and-strict-tsc-1

- adopted: `agg1` (run `cnow-learn/multi-provider-template-merge-and-strict-tsc-1`)
- components: 3 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across multi-provider Zalo & SMS template management (`core`, `ecom-zns`, `ecom-notification`, `ecom-iam`, `ecom-admin`) from Jira `IO-5510`: replaced shadow binding collections with direct extension of canonical `zaloTemplate`/`smsTemplate` (0 new collections, 0 new endpoints, 0 FPT/Zalo legacy impact), closed 3 subtle clear-field/query/legacy-status bugs (`nzAllowClear` `null` vs `JSON.stringify` `undefined`, `BaseRepository.remakeQuery` dropping `''`/`null`, `activeOrLegacyFilter` vs `Status.ACTIVE`), and closed the `ts-jest` vs Jenkins `nest build` `TS6133` (`noUnusedLocals`) verification gap.

## What each edit did
component: .agents/skills/verify/SKILL.md, .agents/skills/nestjs-microservice-delivery/SKILL.md, .agents/skills/angular-admin-portal/SKILL.md, .agents/artifacts/cnow-antifacts.md
candidates: inv1, dom1
change: added mandatory `tsc --noEmit --noUnusedLocals --noUnusedParameters` check after NestJS refactors, documented canonical-collection extension + `LegalEntityHelper.unscopedFilter()`/`activeOrLegacyFilter()` + `nzAllowClear` explicit `''` clear contract, updated Anti-pattern `#90` item 2 for multi-provider editable SMS templates, and added Anti-pattern `#92`
observed: eliminated shadow collection complexity while preserving 100% FPT/Zalo legacy compatibility, prevented HTTP 500 `null.trim()` and stuck cleared dropdowns, and caught `TS6133` unused imports deterministically before CI push
verdict: helped

## Transferable lesson
- **cue**: Khi mở rộng cấu hình mẫu/kênh đa nhà cung cấp & đa pháp nhân trên collection sẵn có (`zaloTemplate`/`smsTemplate`), xử lý xóa trường `nzAllowClear` / `BaseRepository.remakeQuery`, hoặc kiểm chứng refactor NestJS tránh lỗi CI `TS6133`
- **lesson**: (1) Ưu tiên mở rộng trực tiếp collection mẫu/cấu hình sẵn có bằng trường phạm vi tùy chọn + `LegalEntityHelper.activeOrLegacyFilter()` + kích hoạt nguyên tử `replaceConflicting` thay vì đẻ thêm collection binding/routing song song; (2) Dùng `LegalEntityHelper.unscopedFilter(...)` (`{ $in: [null, '', []] }`) thay cho `{ field: ''/null }` qua `BaseRepository.remakeQuery`, và đồng nhất `activeOrLegacyFilter()` (BE) với `isConfigActive()` (FE) cho bản ghi legacy không có `status`; (3) Với dropdown `<nz-select nzAllowClear>`, FE gửi tường minh `''` khi xóa (hydrate `'' -> undefined` lúc mở modal) và BE chuẩn hóa `(val ?? '').trim()` kèm `isObjectIdOrHexString` thay vì gọi `.trim()` trực tiếp lên `null` hay để `JSON.stringify` cắt mất `undefined`; (4) Sau mọi đợt refactor cuối luồng trên NestJS (kể cả khi Jest PASS 100%), bắt buộc chạy `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` xác nhận 0 lỗi trên các file `git diff` để chặn `TS6133` trên Jenkins CI.
- **evidence**: Triển khai trên `IO-5510` across 5 repos (`core` `0ad459aea`, `ecom-zns` `876c00d`, `ecom-notification` `0c9e926`, `ecom-iam` `e4fb89a`, `ecom-admin` `7270e8842`) và đồng bộ sạch `dev`/`uat`: `ecom-notification` Jest `8/8 suites, 99/99 tests PASS`, `tsc --noEmit --noUnusedLocals --noUnusedParameters` `0 errors` across all 4 backend repos, `ecom-admin` ESLint + `build:uat` PASS.
- **confidence**: high
