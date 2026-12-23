---
name: verify
description: "Xác thực bằng chứng biên dịch, kiểm thử và kiểm toán bề mặt Harness² (Iron Law of Verification) trước khi tuyên bố hoàn thành."
---

# Cổng Xác Thực Bằng Chứng (Iron Law of Verification + Harness²)

_Last updated: 2026-12-15 (v5 — Bổ Sung Cổng ESLint Cho File Thay Đổi Trên ecom-admin Chặn Lỗi CI Khi ng build Bỏ Qua Lint)_

Invoke the `.agents/skills/single-flow-task-execution/SKILL.md` skill (Iron Law of Verification) and follow it exactly as presented to you:

1. **Xác thực Biên dịch & Kiểm thử trên 100% Repo Bị Ảnh hưởng**:
   - Chạy lệnh build (`npm run build` / `pnpm run build` / `nest build`) và unit test (`npx jest` / `pnpm test` / `pytest`) trên từng repo có thay đổi mã nguồn.
   - **Lưu ý đặc thù cho `core` (tránh treo prompt `npx jest`)**: `core/package.json` không cài `jest` và `@types/jest` cục bộ; **CẤM** chạy `npx jest` trần trong `core` (sẽ treo chờ xác nhận cài gói `jest`). Luôn chạy `npm run build` (`tsc`) trước để kiểm tra kiểu dữ liệu, sau đó chạy unit test qua Jest binary của `ecom-finance` với `diagnostics: false`:
     ```bash
     cd /Users/tungpham/cnow-ai-kit/core && npm run build && \
     /Users/tungpham/cnow-ai-kit/ecom-finance/node_modules/.bin/jest --rootDir /Users/tungpham/cnow-ai-kit/core \
       --transform '{"^.+\\.ts$":["/Users/tungpham/cnow-ai-kit/ecom-finance/node_modules/ts-jest",{"tsconfig":"/Users/tungpham/cnow-ai-kit/core/tsconfig.json","diagnostics":false}]}' \
       --testPathPattern="<domain-pattern>"
     ```
   - **Lưu ý verify nhánh `origin/uat` hoặc `origin/dev` trên `cnow-web` khi repo chính đang mở nhánh khác**: Tạo detached worktree tạm kèm `trap` tự dọn `.next`/`.turbo` và dùng `pnpm install --frozen-lockfile --prefer-offline` (kết nối CAS store trong ~2s) để chạy trọn bộ `test`, `check-types`, `lint`, `knip`, `build` mà không chạm nhánh đang làm việc.
   - **Lưu ý đặc thù cho worktree cô lập của Microservice NestJS (`ecom-*`) import `@internal/core`**:
     + Khi chạy `npx jest`: trỏ symlink `node_modules/@internal/core -> <worktree>/core` để realpath nằm ngoài `node_modules/` (tránh bị `transformIgnorePatterns: ["/node_modules/"]` bỏ qua `ts-jest` gây `SyntaxError: Unexpected token 'export'`).
     + Khi chạy `nest build` / `tsc` trên repo có `"include": ["./node_modules/@internal/core/**/*.ts"]` (như `ecom-iam`): sao chép thư mục thật `cp -R <worktree>/core/{src,package.json,tsconfig.json} node_modules/@internal/core/` kèm symlink `node_modules/@internal/core/node_modules -> /Users/tungpham/cnow-ai-kit/core/node_modules` để tránh `tsc` nạp file qua cả 2 đường dẫn thực/ảo dẫn tới `TS2345: Property 'multiValueFields' is protected but type 'BaseRepository' is not a class derived from 'BaseRepository'`.
   - **Cổng bắt buộc `noUnusedLocals` / `noUnusedParameters` sau mọi đợt refactor NestJS (chặn `TS6133` trên Jenkins CI)**:
     + `ts-jest` (`isolatedModules: true` hoặc `diagnostics: false`) **không** kiểm tra `noUnusedLocals` / `noUnusedParameters`. Do đó sau mọi chỉnh sửa cuối luồng (đặc biệt sau `/code-review`), BẮT BUỘC chạy `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` (hoặc `nest build`) trên từng microservice thay đổi và xác nhận **0 lỗi** trên toàn bộ file trong `git diff` (kể cả khi worktree thiếu phụ thuộc rời của module không liên quan).
   - **Cổng bắt buộc `npx eslint` trên file thay đổi của `ecom-admin` (chặn lỗi lint type-aware & `max-len` trên Jenkins CI)**:
     + `pnpm run build` trên `ecom-admin` chỉ gọi `ng build` (`tsc` + esbuild), **không chạy ESLint**, trong khi Jenkins CI chạy stage ESLint với các rule `@typescript-eslint/no-base-to-string`, `@typescript-eslint/restrict-template-expressions` và `max-len: 200`.
     + Không chạy `pnpm run lint` trần (`ng lint --fix` quét toàn repo và tự sửa file ngoài phạm vi); BẮT BUỘC chạy `npx eslint <danh-sách-file-ts-trong-git-diff>` sau mọi chỉnh sửa cuối cùng và xác nhận **0 errors** trước khi commit/merge.
2. **Xác thực Cổng Quản trị & Bề mặt Harness² (`c1..c8`)**:
   - Chạy `python3 /Users/tungpham/cnow-ai-kit/.agents/scripts/check-harness2-surface.py` và `bash /Users/tungpham/cnow-ai-kit/.agents/scripts/check-governance.sh` để xác nhận không có lỗi drift và ngân sách Always-On đạt chuẩn.
3. **Cập nhật Live Tracker & Báo cáo Bàn giao 5 Mục**:
   - Cập nhật trạng thái `done` kèm bằng chứng `exit 0` thực tế vào `docs/plans/task.md`.
   - Trình bày báo cáo bàn giao đủ 5 mục: *What changed, Why, Contract impact, Validation evidence, Open risks*.
