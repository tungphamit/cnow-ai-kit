---
name: payment-webhook-reliability
description: "Kinh nghiệm xử lý tích hợp Cổng Thanh Toán, Webhook đối tác, Đối soát (Reconcile), Hoàn tiền và Bảo mật giao dịch tài chính đa pháp nhân/tenant (Project-Agnostic)."
---

# Payment, Financial & 3rd-Party Webhook Reliability (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Financial & Webhook Engineering Patterns)_

## 1. Chống Trùng Lặp & Bảo Toàn Trạng Thái Giao Dịch
- **Idempotency Key bắt buộc**: Mọi API khởi tạo thanh toán, hoàn tiền, phát hành chứng từ hoặc nhận webhook đều phải gắn khóa idempotency duy nhất.
- **Atomic State Transition (CAS)**: Khi cập nhật giao dịch sang `SUCCESS`/`PAID`, dùng điều kiện nguyên tử `{ id, status: { $ne: 'SUCCESS' } }` kết hợp Redis Distributed Lock (giải phóng trong `finally`) để chặn IPN, ReturnURL và Cron Reconcile gạch nợ đúp cùng thời điểm.
- **Kiểm Tra Số Tiền Nghiêm Ngặt**: Chuẩn hóa kiểu số dương hữu hạn trước khi cộng/trừ; nếu số tiền thực thu khác số tiền đơn hàng hoặc `<= 0`, cô lập vào trạng thái `AMOUNT_MISMATCH` để đối soát thay vì tự động gạch nợ.
- **Pre-Create Inquiry Guard**: Trước khi tạo phiên thanh toán mới cho đơn đang có phiên trước đó, truy vấn trạng thái thực tế từ cổng đối tác (fail-closed) để ngăn khách hàng bị trừ tiền 2 lần khi IPN về trễ.
- **An Toàn Hoàn Tiền (`REFUND`)**: Tách biệt hoàn toàn luồng `REFUND`/`VOID` khỏi luồng `PAYMENT`, **không bao giờ tự động retry mù** cho yêu cầu hoàn tiền khi chưa xác minh trạng thái tại đối tác.

## 2. Phòng Thủ Đa Pháp Nhân / Đa Tenant & Webhook HMAC
- **Phòng thủ 3 lớp đa tenant/pháp nhân**:
  1. *Khởi tạo giao dịch / QR*: Luôn lấy cấu hình cổng theo pháp nhân/tenant sở hữu **đơn hàng** (không lấy nhầm theo nhân viên thao tác chéo chi nhánh).
  2. *Verify & IPN Callback*: Luôn tra cứu ngược chứng từ gốc và xác minh **tenant/pháp nhân của đơn hàng khớp 100% với tenant của cổng nhận tiền** trước khi chấp nhận giao dịch.
  3. *Audit Log*: Ghi nhật ký có `userId` cho mọi thao tác tạo link/QR thanh toán để truy vết đầy đủ.
- **Xác Thực Chữ Ký Webhook**: Luôn verify HMAC/RSA signature trên **`rawBody` gốc** (chưa parse/re-stringify JSON), kiểm tra timestamp chống replay attack, và trả HTTP `2xx` nhanh sau khi đã đẩy xử lý nặng vào hàng đợi an toàn.
- **Redaction Log**: Che toàn bộ `secret`, `token`, `password`, số thẻ, thông tin nhạy cảm trước khi lưu vào bảng log cổng tích hợp.
- **Xử Lý Đối Soát & Sàn TMĐT**: Khi đồng bộ đơn hàng bên thứ ba, chặn sớm đơn đã hủy/chưa thanh toán đầu luồng, đối chiếu qua mã SKU nội bộ chuẩn (không dựa mù vào mã tạm của đối tác), tách lô (batching) kèm rate-limit delay khi gọi API ngoài.
