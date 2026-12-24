---
name: brainstorm
description: "Khám phá yêu cầu từ Jira/BA/PM/PO, phỏng vấn ngược theo cây quyết định và chốt phương án thiết kế trước khi lập kế hoạch triển khai."
---

# Brainstorm & Requirement Clarification (Gate 0)

Kích hoạt **trước khi lập kế hoạch hoặc viết code** cho mọi tính năng mới, ticket Jira, hoặc yêu cầu từ BA/PM/PO còn điểm mở.

## Quy Trình 4 Bước
1. **Look Before You Ask**: Đọc `.agents/workspace/workspace-profile.md`, truy vết mã nguồn liên quan (ưu tiên `codegraph_explore` nếu có `.codegraph/`) và đọc `.agents/library/<domain>/INDEX.md`. Tuyệt đối không hỏi người dùng sự thật tự đọc được từ code.
2. **Đánh giá độ lớn & tách câu hỏi**:
   - Sửa cơ học 100% tường minh → bỏ qua phỏng vấn, thực thi thẳng.
   - Có quyết định mở → phỏng vấn ngược từng vòng (`grill-me`) qua popup (`ask_question` / `AskUserQuestion`), đặt phương án `(Recommended)` đầu tiên.
   - Với ticket từ BA/PM/PO: tách riêng **(A) Câu hỏi kỹ thuật** để dev chốt ngay và **(B) Bản nháp câu hỏi `[BLOCKING]`** để dev copy gửi ngược BA/PM/PO làm rõ nghiệp vụ/edge cases.
3. **Design It Twice**: Đề xuất ít nhất 2 phương án khả thi kèm bảng đánh đổi (Độ phức tạp, Rủi ro, Hiệu năng, Bảo trì) và chỉ rõ phương án khuyến nghị.
4. **Builder Check & Handoff**: Đối chiếu Acceptance Criteria, ranh giới phạm vi và edge cases (xem `references/builder-check-prompt.md`), rồi chuyển sang `write-plan`.

## Red Flags — Chống AI Lách Luật (Anti-Rationalization)
| Lý do AI hay tự viện cớ | Thực tế bắt buộc |
| :--- | :--- |
| *"Mình đoán phương án phổ biến nhất rồi code luôn cho nhanh"* | Đoán sai nghiệp vụ tốn gấp 5 lần thời gian làm lại. **Cấm tự đoán khi còn nhánh mở.** |
| *"Chỉ có 1 cách làm duy nhất"* | Luôn cân nhắc ít nhất 2 phương án (Design It Twice) để nhìn rõ đánh đổi. |
| *"Hỏi luôn người dùng xem hệ thống đang dùng thư viện gì"* | Tự đọc `package.json`/codebase trước; chỉ hỏi quyết định không có trong code. |
