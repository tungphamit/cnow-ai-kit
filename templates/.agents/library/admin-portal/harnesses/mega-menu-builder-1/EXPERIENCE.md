# mega-menu-builder-1

- adopted: `agg1`  (run `cnow-oc-agg1/mega-menu-builder-1/agg1`)
- components: 1 skills, 1 scripts; 304 always-on chars

## Why this was chosen
composite INV+DOM refinement: combined Component Facade decoupling (<=800 lines, <=10 constructor deps, Promise.allSettled) with Storefront Mega Menu slot rules (Group #1 7-col icon grid max 12 items, Group #2+ 4-col text grid max 3 items) and Custom Display Label separation

## What each edit did
component: skills/angular-admin-portal/SKILL.md
candidates: inv1, dom1
change: separated customName from originName, sanitized empty ObjectId/URL strings, extracted MenuBuilderFacadeService, and enforced Storefront Mega Menu 12/3 slot warnings + progressive 404 fallbacks
observed: eliminated MenuDetailComponent >800-line/15-dep violation, prevented inline order updates from overwriting empty customName with originName, and prevented CastError on empty parentId/objId
verdict: helped

## Transferable lesson
- **cue**: Khi phát triển hoặc tối ưu hóa trình cấu hình cây đa cấp (Menu, Mega Menu, Danh mục) trên `ecom-admin` và `ecom-iam`
- **lesson**: (1) Tách biệt `customName` (nhãn ghi đè) khỏi `originName` (nhãn gốc của thực thể liên kết) để khi cập nhật nhanh `order`/`highlight` không ghi đè cứng `originName` vào DB, đồng thời fallback 3 tầng `customName -> originName -> entityCode`; (2) Đồng bộ cảnh báo giới hạn hiển thị thực tế của Storefront Mega Menu (`childMegaMenu[0]` lưới Icon 7 cột tối đa 12 mục, `childMegaMenu.slice(1)` lưới Text 4 cột tối đa 3 mục); (3) Làm sạch chuỗi rỗng `parentId`/`objId`/`icon`/`image` trước khi gọi API chống `CastError` ObjectId và tách `*FacadeService` dùng `Promise.allSettled` để giữ Component `<= 800` dòng và constructor `<= 10` dependencies.
- **evidence**: Trajectory gốc để `MenuDetailComponent` phình lên 907 dòng / 15 dependencies và gộp trực tiếp `originName` vào `item.name` gây ghi đè khi sửa inline `order`; bản tinh chỉnh tách `MenuBuilderFacadeService` (383 dòng / 8 deps), đưa `MenuDetailComponent` về 632 dòng / 8 deps, pass 6/6 Jest unit tests trên `ecom-iam` và pass Angular 19 AOT build (`pnpm run build:dev`) với 0 lỗi ESLint.
- **confidence**: high
