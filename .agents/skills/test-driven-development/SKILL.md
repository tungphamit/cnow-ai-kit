---
name: test-driven-development
description: "Master Skill Kiểm Thử Mã Nguồn Cnow: Kết hợp giữa kỷ luật TDD (Red-Green-Refactor, The Iron Law) và Ma trận Giả định Lỗi Biên & Tranh Chấp (Unhappy Path, Edge Cases, Webhook HMAC, Stockout Concurrency, Worker Poison Pill, Version Dedup) kèm bộ dữ liệu giả lập và simulation scripts."
---

# Kiểm Thử Phát Triển Hướng Kiểm Thử & Giả Lập Lỗi Biên (TDD & Unhappy Path Master Skill)

_Last updated: 2026-10-08 (v3 — Hợp Nhất Toàn Bộ Chu Trình: TDD Red-Green-Refactor & Ma Trận Giả Lập Lỗi Unhappy Path Cnow)_

Kỹ năng này xác lập tiêu chuẩn kiểm thử bắt buộc cho mọi tính năng mới, tái cấu trúc (refactor) và sửa lỗi (bug-fix) trong hệ sinh thái Cnow: Viết test trước, quan sát test fail, viết code tối thiểu để pass, và giả lập toàn diện các kịch bản lỗi biên trước khi bàn giao.

---

## 1. Nguyên Tắc Cốt Lõi & Chu Trình TDD (The Iron Law)

```
THE IRON LAW:
KHÔNG VIẾT BẤT KỲ MÃ NGUỒN PRODUCTION NÀO KHI CHƯA CÓ TEST THẤT BẠI TRƯỚC ĐÓ
```

### 1.1. Chu Trình Đỏ - Xanh - Refactor (Red-Green-Refactor)

```
[RED: Viết Test Failing] ──> [Xác nhận Fail đúng lý do] ──> [GREEN: Viết Code Tối Thiểu]
           ▲                                                              │
           │                                                              ▼
           └──────── [REFACTOR: Tối ưu sạch sẽ] ◄──── [Xác nhận Test Toàn Bộ Đều Xanh]
```

1. **RED (Viết Test Thất Bại)**:
   - Viết 1 test tối thiểu phản ánh đúng hành vi mong muốn.
   - Chạy lệnh test (`npm test path/to/test.spec.ts`) và **BẮT BUỘC quan sát test fail** vì tính năng chưa có (không phải do lỗi cú pháp/typo).
2. **GREEN (Viết Code Tối Thiểu)**:
   - Viết lượng code đơn giản nhất vừa đủ để test pass. Không thêm thắt tính năng ngoài phạm vi (chống Over-engineering, YAGNI).
   - Chạy lại test và quan sát toàn bộ xanh hoàn toàn.
3. **REFACTOR (Dọn Dẹp & Chuẩn Hóa)**:
   - Loại bỏ trùng lặp (DRY), cải thiện tên biến/hàm, trích xuất helper functions. Giữ test luôn xanh trong suốt quá trình refactor.

---

## 2. Ma Trận Giả Định Lỗi Biên Theo Domain (Unhappy Path Matrix & Mock Payloads)

Khi triển khai các nghiệp vụ quan trọng trong Cnow, Agent bắt buộc phải đối chiếu và viết test/simulation cho các kịch bản lỗi sau:

### Domain A: Sàn TMĐT (`ecom-market`, `core`)
1. **Chữ ký Webhook HMAC Bị Giả Mạo**:
   - *Bối cảnh*: Kẻ tấn công hoặc sàn gửi header signature không khớp.
   - *Kỳ vọng*: Từ chối ngay lập tức HTTP **401 Unauthorized**, ghi log cảnh báo bảo mật, tuyệt đối không publish message vào RabbitMQ hay ghi DB.
2. **Ghi Đè Địa Chỉ Ẩn (`***`) Từ Webhook**:
   - *Bối cảnh*: Sàn Shopee/Lazada che dấu PII khách hàng bằng `***`.
   - *Kỳ vọng*: Phát hiện ký tự `***`, giữ nguyên địa chỉ hợp lệ cũ trong cơ sở dữ liệu, không ghi đè dấu sao lên địa chỉ giao hàng.
3. **Bắn Webhook Trùng Lặp Tức Thời (Race Condition)**:
   - *Bối cảnh*: Hai request webhook cùng `order_sn` gửi tới cách nhau 10ms.
   - *Kỳ vọng*: Idempotency key hoặc Unique Index chặn bản ghi thứ hai; request thứ hai trả về HTTP 200 mà không gây tác dụng phụ lặp lại (không trừ tồn kho 2 lần).

