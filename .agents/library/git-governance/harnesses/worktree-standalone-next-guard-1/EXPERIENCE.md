# worktree-standalone-next-guard-1

- adopted: `agg1` (run `cnow-oc-agg1/worktree-standalone-next-guard-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
procedural INV safeguard for multi-repo Git Worktrees across Next.js `13.5.6` (`output: 'standalone'`) storefronts and NestJS `@internal/core` symlinked backends.

## What each edit did
component: skills/nextjs-web-application/SKILL.md, skills/git-branch-squash/SKILL.md
candidates: inv1, inv2
change: mandated `rm -rf .next` before and after `next build` in Next.js 13 worktrees (preventing `recursiveDelete` from traversing `.next/standalone/node_modules` symlinks and wiping root `node_modules`), plus 6 multi-repo worktree & `dev`/`uat` merge guardrails (`unlink` before `worktree remove`, isolated `@internal/core` symlink, `.husky/_` copy, explicit refspec fetch)
observed: prevented recursive deletion of `/Users/tungpham/cnow-ai-kit/nk-*/node_modules` on repeated builds and prevented IDE auto-save dirty buffers during `dev`/`uat` promotion
verdict: helped

## Transferable lesson
- **cue**: Khi chạy `npm run build` / `yarn build` trên Git Worktree của các ứng dụng Next.js `13.5.6` (`nk-*-web`, `ecom-*-web`) hoặc gộp nhánh đa repo sang `dev` / `uat`
- **lesson**: (1) Trên Next.js `13.5.6` bật `output: 'standalone'`, lần build đầu tạo symlink `.next/standalone/node_modules -> <root>/node_modules`; ở lần build kế tiếp, hàm `recursiveDelete(distDir, /^cache/)` đi xuyên qua symlink và xóa sạch toàn bộ file trong `node_modules` của repo gốc — bắt buộc chạy `rm -rf .next` trước và sau mỗi lệnh `next build` trên worktree; (2) Khi merge sang `dev`/`uat`, luôn thao tác trên worktree tạm riêng (tránh IDE auto-save buffer chéo nhánh), chạy `unlink <worktree>/node_modules` trước khi `git worktree remove --force`, và fetch bằng refspec tường minh `+refs/heads/<env>:refs/remotes/origin/<env>` kèm `ConnectTimeout=8`; (3) Khi symlink `node_modules` vào worktree Storefront, Node giải mã `realpath` các gói ESM (`query-string`, `decode-uri-component`) về `../../../<repo>/node_modules/...` nằm ngoài `<rootDir>/node_modules/` làm trượt `transformIgnorePatterns` của `next/jest` — trên worktree có symlink `node_modules`, khoanh vùng chạy `./node_modules/.bin/jest --runInBand src/utils` kết hợp `tsc --noEmit` + `npm run build` (hoặc chạy full suite UI trên thư mục repo thật).
- **evidence**: Xác thực biên dịch thành công `exit 0` trên toàn bộ 4 Storefront worktrees (`nk-desktop-web`, `nk-mobile-web`, `ecom-desktop-web`, `ecom-mobile-web`) và đồng bộ 7/7 repos lên `origin/dev` & `origin/uat` an toàn không nhiễm bẩn working tree gốc.
- **confidence**: high

