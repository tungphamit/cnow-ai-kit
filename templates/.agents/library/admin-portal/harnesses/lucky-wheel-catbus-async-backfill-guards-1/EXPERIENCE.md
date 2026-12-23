# lucky-wheel-catbus-async-backfill-guards-1

- adopted: `agg1` (run `cnow-oc-agg1/lucky-wheel-catbus-async-backfill-guards-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across Lucky Wheel (`ecom-marketing`, `ecom-admin`) for Jira `IO-5905`: switched category scope end-to-end from `product-cat` to 3-level `product-cat-bus` (`mappingCode`), eliminated 504 Gateway Timeout on large-dataset backfill via async Redis-tracked background execution + batch `$in` N+1 elimination + `(createdAt, _id)` keyset cursor + lock heartbeat, added 2-layer backend/UI guards blocking mutations/draws while backfilling and locking product scope changes once tickets exist, fixed `<nz-select>` overflow inside `nz-input-group` and multi-entity catalog image auto-fill, and documented ES2019 `Promise.allSettled` & `ts-jest` `isolatedModules` workarounds.

## What each edit did
component: .agents/skills/nestjs-microservice-delivery/SKILL.md, .agents/skills/angular-admin-portal/SKILL.md, .agents/artifacts/cnow-antifacts.md
candidates: dom1, dom2, inv1
change: added Mục 9 to nestjs-microservice-delivery (`product-cat-bus` 3-level `mappingCode`, async backfill anti-504, 2-layer backfill/ticket guards, TS < ES2020 settled wrapper & `ts-jest` mock), added Mục 2.9 to angular-admin-portal (Flex `<nz-select>` anti-overflow, multi-entity `entityOverrides` image resolution, centralized parent polling), and added Anti-pattern #96
observed: eliminated 504 timeout on large UAT program backfill (`6b28e7d5de6f5b857db26376`), fixed QC bugs (`IO-5905` comments `38850`, `38851`, `38853`), with 6/6 Jest suites (105/105 tests), `nest build`, strict `tsc --noUnusedLocals --noUnusedParameters`, `ecom-admin` `npx eslint` (0 errors) and `pnpm run build` all passing
verdict: helped

## Transferable lesson
- **cue**: Khi cấu hình phạm vi ngành hàng kinh doanh (`product-cat-bus`), xử lý tác vụ quét cấp bù dữ liệu lớn chống 504 Gateway Timeout, khóa chỉnh sửa/quay thưởng theo vòng đời dữ liệu trên `ecom-marketing` + `ecom-admin`, hoặc xử lý `<nz-select>` nhãn dài / auto-fill ảnh catalog đa pháp nhân
- **lesson**: (1) `ProductModel` và `OrderProductModel` lưu `mappingCode` ở 3 cấp `catBus`/`subCatBus`/`segmentSubCatBus` (không lưu `productCatBus._id`): FE gọi `productCatBusService.filter({})` lấy đủ 3 cấp, BE mở rộng con cháu qua `$or: [{ _id: { $in } }, { parentIds: { $in } }]` để lưu tập `mappingCode` vào trường apply và đối chiếu case-insensitive (giữ fallback `catId`); (2) Tách `POST .../backfill` chạy nền trả `{ status: 'running' }` + `GET .../backfill/status` (tự phát hiện mất lock khi pod restart), diệt N+1 bằng 1 query `$in`/batch 500 + keyset `(createdAt, _id)` + chunk 15 settled + gia hạn TTL Redis lock mỗi batch; (3) Khóa 2 lớp BE+UI khi đang quét (`ConflictException`, banner toàn trang + 1 vòng polling tập trung ở component cha + Stage tự poll mở khóa) và khóa đổi sản phẩm áp dụng khi đã có mã (`ticketSeq > 0 || isPrefixLocked || tồn tại ticket`, vẫn cho sửa thông tin chung/giao diện); (4) Dùng Flex `w-0 min-w-0 flex-1` + `shrink-0` thay `<nz-input-group nzAddOnAfter>` cho `<nz-select>` nhãn dài, select `thumbnail,images,entityOverrides` khi auto-fill ảnh đa pháp nhân, và dùng `Promise.all` bọc `.then(fulfilled, rejected)` thay `Promise.allSettled` trên microservice `tsconfig` < ES2020 (kèm `jest.mock` `ProductCatBusRepository` khi chạy `ts-jest` `isolatedModules: true`).
- **evidence**: Kiểm chứng trên `IO-5905` (`ecom-marketing`, `ecom-admin`): `ecom-marketing` Jest `6/6` suites (`105/105` tests) PASS + `nest build` + strict `tsc --noUnusedLocals --noUnusedParameters` `0` lỗi; `ecom-admin` (Node v24) `npx eslint` `0` errors trên 7 file `.ts` + `pnpm run build` `exit 0`; Harness² `check-governance.sh` PASS (`16861/24000 chars`).
- **confidence**: high