### Domain B: Kho Vận WMS & GHTK (`ecom-inventory`, `ecom-warehouse-*`)
1. **Đồng Bộ COD Khi Tiền COD Không Đổi**:
   - *Bối cảnh*: Đơn hàng cập nhật trạng thái nhưng số tiền COD thực tế (`totalAmount - paidAmount`) bằng snapshot `codAmount`.
   - *Kỳ vọng*: Bỏ qua (Skip) lệnh gọi API sang GHTK để tránh chạm rate limit.
2. **Tranh Chấp Tồn Kho Cận Biên (Stockout Concurrency)**:
   - *Bối cảnh*: Tồn kho chỉ còn 1 sản phẩm, 2 đơn hàng thanh toán cùng lúc ở miligiây $t_0$ và $t_0 + 2ms$.
   - *Kỳ vọng*: Đơn 1 trừ tồn thành công (tồn về 0); Đơn 2 nhận lỗi `INSUFFICIENT_STOCK` và kích hoạt hoàn tiền/hủy đơn. Tồn kho tuyệt đối không bị âm (`quantity >= 0`).
3. **Quét Trùng Mã Barcode / IMEI Đã Xuất**:
   - *Bối cảnh*: Nhân viên kho quét lại mã IMEI đã có trạng thái `EXPORTED`.
   - *Kỳ vọng*: Báo lỗi ngay lập tức `IMEI_ALREADY_EXPORTED`, phát cảnh báo rung haptic/âm thanh trên WMS Mobile.

### Domain C: Hàng Đợi RabbitMQ & Worker (`ecom-worker`, `core`)
1. **Job Bị Crash Hoặc OOM Giữa Chừng**:
   - *Bối cảnh*: Xử lý file báo cáo 500.000 dòng khiến tiến trình bị kill.
   - *Kỳ vọng*: Khóa phân tán Redis `lock:export:<id>` tự giải phóng sau TTL (300-600s). Job quét trạng thái nền chuyển trạng thái sang `FAILED`.
2. **Message Sai Cấu Trúc / Poison Pill**:
   - *Bối cảnh*: Message thiếu trường bắt buộc hoặc sai kiểu dữ liệu.
   - *Kỳ vọng*: Consumer bọc trong `try/catch`, bắt lỗi validation, gửi sang DLQ hoặc Reject, không requeue vô hạn gây bão CPU.

### Domain D: Cơ Sở Dữ Liệu Mongoose 7 & Version Subscriber
1. **Bão Cập Nhật Version Liên Tiếp (<1000ms)**:
   - *Bối cảnh*: Nhiều thao tác sửa đổi đơn hàng bởi cùng 1 nhân viên trong vòng 300ms.
   - *Kỳ vọng*: Cơ chế Dedup & Collapse gộp chung vào 1 bản ghi version cuối (`updateOne`) thay vì tạo nhiều bản ghi rác.
2. **Chuỗi Tìm Kiếm Ký Tự Đặc Biệt (Regex Injection)**:
   - *Bối cảnh*: Người dùng tìm kiếm chuỗi chứa `.*+?^${}()|[\]\\`.
   - *Kỳ vọng*: Bọc qua `escapeRegex`, dùng `{ $regex: '^' + escapeRegex(val), $options: 'i' }`, không bị crash Regex SyntaxError và tránh `COLLSCAN`.

---

## 3. Quy Trình 4 Bước Viết Script Giả Lập Lỗi (Simulation Workflow)

Khi sửa lỗi logic phức tạp hoặc nghiệp vụ rủi ro cao:
```
[1. Phân Tích Kịch Bản Lỗi] ──> [2. Tạo Mock Payload] ──> [3. Viết Simulation Script] ──> [4. Đối Soát Kết Quả]
```
1. **Bước 1**: Xác định các điểm có thể đứt gãy (timeout, null data, concurrency, token expire).
2. **Bước 2**: Tạo mock payload chứa giá trị biên (`null`, chuỗi rỗng `""`, số âm, dấu `***`, ký tự đặc biệt).
3. **Bước 3**: Viết script kiểm thử độc lập trong `scratch/test-simulations/<task-slug>.ts` sử dụng `Promise.allSettled` để mô phỏng tranh chấp.
4. **Bước 4**: Đối soát cơ sở dữ liệu và đính kèm bằng chứng pass vào báo cáo bàn giao.

---

## 4. Verification Checklist Trước Khi Hoàn Tất

- [ ] Mọi hàm/phương thức mới đều có unit test tương ứng.
- [ ] Đã chứng kiến test fail trước khi viết code triển khai.
- [ ] Đã bao phủ cả Happy-path (thành công) và Unhappy-path (lỗi biên, race condition).
- [ ] Toàn bộ test suite chạy pass sạch sẽ (0 failures).
- [ ] Không sử dụng test-only methods trong production class.
