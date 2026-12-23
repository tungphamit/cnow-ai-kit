---
name: qa-bug-triage-report
role: qc
upstream_source: "petrkindlmann/qa-skills (ai-bug-triage & bug-reproduction) & garrytan/gstack"
description: "Phân loại độ nghiêm trọng bug (P0-P3), chuẩn hóa log để gom nhóm trùng lặp (deterministic fingerprint) và lập Bug Report tối giản có bằng chứng tái hiện rõ ràng cho Developer."
---

# QA Bug Triage & Reproducible Bug Report

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `petrkindlmann/qa-skills` & `garrytan/gstack`, 100% Project-Agnostic)_

Kỹ năng phân loại lỗi từ CI logs, phiên kiểm thử hoặc phản hồi người dùng, khử trùng lặp chính xác và lập **Bug Report** đủ sắc nét để Developer tái hiện được trong lần thử đầu tiên.

## 1. Quy trình Triage 5 Bước (Deterministic First, Analysis Second)
1. **Chuẩn hóa Log (Normalize)**: Loại bỏ nhiễu động (timestamp, PID, ephemeral port, UUID/requestId ngẫu nhiên, mã màu ANSI) trước khi so sánh lỗi.
2. **Tạo dấu vân tay lỗi (Stable Fingerprint)**: Neo vào các yếu tố ổn định: `Loại Exception` + `Top 3 stack frames thuộc mã nguồn dự án` + `Endpoint / Route / Tên test` + `Mẫu thông điệp lỗi`. Dùng dấu vân tay này để phát hiện bug trùng lặp thay vì đoán bằng mắt.
3. **Phân biệt Triệu chứng vs Nguyên nhân & Nhóm lỗi**:
   - **Product Defect**: Sai logic nghiệp vụ, hỏng hợp đồng API/UI, crash.
   - **Test / Flaky Defect**: Locator vỡ, thiếu wait, rò rỉ dữ liệu giữa các test.
   - **Environment / Infra**: Hết kết nối DB/Redis, thiếu biến môi trường, dịch vụ đối tác timeout.
4. **Đánh giá Mức độ Nghiêm trọng (Severity Matrix)**:
   - **P0 — Blocker / Critical**: Sập hệ thống, mất/sai lệch dữ liệu tài chính/kho, lỗ hổng bảo mật nghiêm trọng (IDOR/Auth bypass), hỏng luồng tạo doanh thu cốt lõi không có workaround.
   - **P1 — High**: Hỏng chức năng chính của ticket, sai AC cốt lõi, lỗi không có workaround chấp nhận được.
   - **P2 — Medium**: Lỗi ở nhánh phụ/edge case, có workaround hợp lý, lỗi UX/responsive ảnh hưởng trải nghiệm.
   - **P3 — Low / Cosmetic**: Chính tả, lệch khoảng cách nhỏ, cải tiến hiển thị không ảnh hưởng nghiệp vụ.
5. **Xác nhận con người trước hành động phá hủy**: Không tự động đóng (close) ticket nghi trùng lặp nếu chưa đối chiếu rõ nguyên nhân gốc và có xác nhận của QA/Owner.

## 2. Mẫu Bug Report Chuẩn Bàn Giao Cho Developer
Mọi Bug Report xuất ra bắt buộc đủ 7 mục ngắn gọn (cấm viết mơ hồ kiểu *"trang bị lỗi"*, *"bấm không ăn"*):

```markdown
### [P0/P1/P2/P3] <Tóm tắt ngắn: Hành động + Lỗi xảy ra + Ngữ cảnh>
- **Môi trường**: <Local/Staging/Prod> · **Branch/Commit**: `<sha>` · **Browser/Device**: <nếu là UI>
- **Tỷ lệ tái hiện**: `Always (3/3)` | `Intermittent (x/y)`
- **Tiền điều kiện (Preconditions)**: Vai trò tài khoản, trạng thái dữ liệu ban đầu.
- **Bước tái hiện tối giản (Minimal Repro Steps)**:
  1. ...
  2. ...
- **Kết quả kỳ vọng (Expected)** *(trích AC/BR nếu có)*: ...
- **Kết quả thực tế (Actual)**: ...
- **Bằng chứng xác thực (Evidence)**:
  - HTTP Request/Response (đã che token/secret), Console error, Stack trace, Screenshot/Trace path.
- **Đánh giá tác động & Giả thuyết ban đầu (Suspected Area)**: Module/file/API nghi ngờ (nếu đã truy vết).
```
