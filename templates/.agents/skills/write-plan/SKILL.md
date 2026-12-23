---
name: write-plan
description: "Lập kế hoạch triển khai chi tiết từng bước nhỏ (Bite-Sized Planning Protocol) theo chuẩn superpowers v7.1.0 và Harness² Library."
---

# Lập Kế Hoạch Chi Tiết Từng Bước Nhỏ (Bite-Sized Planning + Superpowers v7.1.0 + Harness²)

_Last updated: 2026-12-23 (v2 — Đồng bộ `obra/superpowers@v7.1.0`: định danh file theo path, nhúng Goal/Constraints mỗi task & chuẩn commit Cnow)_

Đọc và tuân thủ `.agents/skills/single-flow-task-execution/SKILL.md` (Bite-Sized Planning Protocol):

1. **Nạp Bài học Domain & Ràng buộc Toàn cục (`Harness² Library` + `v7.1.0`)**:
   - Tra cứu `.agents/library/<domain>/INDEX.md` của các miền nghiệp vụ liên quan và đưa các ràng buộc (`lesson`) vào phần **Global Constraints** ở đầu kế hoạch cũng như trong brief của từng Task (tránh implementer bỏ sót yêu cầu nằm phía trên Task 1).
   - **Định danh file theo đường dẫn (`path`)** thay vì khóa cứng theo số dòng (vì số dòng sẽ bị lệch sau khi các task trước chỉnh sửa).
2. **Phân rã Bite-Sized Tasks (2–5 phút/bước) & Đóng gói Check Cuối**:
   - Mỗi task tuân thủ chu trình `Chốt seam & viết test/probe (RED) -> Xác nhận fail -> Triển khai tối thiểu (GREEN) -> Xác nhận pass -> Review 2 cổng`.
   - Khai báo rõ **Closing Checks** ở cuối kế hoạch (build, unit test, `tsc --noUnusedLocals`, `eslint` cho `ecom-admin`) để bước thực thi đọc và chạy đầy đủ trước final review.
   - Nếu kế hoạch có bước commit, dùng đúng chuẩn commit message Cnow (`<ID task> <type>: <description>`), không copy cứng tiền tố `feat:`.
3. **Bảo vệ Ngân sách Ngữ cảnh (`c1..c8` Surface)**:
   - Mọi cập nhật tri thức/quy trình cho Agent ưu tiên đặt vào `.agents/skills/*/SKILL.md` (`c6`), `.agents/scripts/*` (`c7`), hoặc `.agents/library/<domain>/` (`R`) thay vì làm phình `AGENTS.md` (Always-On $\le 24,000$ chars).
4. **Lưu Kế hoạch & Cập nhật Live Tracker**:
   - Lưu vào `docs/plans/YYYY-MM-DD-<feature-name>-plan.md` và cập nhật bảng `docs/plans/task.md`.
