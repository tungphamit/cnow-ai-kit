# jit-aot-module-scope-1

- adopted: `agg1` (run `cnow-oc-agg1/jit-aot-module-scope-1/agg1`)
- components: 1 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
composite INV+DOM refinement: enforced mandatory AOT build gate (`pnpm run build:uat` / `build:pico`) when touching `.html`/`.module.ts` in `ecom-admin` (since `build:dev` disables AOT), added runtime `R3Injector` + `GlobalErrorHandler` hooking workflow for silent `NavigationError` diagnosis, and enforced i18n JSON merge-conflict key preservation.

## What each edit did
component: skills/angular-admin-portal/SKILL.md
candidates: inv1, dom1
change: documented `build:dev` `"aot": false` JIT blindspot, `setScopeOnDeclaredComponents` cascade failure across `@NgModule` (`NG0302` false-positive missing `translate` pipe), `GlobalErrorHandler` silent swallowing trap, and post-merge `vi.json`/`en.json` diff audit
observed: immediately caught `NG5002` mismatched `</ng-container>` closing `<ng-template #nonRsaCryptoTpl>` in `PaymentConfigurationComponent` that had crashed 28/31 routes in `SettingModule` on `cnow.beta.coreventure.vn`
verdict: helped

## Transferable lesson
- **cue**: Khi sửa template `.html` / `.module.ts` hoặc điều tra lỗi bấm menu không chuyển trang / mất bản dịch trên `ecom-admin` (`dev` / `beta`)
- **lesson**: (1) Cấu hình `build:dev` đặt `"aot": false` nên không kiểm tra cú pháp HTML template lúc build; chỉ 1 thẻ đóng sai trong 1 component bất kỳ của `@NgModule` (như `SettingModule`) sẽ làm đứt ngang vòng lặp `setScopeOnDeclaredComponents()` trên trình duyệt, để lại `pipeDefs = null` trên toàn bộ các component cùng Module và gây lỗi dây chuyền `NG0302: The pipe 'translate' could not be found` — do đó bắt buộc chạy `pnpm run build:uat` hoặc `pnpm run build:pico` (`"aot": true`) trước khi merge vào `dev`; (2) `GlobalErrorHandler.handleError` nuốt mọi lỗi không phải lỗi tải chunk nên Console trống, cần đi từ `window.ng.getDirectives(routerOutlet)[0]` lên root `R3Injector` để hook `GlobalErrorHandler.handleError` và `Router.events` (`NavigationError`); (3) Sau khi resolve conflict trên `vi.json`/`en.json`, luôn kiểm tra `git diff <merge-parent-1>..HEAD -- src/assets/i18n/` để không làm rơi cụm key của nhánh trước.
- **evidence**: Sửa 1 dòng `</ng-container>` -> `</ng-template>` tại `payment-configuration.component.html:1426` chuyển `pnpm run build:uat` từ Đỏ (`NG5002`) sang Xanh (`exit 0`, `32.36s`), pass `pnpm run build:pico` (`exit 0`, `41.07s`) và khôi phục `31/31` routes `SettingModule` trên `cnow.beta.coreventure.vn` cùng 28 key `productVariantGroup.*` (`73b2510d57`).
- **confidence**: high

