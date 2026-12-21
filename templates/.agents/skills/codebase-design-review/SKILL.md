---
name: codebase-design-review
description: "Master Skill Đánh Giá & Quản Trị Kiến Trúc Codebase Cnow: Thiết kế đa phương án (Design It Twice & Trade-off Matrix), đào sâu kịch bản rủi ro biên (Deepening), lập hồ sơ quyết định kiến trúc (ADR & CONTEXT.md), và kiểm soát ranh giới tĩnh (Dependency Cruiser, chống circular dependencies & chống cross-domain DB writes)."
---

# Đánh Giá, Thiết Kế & Quản Trị Kiến Trúc Codebase (Codebase Architecture & Design Review Master Skill)

_Last updated: 2026-11-14 (v3 — Chuẩn Hóa Design It Twice, Deepening, Domain ADR, Module Boundary Guard & Minimal File Footprint)_

Kỹ năng này xác lập tiêu chuẩn thiết kế kiến trúc, ghi chép quyết định kỹ thuật (ADR) và bảo vệ ranh giới module (giữ phạm vi thay đổi file tối thiểu, không tự ý chẻ nhỏ file đang ổn định) trong toàn bộ 20 repositories của hệ sinh thái Cnow.

---

## 1. Nguyên Tắc Cốt Lõi: "Design It Twice" (Thiết Kế Hai Phương Án Độc Lập)

AI Agent thường có xu hướng chọn ngay giải pháp đầu tiên xuất hiện trong đầu (thường là vá lỗi cục bộ hoặc thêm cờ `if/else`). Kỹ năng này bắt buộc Agent phải:

1. **Phác thảo độc lập ít nhất 2 phương án kiến trúc**:
   - **Phương án A (Giải pháp Trực diện / Đồng bộ / Cục bộ)**: Tốc độ triển khai nhanh, ít file thay đổi.
   - **Phương án B (Giải pháp Kiến trúc Sạch / Hướng sự kiện / Decoupled)**: Mở rộng tốt, an toàn concurrency, cô lập domain tuyệt đối.
2. **Lập Bảng Ma Trận Đánh Đổi (Trade-off Matrix)**:

| Tiêu chí | Phương án A | Phương án B | Nhận xét Tech Lead |
| :--- | :--- | :--- | :--- |
| **Độ phức tạp mã nguồn** | Thấp / Trung bình | Trung bình / Cao | ... |
| **Ảnh hưởng DB / RAM** | Rủi ro tải MongoDB | Tối ưu qua MQ / Cache | ... |
| **Rủi ro Concurrency** | Race condition nếu thiếu lock | Khóa phân tán Redis an toàn | ... |
| **Tính tương thích ngược** | Dễ giữ fallback DTO | Cần migration / enrich payload | ... |
| **Khả năng Rollback** | Nhanh | Cần script hoàn tác | ... |

3. **Chốt lựa chọn kèm lý do kỹ thuật (Why)** trong `implementation_plan.md`.

---

## 2. Quy Trình "Deepening" (Đào Sâu 4 Kịch Bản Thất Bại Rủi Ro Biên)

Trước khi viết code, Agent bắt buộc phải phân tích 4 kịch bản thất bại (*Failure Modes*):
1. **Mạng timeout & Retry bão hòa**:
   - Khi gọi API đối tác (Shopee, Lazada, TikTok, GHTK, Odoo) bị timeout, consumer có retry vô tận làm nghẽn hàng đợi không? Đã áp dụng Circuit Breaker chưa?
2. **Race condition khi gửi đồng thời**:
   - Cùng 1 đơn hàng nhận 2 webhook trong 10ms, hệ thống có bị nhân đôi tiền COD hoặc trừ tồn kho 2 lần không? Đã bọc khóa Redis `SET NX PX` với `finally { await releaseLock(); }` chưa?
3. **Tính nhất quán trên MongoDB Standalone Node**:
   - Nếu ghi document chính thành công nhưng document phụ lỗi, luồng xử lý có bị treo trạng thái dở dang không? Đã có cơ chế compensation hoặc log đối soát chưa?
4. **Trường dữ liệu rỗng (Null / Undefined Safety)**:
   - Dữ liệu cũ thiếu trường, code có crash `Cannot read properties of undefined` không? Đã có fallback `(item as any).erpSku || (item as any).sku` chưa?

