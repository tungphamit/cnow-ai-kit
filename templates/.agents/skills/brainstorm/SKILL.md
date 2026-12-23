---
name: brainstorm
description: "Khám phá yêu cầu, phỏng vấn ngược bắt buộc qua popup tương tác (grilling frontier), bóc tách ticket Jira/message BA-PM-PO cho Developer (kèm bản nháp câu hỏi gửi BA/PM/PO), đối chiếu workspace-profile & Harness² Library, chốt phương án và kế hoạch đầy đủ trước khi code."
---

# Brainstorm & Thiết Kế Kiến Trúc (Mandatory Interactive Grilling + Developer Intake)

_Last updated: 2026-12-23 (`v3.1.1` — Project-Agnostic Mandatory Reverse-Interview & Developer Jira/BA-PM-PO Clarification)_

Đọc và tuân thủ `.agents/skills/grilling/SKILL.md` kết hợp `.agents/skills/brainstorming/SKILL.md` và `.agents/skills/grill-me/SKILL.md` (với **Global Hard Override** — cấm tự điền mặc định chạy thẳng khi còn quyết định mở):

1. **Khảo sát trước khi hỏi (`Look Before You Ask`)**:
   - Đọc `.agents/workspace/workspace-profile.md` (nếu chưa có, kích hoạt `.agents/skills/workspace-onboarding/SKILL.md` để xin quyền quét trước).
   - Truy vết mã nguồn liên quan và đọc `.agents/library/<domain>/INDEX.md` + `.agents/artifacts/anti-patterns.md` trước khi đặt câu hỏi.
2. **Ngưỡng Cổng Phỏng Vấn Ngược Bắt Buộc (Áp dụng cho cả Developer, TechLead, BA, QC)**:
   - **CẤM tự đoán mặc định rồi code ngay** hoặc bỏ qua thiết kế/kế hoạch khi còn thiếu thông tin trong ticket Jira / tin nhắn từ BA, PM, PO hay còn bất kỳ quyết định mở nào.
   - **Chỉ miễn phỏng vấn & kế hoạch** khi yêu cầu thuần cơ học tường minh 100%, không có bất kỳ quyết định nghiệp vụ/kỹ thuật nào (typo, đổi màu/label cố định).
3. **Tách 2 Kênh Phỏng Vấn Khi Developer Nhận Yêu Cầu Từ Jira / BA / PM / PO**:
   - **Popup trực tiếp cho Developer (`ask_question` / `AskUserQuestion`)**: Chốt quyết định kỹ thuật, phương án kiến trúc, phạm vi tác động và tương thích ngược (luôn gắn `(Recommended)` ở đầu); lặp lại từng vòng cho tới khi **frontier rỗng**.
   - **Bản nháp câu hỏi làm rõ gửi ngược BA / PM / PO**: Nếu phát hiện thiếu/mâu thuẫn nghiệp vụ (`[BLOCKING]` vs `[NON-BLOCKING]`), xuất sẵn mẫu câu hỏi lịch sự, ngắn gọn kèm phương án `(Đề xuất)` A/B để Developer gửi thẳng lên Jira hoặc chat xác nhận trước khi code.
4. **Chốt Phương án (*Design It Twice*) & Thiết kế**:
   - Trình bày 2–3 phương án độc lập kèm *Trade-off Matrix* (tách chiều `INV` vs `DOM`) và đề xuất 1 phương án để người dùng chọn trước khi viết design doc.
   - Lưu thiết kế tại `docs/plans/YYYY-MM-DD-<topic>-design.md`; với dự án phức tạp, chạy **Builder Check** trong subagent fresh context để rà hết điểm mờ.
5. **Chuyển sang Kế hoạch Triển khai Đầy đủ (`<HARD-GATE>`)**:
   - Sau khi thiết kế & các câu hỏi `[BLOCKING]` được duyệt, bắt buộc chuyển sang `.agents/skills/write-plan/SKILL.md` để chốt kế hoạch đầy đủ trước khi viết code.
