# ng-zorro-cd-crash-and-worktree-merge-1

- adopted: `agg1` (run `cnow-learn/ng-zorro-cd-crash-and-worktree-merge-1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement from Epic `IO-5818` (`LuckyWheel`) across `ecom-admin`, `cnow-web`, `core`, and 4 legacy Next.js 13 Storefronts: eliminated an actual Chromium OOM browser crash caused by Ng-Zorro `nz-select`/`nz-table` infinite Change Detection loops when getters/inline literals return fresh arrays/objects without `trackBy`, hardened category tree parent resolution & cycle guard, standardized `UploadService.upload(file)` & dense table UX, and streamlined Husky `.husky/_` symlink + detached temp worktree merges to `origin/dev`.

## What each edit did
component: .agents/skills/angular-admin-portal/SKILL.md, .agents/skills/git-branch-squash/SKILL.md, .agents/artifacts/cnow-antifacts.md
candidates: inv1, dom1
change: added Ng-Zorro CD OOM Guard + category `Map`/`visited` guard + `UploadService.upload(file)` + dense table rules in `angular-admin-portal` (v12), added `.husky/_` temporary symlink & detached `_merge-dev-<repo>` workflow in `git-branch-squash` (v16), and added Anti-pattern `#93`
observed: stopped the 100% CPU / OOM tab crash on `/#/page/marketing/lucky-wheel/:id`, eliminated silent image upload failure, passed `cnow-web` ESLint `max-lines: 350` by extracting `OrderLuckyWheelBanner.tsx`, and cleanly merged all 10 repos into `origin/dev` with `wt_dirty = 0`
verdict: helped

## Transferable lesson
- **cue**: Khi xây dựng form chi tiết có nhiều `<nz-select>`/`<nz-table>` hoặc bảng dense UI + upload ảnh trên `ecom-admin`, hoặc commit/merge từ Git Worktree Next.js 13 có Husky sang `dev` mà repo chính đang mở `uat`
- **lesson**: (1) Cấm bind getter trả mảng/object mới (`get ...Options()`, `get filtered...()`, `get selected...()`) và literal inline (`|| []`, `{ ... }`) vào template Angular/Ng-Zorro để tránh vòng lặp `@ContentChildren.changes` gây OOM crash; cache vào plain field (`rebuild*()`) + `readonly` config + `trackBy`, và bảo đảm `paging.data` luôn là array; (2) Dùng `Map` $O(N)$ + `parentId !== _id` + `visited: Set<string>` cho cây danh mục, dùng `UploadService.upload(file)` (field `'files'`, `data[0]?.fullPath || url || path`) cho tải ảnh, và áp dụng dense table (`no scroll`/`no fixed width`, dropdown `Thao tác`, 2-line timestamp, dịch nhãn Việt); (3) Symlink tạm `.husky/_` để chạy thật `lint-staged` trên worktree Next.js 13 rồi xóa symlink sau push để giữ `wt_dirty = 0`, dùng detached temp worktree `.worktrees/_merge-dev-<repo>` để merge `--no-ff` vào `origin/dev`, và chạy `eslint` trên `cnow-web` để kiểm tra `max-lines: 350`.
- **evidence**: Triển khai & nghiệm thu `IO-5818` trên 10 repos (`ecom-admin` `539cefbcf` / `origin/dev` `5fff35d7d`, `eslint` 0 errors, `ng build --configuration=uat` Exit `0` `31.493s`; `cnow-web` `74337ae` / `origin/dev` `4947521`, `check-types` `9/9`, `eslint` Exit `0`, `vitest` `4/4`; 4 Next.js 13 Storefronts passed `lint-staged` & merged `origin/dev`).
- **confidence**: high
