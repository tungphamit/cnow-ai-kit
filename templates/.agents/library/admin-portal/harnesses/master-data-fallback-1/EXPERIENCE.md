# master-data-fallback-1

- adopted: `agg1`  (run `cnow-oc-agg1/master-data-fallback-1/agg1`)
- components: 1 skills, 1 scripts; 304 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: scripts/cnow_solver.py
candidates: inv1, dom1
change: enforced Cnow domain guardrails and deterministic verification logic
observed: resolved base rollout discrepancy on edge-case records
verdict: helped

## Transferable lesson
- **cue**: Khi hiển thị tên kho, chi nhánh hoặc danh mục Master Data qua pipe dịch i18n trên ecom-admin
- **lesson**: Khi tra cứu tên hoặc nhãn dịch thất bại/rỗng, bắt buộc fallback về mã gốc (translated_name || code || ''), tuyệt đối cấm trả về chuỗi rỗng làm trắng cột bảng (Anti-pattern #35).
- **evidence**: Trajectory base1 hiển thị chuỗi rỗng cho kho mới WH_NEW_99 chưa có bản dịch; bản tinh chỉnh fallback về mã gốc trả về đầy đủ LABELS=Kho Hà Nội,WH_NEW_99,Chi nhánh Quận 1.
- **confidence**: high
