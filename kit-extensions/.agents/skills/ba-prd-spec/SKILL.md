---
name: ba-prd-spec
description: "Phân tích yêu cầu nghiệp vụ, phản biện giả định sản phẩm và soạn thảo PRD chuẩn Cnow (IO-XXXX-prd.md) cho 20 repos Pico và Nguyễn Kim."
upstream_source: "garrytan/gstack (/office-hours) + IIBA/Karl Wiegers"
version: "2.0.0"
role: "ba"
---

# BA PRD & Business Specification (Cnow)

_Last updated: 2026-12-21 (v2.0.0 — Distilled & Adapted from gstack /office-hours + IIBA)_

## 1. Khi nào kích hoạt
- Khi BA/PO cần phân tích tính năng mới, chỉnh sửa luồng nghiệp vụ (OMS, WMS, Thanh toán, Hóa đơn CQT, Sàn TMĐT, CRM, Khuyến mãi) hoặc viết tài liệu đặc tả PRD theo mã Jira `IO-XXXX`.

## 2. Quy trình 3 bước bắt buộc
1. **Phản biện giả định (Assumption Challenge — tinh hoa `/office-hours`)**:
   - Trước khi viết PRD, đặt 3–5 câu hỏi làm rõ: *Bài toán cốt lõi là gì? Áp dụng cho Pico, Nguyễn Kim hay cả hai? Tác động pháp lý/kế toán/tồn kho? Dữ liệu lịch sử cũ xử lý thế nào?*
2. **Định vị Domain & Hệ thống Cnow bị ảnh hưởng**:
   - Liệt kê rõ các hệ thống chạm tới: `ecom-admin` (Admin), Storefront (`cnow-web` / `ecom-*-web` / `nk-*-web`), và các domain backend (`ecom-ecommerce`, `ecom-finance`, `ecom-inventory`, `ecom-invoice`, `ecom-market`, `ecom-marketing`, `ecom-iam`, `ecom-catalog`).
3. **Xuất tài liệu theo chuẩn Artifact `IO-XXXX-prd.md`**:
   - Dùng template `.agents/artifacts/io-prd-template.md`.
   - Bắt buộc có: Bối cảnh & Mục tiêu (KPI), Phạm vi In-Scope / Out-of-Scope, Luồng chính & Luồng ngoại lệ (Mermaid flowchart), Quy tắc nghiệp vụ (BR-01..BR-N), Bảng quyền hạn RBAC theo vai trò, và Acceptance Criteria chuẩn `Given-When-Then`.

## 3. Ràng buộc chất lượng Cnow
- Không dùng thuật ngữ mơ hồ ("xử lý nhanh", "hiển thị đẹp") — mọi yêu cầu phải đo lường được.
- Phân biệt rõ phạm vi đa thương hiệu (**Pico** vs **Nguyễn Kim**) và đa pháp nhân nếu liên quan hóa đơn/thanh toán.
- Đảm bảo UI/UX, TechLead và QC đọc `IO-XXXX-prd.md` có thể làm tiếp ngay không cần hỏi lại các luồng cơ bản.
