---
name: ba-process-modeling-bpmn
role: ba
upstream_source: "IIBA BABOK Process Modeling & deanpeters/Product-Manager-Skills"
description: "Mô hình hóa quy trình nghiệp vụ AS-IS vs TO-BE (Flowchart/Swimlane, State Machine, Sequence Mermaid), rà soát điểm nghẽn, nhánh ngoại lệ/phê duyệt, trạng thái mồ côi và khoảng trống phân quyền trước khi thiết kế kỹ thuật."
---

# BA Business Process Modeling (AS-IS / TO-BE & State Machine)

_Last updated: 2026-12-23 (`v3.1.0` — Chuẩn hóa theo IIBA BABOK & `deanpeters/Product-Manager-Skills`, 100% Project-Agnostic)_

Kỹ năng trực quan hóa và kiểm toán toàn bộ **luồng nghiệp vụ đa tác nhân (Multi-Actor Workflow)** & **vòng đời trạng thái chứng từ (Document State Machine)** để phát hiện lỗ hổng nghiệp vụ trước khi bàn giao cho UI/UX và TechLead.

## 1. Khi nào kích hoạt
- Tính năng có từ $\ge 2$ vai trò / phòng ban / hệ thống tương tác qua lại (VD: Khách hàng ↔ Vận hành ↔ Kế toán ↔ Đối tác bên thứ 3).
- Đối tượng nghiệp vụ có nhiều trạng thái chuyển đổi (Đơn hàng, Phê duyệt, Thanh toán, Khiếu nại, Hoàn tiền, Xuất nhập kho).

## 2. Ba Biểu đồ Chuẩn (Mermaid — Bền vững & Kiểm toán được)
1. **Luồng nghiệp vụ AS-IS vs TO-BE (`flowchart LR` / `TD`)**:
   - Phân tách rõ tác nhân (Swimlane/Subgraph: `User`, `Admin/Ops`, `System`, `External Partner`).
   - Nêu rõ điểm thay đổi giữa quy trình cũ (AS-IS) và quy trình mới (TO-BE), chỉ ra bước nào được tự động hóa và dữ liệu lịch sử đang ở giữa luồng (in-flight records) sẽ xử lý ra sao.
2. **Máy trạng thái (`stateDiagram-v2`)**:
   - Liệt kê 100% trạng thái hợp lệ (`DRAFT`, `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, `COMPLETED`...) và **điều kiện chuyển trạng thái** (Trigger + Guard + Actor có quyền).
3. **Biểu đồ tương tác đồng bộ/bất đồng bộ (`sequenceDiagram`)**:
   - Dùng khi có bước gọi hệ thống ngoài, webhook, hàng đợi nền hoặc cần làm rõ SLA/timeout giữa các bên.

## 3. Checklist 6 Điểm Kiểm toán Lỗ hổng Quy trình (Bắt buộc)
Trước khi chốt mô hình, kiểm tra đủ 6 lỗ hổng phổ biến nhất (nếu thiếu câu trả lời → mở popup `ask_question` / `AskUserQuestion` để chốt):
1. **Trạng thái mồ côi / ngõ cụt (Dead-end States)**: Có trạng thái trung gian nào bị kẹt mãi mãi nếu đối tác không phản hồi hoặc người duyệt nghỉ phép không? (Phải định nghĩa timeout/escalation/cancel).
2. **Nhánh từ chối & quay lui (Rejection / Rework / Rollback)**: Khi bị từ chối ở bước N, chứng từ quay về bước nào, có được sửa gửi lại không, và dữ liệu đã trừ/giữ ở bước N-1 hoàn trả thế nào?
3. **Thao tác đồng thời (Concurrent Actors)**: Nếu 2 người cùng duyệt/hủy 1 bản ghi cùng lúc, ai thắng và người còn lại thấy thông báo gì?
4. **Ranh giới phân quyền (RBAC & Segregation of Duties)**: Người tạo có được tự duyệt không? Vai trò nào được xem, sửa, hủy, xuất dữ liệu?
5. **Audit Trail (Vết kiểm toán)**: Những bước chuyển trạng thái nào bắt buộc lưu `ai làm`, `lúc nào`, `lý do`, `dữ liệu trước/sau`?
6. **Chuyển đổi dữ liệu đang dở dang (In-Flight Migration)**: Các bản ghi cũ tạo trước ngày go-live đang nằm ở trạng thái cũ sẽ đi theo luồng nào?
