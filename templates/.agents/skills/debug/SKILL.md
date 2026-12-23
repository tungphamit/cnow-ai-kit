---
name: debug
description: "Điều tra và xử lý lỗi/bug/suy giảm hiệu năng theo 4 pha Root Cause Tracing (superpowers v7.1.0 + mattpocock diagnosing-bugs v1.3.2 + Harness²)."
---

# Điều Tra & Xử Lý Lỗi 4 Pha (Superpowers v7.1.0 + Diagnosing-Bugs v1.3.2 + Harness²)

_Last updated: 2026-12-23 (v2 — Tích hợp `diagnosing-bugs@v1.3.2`: Redact First, Tight Feedback Loop, 3-5 Falsifiable Hypotheses & Mutation Diff)_

Đọc và tuân thủ `.agents/skills/systematic-debugging/SKILL.md` (`v7.1.0`) kết hợp nguyên lý vòng lặp phản hồi chặt (`diagnosing-bugs v1.3.2`):

0. **Bảo mật đầu ra (`Redact First`)**:
   - Che mọi token, password, header xác thực, khóa bí mật bằng `<REDACTED>` trước khi hiển thị lệnh, log, HAR hay captured payload; chỉ giữ bí mật trong biến môi trường.
1. **Pha 1 — Tạo Vòng Lặp Tái Hiện Chặt & Thu Nhỏ (`Tight Red-Capable Loop` + `Minimise`)**:
   - Tra cứu `.agents/library/<domain>/INDEX.md` và `.agents/artifacts/cnow-antifacts.md` xem lỗi có khớp `cue` đã biết không.
   - Ưu tiên xây dựng **1 lệnh tất định, nhanh (tính bằng giây), tái hiện đúng triệu chứng đỏ (RED)** trước khi đoán nguyên nhân: unit/integration test, script `scratch/<task-slug>/reproduce.ts`, `curl`, hoặc replay payload. Với lỗi flaky/race condition, lặp stress để đẩy tỷ lệ tái hiện lên đủ cao trước khi debug.
   - **Thu nhỏ (Minimise)**: cắt bớt đầu vào/bước không cần thiết cho tới khi mọi yếu tố còn lại đều bắt buộc để tạo ra lỗi.
   - *Nhánh hiệu năng (Performance)*: đo baseline định lượng trước (profiler, query plan `.explain()`, Lighthouse/TTFB) rồi mới tìm điểm nghẽn — không suy đoán bằng cảm tính.
2. **Pha 2 — Đặt 3–5 Giả Thuyết Kiểm Chứng Được (`Falsifiable Hypotheses`) & Đo Đạc**:
   - Liệt kê **3–5 giả thuyết xếp hạng** kèm tiên đoán bác bỏ được (*"Nếu nguyên nhân là X thì đổi Y sẽ hết lỗi / làm nặng hơn"*), tránh bám chặt giả thuyết đầu tiên.
   - Gắn tiền tố duy nhất `[DEBUG-xxxx]` cho mọi log tạm để grep dọn sạch 100% sau khi xong; chỉ thay đổi 1 biến số mỗi lần thử.
3. **Pha 3 — Sửa Tại Gốc & Kiểm Chứng Seam (`Propose [INV vs DOM] & Compose`)**:
   - Phân loại nguyên nhân thuộc **Chiều `INV`** (thiếu check tự động, lỗi script/hook) hay **Chiều `DOM`** (sai logic nghiệp vụ, race condition, thiếu `.lean()`/lock).
   - Viết regression test tại **đúng seam** tái hiện mẫu lỗi thực tế; kiểm tra diff khi cố tình gây lỗi (forced mutation) để chắc chắn test thực sự bắt được bug (không pass ảo), sau đó áp dụng bản sửa tối thiểu chuyển sang **GREEN** và dọn sạch log `[DEBUG-xxxx]`.
4. **Pha 4 — Phản Tư & Ghi Nhận (`Harness² Reflection`)**:
   - Nếu lỗi mang tính lặp lại hoặc phơi bày thiếu hụt guardrail, ghi nhận `EXPERIENCE.md` (`cue`, `lesson`, `evidence`) vào `.agents/library/<domain>/` hoặc chạy `.agents/skills/retro/SKILL.md`.
