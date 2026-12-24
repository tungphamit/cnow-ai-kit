---
name: planning-with-files
description: "Quản lý trạng thái kế hoạch bền vững trên đĩa (task_plan.md, findings.md, progress.md) cho tác vụ nghiên cứu hoặc triển khai dài nhiều bước."
---

# Planning with Files (Persistent Disk State)

Kích hoạt cho tác vụ phức tạp cần $\ge 5$ bước hoặc nhiều phiên làm việc để chống **context rot** khi hội thoại dài.

## 3 File Trạng Thái Tối Giản (tạo trong `docs/plans/<ticket-id>/`)
1. **`task_plan.md`**: Mục tiêu, danh sách bước (checkbox), phạm vi repo/file, tiêu chí hoàn thành (Definition of Done).
2. **`findings.md`**: Bằng chứng khảo sát codebase, quyết định thiết kế đã chốt, rủi ro & edge cases.
3. **`progress.md`**: Nhật ký từng bước đã hoàn thành, lệnh kiểm chứng đã chạy + kết quả (pass/fail), việc cần làm tiếp nếu tạm dừng.

## Quy Tắc Vận Hành
- Đọc lại `task_plan.md` trước khi chuyển pha lớn để tránh trượt mục tiêu.
- Ghi ngắn gọn bằng gạch đầu dòng và đường dẫn file cụ thể — không chép nguyên văn log dài hay code thừa.
- Không lưu mật khẩu, API token hay dữ liệu nhạy cảm vào các file plan.
