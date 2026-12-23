---
name: grilling
description: "Phỏng vấn phản biện theo cây quyết định (design tree & frontier) bằng popup tương tác (ask_question / AskUserQuestion) kèm lựa chọn Recommended để làm rõ yêu cầu, điều kiện biên và phương án kiến trúc."
---

# Grilling — Phỏng Vấn Phản Biện Theo Design Tree (Interactive Popup + Frontier Rounds)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Interactive Popup Grilling)_

Phỏng vấn người dùng đến khi đạt được sự thấu hiểu chung tuyệt đối. Mô hình hóa toàn bộ vấn đề thành một **cây quyết định (design tree)**: mỗi quyết định mở ra các nhánh quyết định phụ thuộc phía sau.

## Giao diện hỏi đáp trực quan (Bắt buộc ưu tiên)
1. **Ưu tiên Native Interactive Popup Tool** khi IDE hỗ trợ:
   - **Gemini Antigravity**: gọi tool **`ask_question`** với mảng `questions` (mỗi câu ngắn gọn, đặt phương án khuyến nghị ở đầu với tiền tố **`(Recommended)`**, không tự đánh số, không tự thêm "Other").
   - **Claude Code**: gọi tool **`AskUserQuestion`** với lựa chọn khuyến nghị đứng đầu.
   - Gom toàn bộ câu hỏi độc lập của **cùng frontier** vào 1 lần gọi popup (2–5 câu) để người dùng chọn nhanh.
2. **Fallback văn bản** *(chỉ dùng khi IDE không có popup tool hoặc câu hỏi mở hoàn toàn)*: đặt câu hỏi sao cho trả lời *"yes/đồng ý"* là chấp nhận khuyến nghị (`❓ Q1 ... ➡️ ...`, ngăn cách `---`).

## Tách Bạch Sự Thật (Facts) vs Quyết Định (Decisions)
- **Tra cứu sự thật (Facts) là việc của Agent**: tự đọc mã nguồn, `.agents/workspace/workspace-profile.md` và `.agents/library/<domain>/INDEX.md` (hoặc dùng subagent trong **fresh context window**), tuyệt đối không hỏi người dùng điều code đã trả lời.
- **Quyết định (Decisions) thuộc về người dùng**: chỉ đưa lên popup các lựa chọn nghiệp vụ, phạm vi và đánh đổi kỹ thuật.
- Lặp lại từng vòng frontier sau khi cập nhật cây quyết định cho tới khi **frontier rỗng**. Không triển khai trước khi người dùng xác nhận đồng thuận.
