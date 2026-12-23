---
name: debug
description: "Điều tra và xử lý lỗi/bug theo quy trình 4 pha Root Cause Tracing kết hợp chu trình Propose (INV/DOM) - Probe - Compose của Harness²."
---

# Điều Tra & Xử Lý Lỗi 4 Pha (Root Cause Tracing + Harness²)

_Last updated: 2026-10-30 (v1 — Chuyển đổi từ `.agents/workflows/debug.md` sang Antigravity Skill)_

Invoke the `.agents/skills/systematic-debugging/SKILL.md` skill and follow it exactly as presented to you:

1. **Pha 1 — Điều tra Nguyên nhân Gốc & Đối chiếu Experience Library (`R`)**:
   - Đọc kỹ stack trace, truy vết ngược luồng dữ liệu E2E và tra cứu `.agents/library/<domain>/INDEX.md` cùng `.agents/artifacts/cnow-antifacts.md` xem lỗi có thuộc nhóm đã có `cue` hay không.
2. **Pha 2 — Tái hiện Lỗi Độc lập (`Probe` / Reproduction Script)**:
   - Tạo script tái hiện lỗi tất định tại `scratch/<task-slug>/reproduce.ts` (hoặc unit test failing) chứng minh trạng thái **RED** trước khi chạm vào code chính.
3. **Pha 3 — Đề xuất & Hợp nhất Bản sửa lỗi (`Propose [INV vs DOM] & Compose`)**:
   - Phân loại rõ nguyên nhân gốc thuộc về **Chiều `INV`** (thiếu script kiểm tra, lỗi công cụ, thiếu hook chặn) hay **Chiều `DOM`** (thiếu kiểm tra trạng thái nghiệp vụ, lệch schema DTO, thiếu `.lean()`/lock).
   - Triển khai bản sửa lỗi tối thiểu tại nguồn gây lỗi và chạy lại `Probe` để xác nhận chuyển sang **GREEN**.
4. **Pha 4 — Phản tư & Ghi nhận Bài học (`Harnessing-Level Reflection`)**:
   - Nếu đây là một bẫy lỗi nghiệp vụ/kiến trúc mới có tính lặp lại, cập nhật `EXPERIENCE.md` (`cue`, `lesson`, `evidence`) vào `.agents/library/<domain>/` theo `.agents/skills/learn/SKILL.md`.
