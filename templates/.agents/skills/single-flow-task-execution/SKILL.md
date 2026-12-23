---
name: single-flow-task-execution
description: "Master Skill Quản trị Vòng Đời Tác Vụ Đơn Luồng: Lập kế hoạch từng bước nhỏ (Bite-Sized Planning), thực thi tuần tự kèm 2 cổng kiểm duyệt (Spec Compliance & Code Quality) và xác thực bằng chứng thực tế (Iron Law of Verification)."
---

# Master Skill Quản Trị Vòng Đời Tác Vụ Đơn Luồng (Single-Flow Execution)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Single-Flow Lifecycle)_

## 1. Pha 1 — Lập Kế Hoạch Chi Tiết (`Bite-Sized Planning`)
- Đảm bảo mọi quyết định mở đã được chốt qua phỏng vấn ngược (`grilling`); đọc `.agents/workspace/workspace-profile.md` để nắm đúng lệnh build/test.
- Phân rã công việc thành các task nhỏ rõ ràng, định danh file theo đường dẫn (`path`), nêu rõ Global Constraints, bước test RED $\rightarrow$ GREEN và Closing Checks cuối kế hoạch.

## 2. Pha 2 — Thực Thi Tuần Tự Kèm 2 Cổng Kiểm Duyệt
- Tại mỗi thời điểm chỉ thực thi **1 task đang mở** (không để 2 agent ghi đè song song lên cùng một tập file).
- Mỗi task đi qua 2 cổng:
  1. **Spec Compliance**: Đạt 100% yêu cầu và điều kiện biên đã chốt, không tự thêm tính năng ngoài phạm vi.
  2. **Code Quality**: Đạt 5 chiều trong `.agents/rules/code-review.md` và Minimal File Footprint.

## 3. Pha 3 — Luật Sắt Xác Thực Bằng Chứng (`Iron Law of Verification`)
- **Bằng chứng trước, tuyên bố hoàn thành sau**: Không bao giờ tuyên bố xong/pass khi chưa tự chạy lại lệnh build, typecheck, lint và test thực tế của dự án và xác nhận **Exit Code 0**.
- Trình bày báo cáo bàn giao đủ 5 mục (*What changed, Why, Contract impact, Validation evidence, Open risks*).