---

## 3. Ngôn Ngữ Chung (Ubiquitous Language) & Hồ Sơ Quyết Định Kiến Trúc (ADR)

### 3.1. Ngôn Ngữ Chung Qua `CONTEXT.md`
Mỗi domain lớn (Kho bãi, Đơn hàng, Sàn TMĐT, Hóa đơn) duy trì một file `CONTEXT.md` (tham chiếu mẫu `docs/architecture/templates/CONTEXT-TEMPLATE.md`):
- **Triệt tiêu hiểu lầm**: Phân định rõ giữa Chi nhánh Bán hàng (`saleRegion.saleBranchCode`) và Chi nhánh Kho (`warehouse.branchCode`).
- **Tiết kiệm Token Context**: Dễ dàng trích dẫn thay vì giải thích dài dòng.

### 3.2. Hồ Sơ Quyết Định Kiến Trúc (Architecture Decision Record - ADR)
Mỗi thay đổi cấu trúc dữ liệu hoặc giải pháp lớn, Agent lưu trữ 1 file tại `docs/architecture/adr/ADR-XXXX-<slug>.md` với 5 phần bắt buộc:
1. **Bối cảnh & Vấn đề**: Tại sao phải thực hiện?
2. **Các phương án đã cân nhắc**: Trình bày kết quả từ *Design It Twice* (so sánh ít nhất 2 phương án).
3. **Quyết định đưa ra**: Phương án được chọn và chi tiết kỹ thuật.
4. **Hệ quả & Đánh đổi**: Được gì, mất gì, rủi ro tồn dư là gì?
5. **Kế hoạch xác thực & Rollback**: Cách kiểm thử và kế hoạch khôi phục khi có sự cố.

---

## 4. Kiểm Soát Ranh Giới Module & Phụ Thuộc Tĩnh (Module Boundary Guard)

Sử dụng công cụ phân tích tĩnh Dependency Cruiser để ngăn chặn rò rỉ kiến trúc:

### 4.1. Ba Ranh Giới Bắt Buộc Kiểm Soát
1. **Chống Circular Dependencies (Vòng lặp phụ thuộc)**:
   - Module A import Module B và Module B import ngược lại Module A $\rightarrow$ Ngăn chặn crash NestJS DI container lúc khởi động.
2. **Chống Vi Phạm Ranh Giới DB Microservice (Zero Cross-Domain Write)**:
   - Phát hiện các lệnh `import { *Repository } from 'core/src/infrastructure/<domain-khác>'`.
   - Nếu là GHI chéo $\rightarrow$ Chặn ngay lập tức (FAIL build); Nếu là ĐỌC chéo chuyển tiếp $\rightarrow$ Bắt buộc tuân thủ 4 hàng rào bảo vệ và gắn cờ `@transitional-read-only`.
3. **Chống Deep Imports**:
   - Cấm import sâu vào các file nội bộ private; bắt buộc import qua public barrel file `index.ts`.

### 4.2. Lệnh Quét Nhanh Bằng npx (Không Cần Cài Đặt Thêm Thư Viện)
```bash
# Quét kiểm tra circular dependency trong một repo cụ thể (ví dụ ecom-inventory)
npx depcruise --config .agents/skills/codebase-design-review/dependency-cruiser.config.cjs ecom-inventory/src

# Xuất báo cáo lỗi trực quan dạng text
npx depcruise --config .agents/skills/codebase-design-review/dependency-cruiser.config.cjs core/src --output-type err
```

---

## 5. Checklist Kiểm Định Trước Khi Viết Code

- [ ] Đã phác thảo ít nhất 2 phương án kiến trúc độc lập kèm Trade-off Matrix?
- [ ] Đã đào sâu 4 kịch bản thất bại (timeout, concurrency, standalone node, null data)?
- [ ] Đã cập nhật Ubiquitous Language (`CONTEXT.md`) hoặc lập hồ sơ ADR nếu là quyết định lớn?
- [ ] Tuyệt đối không đưa thêm hành vi GHI DB chéo domain (`Zero Cross-Domain Write`)?
- [ ] Đã giữ phạm vi thay đổi file tối thiểu (*Minimal File Footprint*), không tự ý tách nhỏ file đang ổn định làm phình diff?
- [ ] Đã chạy kiểm tra phụ thuộc tĩnh không tạo circular dependencies?
