---
name: grill-me
description: "Phiên phỏng vấn ngược bắt buộc (relentless design-tree interview) bằng popup tương tác cho mọi vai trò — đặc biệt hỗ trợ Developer bóc tách yêu cầu từ Jira/message BA-PM-PO, tách câu hỏi kỹ thuật (popup Dev) và bản nháp câu hỏi nghiệp vụ gửi BA/PM/PO trước khi lập kế hoạch."
---

# Grill Me — Phỏng Vấn Ngược Bắt Buộc (Interactive Popup + Developer Intake)

_Last updated: 2026-12-23 (`v3.1.1` — Project-Agnostic Mandatory Grilling + Developer Jira/BA-PM-PO Clarification Mode)_

Đọc và tuân thủ `.agents/skills/grilling/SKILL.md`:

## 1. Tra cứu sự thật trước khi hỏi (`Zero Fact Questions`)
- Kiểm tra `.agents/workspace/workspace-profile.md` (nếu chưa có, chạy `.agents/skills/workspace-onboarding/SKILL.md` xin quyền quét trước).
- Đọc mã nguồn liên quan, `.agents/library/<domain>/INDEX.md` và `.agents/artifacts/anti-patterns.md` để nắm sẵn schema, API, UI và các bài học đã biết — **tuyệt đối không hỏi người dùng hay BA/PM/PO những sự thật có thể đọc ngay từ code**.
- Khi cần xác minh sâu trên nhiều module/repo, gọi subagent trong **fresh context window**.

## 2. Chế độ Developer Intake — Khi nhận Ticket Jira hoặc Message từ BA / PM / PO
Khi Developer dán vào nội dung Jira, mô tả ngắn hoặc tin nhắn chat từ BA/PM/PO (chưa có PRD đầy đủ hoặc còn khoảng trống):
1. **Soi nhanh 6 điểm mù thường thiếu** sau khi đã đối chiếu với code hiện tại:
   - *Phạm vi & Non-Goals*: Áp dụng cho màn hình/kênh/tenant/vai trò nào? Cái gì cố tình KHÔNG đổi?
   - *Biên & Ngoại lệ (Edge Cases)*: Dữ liệu rỗng/âm/trùng lặp/vượt ngưỡng, hủy giữa chừng, thao tác đồng thời?
   - *Phân quyền (RBAC)*: Vai trò nào được xem/tạo/sửa/duyệt/xuất?
   - *Dữ liệu cũ & Tương thích ngược*: Bản ghi cũ (in-flight/legacy) hiển thị hay migrate thế nào? Client cũ có bị vỡ contract API không?
   - *5 trạng thái UI* (nếu có FE): Empty, Loading, Error message cụ thể, Disabled/Read-only?
   - *Tác động liên hệ thống*: Có bắn webhook/queue/email/audit log hay cập nhật báo cáo liên quan không?
2. **Tách rạch ròi 2 đầu ra (không trộn lẫn câu hỏi kỹ thuật vào câu hỏi nghiệp vụ)**:
   - **Đầu ra A — Popup hỏi trực tiếp Developer (`ask_question` / `AskUserQuestion`)**: Chỉ hỏi các **quyết định kỹ thuật / thiết kế** mà Developer có quyền chốt (chọn phương án kiến trúc *Design It Twice*, phạm vi file, chiến lược tương thích ngược, có cần tách PR hay không) — luôn gắn `(Recommended)` ở đầu.
   - **Đầu ra B — Bản nháp Câu hỏi Nghiệp vụ gửi ngược lại cho BA / PM / PO** *(copy-paste thẳng lên Jira comment hoặc Slack/Teams/Zalo)*:
     - Đánh số gọn gàng (`Q1`, `Q2`...), gắn nhãn **`[BLOCKING]`** (phải chốt mới code được) hoặc **`[NON-BLOCKING]`** (có thể tạm theo đề xuất).
     - Mỗi câu nêu ngắn gọn *ngữ cảnh thực tế đọc từ hệ thống* + **2–3 lựa chọn rõ ràng kèm `(Đề xuất)`** để BA/PM/PO chỉ cần chọn nhanh (VD: *"Chọn A hay B?"*) thay vì phải viết lại cả đoạn dài.

## 3. Phỏng vấn ngược theo Frontier & Chốt Kế hoạch (`<HARD-GATE>`)
- **Cấm tự suy diễn viết code** khi còn bất kỳ câu hỏi `[BLOCKING]` nào chưa được xác nhận.
- Khi **frontier rỗng** (Developer đã chốt kỹ thuật & BA/PM/PO đã xác nhận nghiệp vụ), tóm tắt bảng quyết định đã chốt rồi chuyển sang `.agents/skills/write-plan/SKILL.md` để lập kế hoạch triển khai đầy đủ trước khi viết code.
