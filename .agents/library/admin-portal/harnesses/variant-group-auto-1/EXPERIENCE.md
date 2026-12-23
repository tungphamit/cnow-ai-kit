# variant-group-auto-1

- adopted: `agg1` (run `cnow-oc-agg1/variant-group-auto-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain refinement across PIM (`core`, `ecom-catalog`, `ecom-admin`) and 4 Storefronts: eliminated MongoDB `17007: Too many text expressions` silent swallow in `BaseRepository.paginate` via De Morgan's Law, and standardized `@ValidateIf` + `emptyStringToUndefined` query sanitizers across symlinked `@internal/core`.

## What each edit did
component: skills/mongodb-indexing-optimization/SKILL.md, skills/nestjs-microservice-delivery/SKILL.md
candidates: dom1, dom2
change: banned extra `$or` clauses when `BaseRepository.remakeQuery` injects `$text` search (replacing with `$ne` and `$nor` + `MongoHelper.toObjectId`), and replaced `@IsOptional()` / `@TransformToNull()` on mode-dependent nested DTOs & query filters with `@ValidateIf` + local `@Transform`
observed: resolved silent 0-result pagination when combining keyword search with `mode`/`compatibleCatIds` filters and prevented `?catId=` empty query strings from filtering `{ catId: null }`
verdict: helped

## Transferable lesson
- **cue**: Khi kết hợp bộ lọc tùy chỉnh (`mode`, `catId`, mảng tham chiếu) với tìm kiếm từ khóa `textSearchFields` trong `BaseRepository.remakeQuery` hoặc thiết kế DTO đa chế độ (`manual` | `auto`) giữa `core` và `ecom-*`
- **lesson**: (1) `BaseRepository.remakeQuery` tự đẩy `{ $or: [{ $text }, { name: /^.../ }] }` vào `query.$and` và `paginate()` bọc `try/catch` trả về `[]`; cấm đẩy thêm bất kỳ `$or` phụ nào vào `query.$and` (dùng phủ định đơn `{ mode: { $ne: 'auto' } }` hoặc `$nor` theo luật De Morgan để tránh lỗi MongoDB `17007: Too many text expressions` bị nuốt im lặng); (2) Trên nested DTO tùy chọn theo chế độ, dùng `@ValidateIf` thay vì `@IsOptional()` (vốn không bỏ qua `{}`), và trên Query DTO phân trang dùng `@Transform` nội bộ chuyển chuỗi rỗng `""` về `undefined` thay cho `@TransformToNull()`.
- **evidence**: Triển khai trên `IO-4969` (`core`, `ecom-catalog`, `ecom-admin`, 4 Storefronts) đạt `9/9` Jest tests PASS (`3/3` suites trên `ecom-catalog`) và `7/7` repos build `exit 0`.
- **confidence**: high

