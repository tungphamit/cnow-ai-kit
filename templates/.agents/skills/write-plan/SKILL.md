---
name: write-plan
description: "Lập kế hoạch triển khai chi tiết đầy đủ (Bite-Sized Planning Protocol) sau khi đã phỏng vấn ngược chốt phương án rõ ràng, theo chuẩn superpowers v7.1.0 và Harness² Library."
---

# Lập Kế Hoạch Triển Khai Đầy Đủ (Bite-Sized Planning + Pre-Plan Gate)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Bite-Sized Planning)_

Đọc và tuân thủ `.agents/skills/single-flow-task-execution/SKILL.md`:

0. **Pre-Plan Completeness Gate**:
   - Kiểm tra xem toàn bộ quyết định nghiệp vụ, điều kiện biên, phạm vi module/repo, contract/API, phân quyền và phương án kiến trúc đã chốt rõ qua phỏng vấn ngược chưa. Nếu phát hiện còn giả định ngầm, dừng lại mở popup phỏng vấn bổ sung (`.agents/skills/grilling/SKILL.md`) trước khi khóa kế hoạch.
1. **Nạp Ngữ Cảnh Dự Án & Ràng Buộc Toàn Cục**:
   - Đọc `.agents/workspace/workspace-profile.md` (để lấy chính xác lệnh build/test/lint và cấu trúc repo hiện tại) và `.agents/library/<domain>/INDEX.md` để đưa ràng buộc (`lesson`) vào **Global Constraints** của từng Task.
   - Định danh file theo đường dẫn (`path`), không khóa cứng theo số dòng dễ lệch sau các task trước.
2. **Phân Rã Bite-Sized Tasks & Closing Checks**:
   - Mỗi task nêu rõ: Files (`path`), Constraints, Test/Probe RED $\rightarrow$ Code tối thiểu GREEN $\rightarrow$ Xác nhận pass $\rightarrow$ Review 2 cổng (Spec Compliance $\rightarrow$ Code Quality).
   - Khai báo rõ **Closing Checks** ở cuối kế hoạch (toàn bộ lệnh build, typecheck, lint, test của từng module/repo thay đổi và rủi ro rollback).
3. **Lưu Kế Hoạch & Trình Duyệt**:
   - Lưu vào `docs/plans/YYYY-MM-DD-<feature-name>-plan.md` (hoặc `docs/specs/<TICKET-ID>/<TICKET-ID>-plan.md`), cập nhật `docs/plans/task.md`, và **chờ người dùng phê duyệt kế hoạch trước khi viết code**.
