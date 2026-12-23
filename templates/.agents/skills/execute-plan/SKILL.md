---
name: execute-plan
description: "Thực thi kế hoạch triển khai theo mô hình đơn luồng tuần tự kèm 2 cổng kiểm duyệt (Spec Compliance & Code Quality) và thích nghi đệ quy Harness²."
---

# Thực Thi Kế Hoạch Đơn Luồng Tuần Tự (Single-Flow Execution + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Single-Flow Plan Execution)_

Đọc và tuân thủ `.agents/skills/single-flow-task-execution/SKILL.md`:

1. **Chuẩn bị Task Brief**: Đọc `.agents/workspace/workspace-profile.md` và `.agents/library/<domain>/INDEX.md` trước khi thực thi để nạp đúng lệnh build/test và ràng buộc domain.
2. **Thực thi Đơn luồng Tuần tự (`Propose–Probe–Compose`)**:
   - Chỉ thực thi **1 task tại một thời điểm** và cập nhật tiến độ vào `docs/plans/task.md`.
   - Khi gặp lỗi hoặc sai lệch hành vi, tách giải pháp theo 2 chiều: **`INV`** (script kiểm chứng, automated check, hook) và **`DOM`** (logic nghiệp vụ, skill/rule).
3. **Hai Cổng Kiểm Duyệt & Closing Checks**:
   - **Cổng 1 (Spec Compliance)**: Đối chiếu 100% tiêu chí của task với thiết kế đã duyệt.
   - **Cổng 2 (Code Quality)**: Rà soát 5 chiều theo `.agents/rules/code-review.md`.
   - Trước khi hoàn tất toàn bộ kế hoạch, chạy đầy đủ **Closing Checks** theo `.agents/skills/verify/SKILL.md`.
