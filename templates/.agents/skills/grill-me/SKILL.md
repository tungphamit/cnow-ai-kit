---
name: grill-me
description: "Phỏng vấn phản biện ngược theo cây quyết định (design-tree frontier) qua popup tương tác kèm lựa chọn Recommended để chốt rõ phương án trước khi code."
---

# Grill-Me — Relentless Design-Tree Interview

Kích hoạt khi yêu cầu còn mơ hồ, thiếu điều kiện biên, hoặc có nhiều phương án kiến trúc/nghiệp vụ cần chốt trước khi triển khai.

## Nguyên Tắc Cốt Lõi
1. **Khảo sát trước khi hỏi**: Tự tra cứu codebase (`codegraph_explore` / đọc file) cho các sự kiện kỹ thuật; chỉ hỏi con người về **quyết định sản phẩm, trade-off và ưu tiên**.
2. **Theo cây quyết định (Frontier Rounds)**: Mỗi vòng chỉ hỏi `1–4` câu độc lập trên cùng 1 nhánh quyết định chưa được chốt; dùng câu trả lời vòng trước để mở vòng sau đến khi không còn nhánh mở.
3. **Giao diện Popup Trực Quan**:
   - Luôn ưu tiên gọi tool popup native (`ask_question` trên Antigravity, `AskUserQuestion` trên Claude Code).
   - Đặt phương án **`(Recommended)`** ở vị trí đầu tiên và diễn đạt ngắn gọn để người dùng dễ chốt nhanh.
   - Chỉ fallback dạng danh sách text có đánh số khi IDE không hỗ trợ popup tool.
4. **Developer Intake — Hỗ trợ Ticket Jira / BA-PM-PO**: Nếu phát hiện thiếu Acceptance Criteria, quyền RBAC, trạng thái lỗi hoặc dữ liệu cũ, tự soạn thêm khối **"Bản nháp câu hỏi `[BLOCKING]` gửi BA/PM/PO"** gọn, dễ copy.
5. **Chốt đầu ra**: Tóm tắt toàn bộ quyết định đã chốt (Scope, Edge Cases, Constraints, Out-of-Scope) rồi mới chuyển sang `write-plan`.
