---
name: execute-plan
description: "Thực thi kế hoạch triển khai tuần tự đơn luồng kèm 2 cổng kiểm duyệt (Spec Compliance & Code Quality) và bằng chứng xác thực."
---

# Single-Flow Plan Execution

Kích hoạt khi đã có kế hoạch triển khai được phê duyệt (`write-plan`).

## Quy Tắc Đơn Luồng (Single-Flow)
1. Thực hiện **từng bước theo đúng thứ tự phụ thuộc** (`Contract/Schema → Backend/Producer → Consumer/Worker → Frontend/Client → Tests`).
2. Không chạy song song nhiều coding agent ghi chung một tập file.
3. Cập nhật trạng thái từng bước sau khi hoàn tất và có bằng chứng kiểm chứng.

## 2 Cổng Kiểm Duyệt Sau Mỗi Khối Công Việc
1. **Spec Compliance Gate**: Đối chiếu triển khai với từng Acceptance Criteria & quyết định đã chốt ở Gate 0 (xem mẫu tại `references/spec-reviewer-prompt.md`).
2. **Code Quality Gate**: Kiểm tra diff theo 5 chiều (`code-review`), Minimal File Footprint và Anti-patterns (xem mẫu tại `references/code-quality-reviewer-prompt.md`).

## Chốt Hoàn Thành
- Chỉ tuyên bố hoàn thành sau khi chạy `verify` (build + typecheck + lint + test pass 100%) sau lần chỉnh sửa cuối cùng.
