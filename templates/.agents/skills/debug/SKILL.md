---
name: debug
description: "Điều tra và xử lý lỗi/bug/suy giảm hiệu năng theo 4 pha Root Cause Tracing kết hợp Redact First, Tight Feedback Loop, 3-5 Falsifiable Hypotheses và Harness²."
---

# Điều Tra & Xử Lý Lỗi 4 Pha (Root Cause Tracing + Diagnosing-Bugs + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic 4-Phase Debugging)_

Đọc và tuân thủ `.agents/skills/systematic-debugging/SKILL.md`:

0. **Redact First**: Che mọi token, password, header xác thực, khóa bí mật bằng `<REDACTED>` trước khi hiển thị lệnh, log hay trace.
1. **Pha 1 — Tạo Vòng Lặp Tái Hiện Chặt & Thu Nhỏ (`Tight Red-Capable Loop` + `Minimise`)**:
   - Tra cứu `.agents/library/<domain>/INDEX.md` và `.agents/artifacts/anti-patterns.md` xem lỗi có khớp mẫu đã biết không.
   - Tạo **1 lệnh tái hiện nhanh, tất định, đi vào trạng thái RED** đúng triệu chứng người dùng mô tả (`scratch/<slug>/reproduce.*`, unit test, curl hoặc replay payload) trước khi đoán nguyên nhân. Thu nhỏ đầu vào về mức tối giản.
   - *Nhánh hiệu năng*: Đo baseline định lượng trước (profiler, query plan `explain()`, CWV/TTFB) rồi mới tối ưu.
2. **Pha 2 — Đặt 3–5 Giả Thuyết Kiểm Chứng Được & Đo Đạc**:
   - Liệt kê **3–5 giả thuyết xếp hạng** kèm tiên đoán bác bỏ được (*"Nếu X là nguyên nhân thì đổi Y sẽ làm hết lỗi / nặng hơn"*).
   - Gắn tiền tố `[DEBUG-xxxx]` cho mọi log tạm để grep dọn sạch sau khi xong; đổi từng biến số một.
3. **Pha 3 — Sửa Tại Gốc & Xác Minh Seam (`Propose [INV vs DOM] & Compose`)**:
   - Viết regression test tại đúng seam; xác nhận test thực sự bắt được lỗi (forced mutation diff), áp dụng bản sửa tối thiểu chuyển sang GREEN và dọn sạch log `[DEBUG-xxxx]`.
4. **Pha 4 — Phản Tư (`Harness² Reflection`)**:
   - Nếu lỗi có tính lặp lại hoặc phơi bày thiếu hụt guardrail, ghi nhận bài học qua `.agents/skills/learn/SKILL.md` hoặc `.agents/skills/retro/SKILL.md`.
