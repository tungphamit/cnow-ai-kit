---
name: grilling
description: "Phỏng vấn phản biện theo cây quyết định (design tree & frontier) để làm rõ yêu cầu, điều kiện biên và phương án kiến trúc theo chuẩn mattpocock/skills v1.3.2."
---

# Grilling — Phỏng Vấn Phản Biện Theo Design Tree (mattpocock/skills v1.3.2)

_Last updated: 2026-12-23 (v1 — Đồng bộ từ `mattpocock/skills@v1.3.2` #1193/#1341/#917/#878 cho Cnow)_

Phỏng vấn người dùng đến khi đạt được sự thấu hiểu chung tuyệt đối. Mô hình hóa toàn bộ vấn đề thành một **cây quyết định (design tree)**: mỗi quyết định mở ra các nhánh quyết định phụ thuộc phía sau.

## Nguyên tắc vận hành theo vòng (Frontier Rounds)

- **Frontier** là tập hợp toàn bộ các quyết định mà điều kiện tiên quyết đã chốt — những câu hỏi có thể hỏi **ngay bây giờ** mà không cần đoán trước câu trả lời chưa nhận được.
- Hỏi **trọn vẹn frontier hiện tại trong một vòng**: đánh số từng câu hỏi và đưa kèm câu trả lời khuyến nghị của bạn. Sau đó dừng lại chờ người dùng trả lời trước khi mở vòng tiếp theo.
- **Đặt câu hỏi sao cho trả lời *"yes" / "đồng ý"* đồng nghĩa với chấp nhận câu trả lời khuyến nghị** (không bao giờ để người dùng phải nói "no" mới là đồng ý với phương án tốt nhất).

Định dạng bắt buộc cho mỗi vòng:

```markdown
❓ **Q1** - **<Tiêu đề quyết định>**: <Nội dung ngắn gọn, nêu rõ bối cảnh hoặc lựa chọn cụ thể>

➡️ <Câu trả lời khuyến nghị của bạn + lý do ngắn gọn>

---

❓ **Q2** - **<Tiêu đề quyết định>**: <Nội dung ngắn gọn>

➡️ <Câu trả lời khuyến nghị của bạn + lý do ngắn gọn>
```

## Tách Bạch Sự Thật (Facts) vs Quyết Định (Decisions)

- **Tìm kiếm sự thật (Facts) là việc của Agent, tuyệt đối không hỏi người dùng.** Khi một câu hỏi ở frontier cần xác minh hiện trạng từ mã nguồn, file cấu hình, lịch sử git hay `.agents/library/<domain>/INDEX.md`, hãy tự tra cứu hoặc gọi một **subagent với ngữ cảnh mới tinh (fresh context window)** để tìm ra sự thật rồi mới đặt câu hỏi.
- **Quyết định (Decisions) thuộc về người dùng:** chỉ đưa ra các lựa chọn nghiệp vụ/đánh đổi mà mã nguồn không tự trả lời được.
- Sau mỗi vòng người dùng trả lời, cập nhật lại cây quyết định: các nhánh đã chốt sẽ đẩy frontier tiến ra ngoài và mở khóa câu hỏi phụ thuộc cho vòng kế tiếp. Không nhồi câu hỏi phụ thuộc vào cùng một vòng khi câu hỏi gốc còn mở.

## Điều kiện hoàn tất

Phiên phỏng vấn chỉ kết thúc khi **frontier rỗng**: mọi nhánh quan trọng của cây quyết định đã được đi qua, mọi sự thật đã được kiểm chứng từ codebase, và không còn giả định ngầm nào chưa được nói thành lời. Tuyệt đối không triển khai cho đến khi người dùng xác nhận đã đồng thuận.
