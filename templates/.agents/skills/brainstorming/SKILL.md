---
name: brainstorming
description: "Bắt buộc dùng trước mọi tác vụ sáng tạo, thiết kế tính năng mới hoặc thay đổi hành vi trên Cnow — hỏi ít hơn, hỗ trợ đường tắt cho sửa nhỏ (Small Fix Fast-Path) và đối chiếu Harness² Experience Library."
upstream_source: "obra/superpowers@v7.1.0 (522986d)"
version: "7.1.0-cnow"
---

# Brainstorming & Thiết Kế Nhanh (Cnow Edition — v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Đánh giá Nhanh Trước Khi Hỏi (Cải tiến v7.1.0)
Trước khi phản hồi, tự kiểm tra mức độ rõ ràng của yêu cầu:
- **Tác vụ rõ 100% ("đổi màu nút / sửa nhãn text")**: Thực hiện ngay và báo lại thay đổi, không mở quy trình brainstorm rườm rà.
- **Sửa nhỏ gọn trong 1 tin nhắn (Small Fix Fast-Path)**: Nếu toàn bộ thay đổi gói gọn trong 1 tin nhắn, trình bày thẳng đoạn sửa dự kiến + lý do và xin duyệt. Khi người dùng đồng ý → làm ngay theo TDD, **không cần tạo design doc hay plan dài dòng**.
- **Tính năng mới / chạm nhiều repo Cnow / còn điểm mở**: Đi vào quy trình brainstorm chuẩn dưới đây.

## 2. Đọc Code & Experience Library Trước Khi Hỏi (Look Before You Ask)
- Luôn khảo sát codebase (`grep_search` + đọc lát cắt 50–100 dòng) và tra `.agents/library/<domain>/INDEX.md` trước khi đặt câu hỏi.
- **Cấm hỏi lại** những điều codebase, `IO-XXXX-prd.md` hoặc ngữ cảnh trước đó đã trả lời sẵn.

## 3. Phản hồi Đầu tiên (Gọn ~200 từ)
1. **Nhắc lại ngắn gọn** yêu cầu bằng lời của bạn + những gì đã phát hiện trong codebase Cnow (repos bị ảnh hưởng trong 20 repos, luồng `UI → API → Service → Queue → DB`).
2. **Hỏi ít hơn, trúng hơn**: Chỉ hỏi 1–2 câu quyết định làm thay đổi thiết kế nhất (ưu tiên trắc nghiệm kèm phương án khuyến nghị).
3. **Cách kết thúc tùy cách kích hoạt (v7.1.0)**:
   - Nếu người dùng **chủ động gọi `/brainstorm`**: Dừng lại ở câu hỏi để trao đổi sâu.
   - Nếu bạn **tự động kích hoạt**: Ghép câu hỏi kèm luôn **đề xuất thiết kế ngắn** (*"Nếu triển khai ngay theo phương án tối ưu, tôi đề xuất..."*) để người dùng có thể duyệt ngay ở lượt đầu!

## 4. Quy trình Chuẩn Cho Tính Năng Lớn
1. Đề xuất **2 phương án kiến trúc (Design It Twice)** + **Trade-off Matrix** (phân tách chiều `INV` và `DOM`).
2. Lưu tài liệu thiết kế đã duyệt vào `docs/plans/YYYY-MM-DD-<topic>-design.md` (hoặc `IO-XXXX-plan.md`).
3. Xin xác nhận của người dùng → chuyển sang skill `write-plan`.
4. **An toàn Git**: Khi commit tài liệu thiết kế (chỉ khi user đồng ý), luôn chỉ định đúng đường dẫn file, không làm ảnh hưởng các file staged khác.
