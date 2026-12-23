---
name: brainstorm
description: "Khám phá yêu cầu, phỏng vấn ngược bắt buộc qua popup tương tác (grilling frontier), đối chiếu workspace-profile & Harness² Library, chốt phương án và kế hoạch đầy đủ trước khi code."
---

# Brainstorm & Thiết Kế Kiến Trúc (Mandatory Interactive Grilling + Design It Twice)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Mandatory Reverse-Interview & Popup UX)_

Đọc và tuân thủ `.agents/skills/grilling/SKILL.md` kết hợp `.agents/skills/brainstorming/SKILL.md` (với **Global Hard Override** — cấm tự điền mặc định chạy thẳng khi còn quyết định mở):

1. **Khảo sát trước khi hỏi (`Look Before You Ask`)**:
   - Đọc `.agents/workspace/workspace-profile.md` (nếu chưa có, kích hoạt `.agents/skills/workspace-onboarding/SKILL.md` để xin quyền quét trước).
   - Truy vết mã nguồn liên quan và đọc `.agents/library/<domain>/INDEX.md` + `.agents/artifacts/anti-patterns.md` trước khi đặt câu hỏi.
2. **Ngưỡng Cổng Phỏng Vấn Ngược Bắt Buộc**:
   - **CẤM tự đoán mặc định rồi code ngay** hoặc bỏ qua thiết kế/kế hoạch khi còn thiếu thông tin hay còn bất kỳ quyết định mở nào.
   - **Chỉ miễn phỏng vấn & kế hoạch** khi yêu cầu thuần cơ học tường minh 100%, không có bất kỳ quyết định nghiệp vụ/kỹ thuật nào (typo, đổi màu/label cố định).
3. **Phỏng vấn ngược qua Popup Tương Tác (`ask_question` / `AskUserQuestion`)**:
   - Gom các quyết định độc lập trên cùng frontier vào 1 popup kèm `(Recommended)` đứng đầu; lặp lại cho đến khi **frontier rỗng**.
4. **Chốt Phương án (*Design It Twice*) & Thiết kế**:
   - Trình bày 2–3 phương án độc lập kèm *Trade-off Matrix* (tách chiều `INV` vs `DOM`) và đề xuất 1 phương án để người dùng chọn trước khi viết design doc.
   - Lưu thiết kế tại `docs/plans/YYYY-MM-DD-<topic>-design.md`; với dự án phức tạp, chạy **Builder Check** trong subagent fresh context để rà hết điểm mờ.
5. **Chuyển sang Kế hoạch Triển khai Đầy đủ (`<HARD-GATE>`)**:
   - Sau khi thiết kế được duyệt, bắt buộc chuyển sang `.agents/skills/write-plan/SKILL.md` để chốt kế hoạch đầy đủ trước khi viết code.
