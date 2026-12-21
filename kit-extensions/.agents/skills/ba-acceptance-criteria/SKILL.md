---
name: ba-acceptance-criteria
description: "Viết Acceptance Criteria chuẩn Given-When-Then kèm Edge Cases tài chính, kho vận, khuyến mãi và phân quyền cho ticket Jira Cnow."
upstream_source: "anthropics/skills + BDD/Gherkin Standards"
version: "2.0.0"
role: "ba"
---

# BA Acceptance Criteria & Edge Case Matrix (Cnow)

_Last updated: 2026-12-21 (v2.0.0 — Distilled & Adapted from BDD Standards)_

## 1. Quy chuẩn viết Acceptance Criteria (AC)
Mọi User Story / Jira Ticket (`IO-XXXX`) bắt buộc viết AC theo cấu trúc **Given – When – Then** có mã định danh `AC-01`, `AC-02`... để QC ánh xạ 1-1 sang Test Case:
- **Given**: Trạng thái tiên quyết (vai trò người dùng, trạng thái đơn hàng/tồn kho, thương hiệu Pico/NK).
- **When**: Hành động cụ thể của người dùng hoặc sự kiện hệ thống (webhook, cron job).
- **Then**: Kết quả mong đợi đo đếm được (UI state, trạng thái đơn, thông báo lỗi tiếng Việt cụ thể, log kiểm toán).

## 2. Checklist Edge Cases bắt buộc rà soát cho Cnow
- **Đa thương hiệu**: Hành vi trên Pico vs Nguyễn Kim có khác nhau không?
- **Tài chính & Làm tròn**: Giá trị 0đ, giảm giá vượt tổng đơn, hủy/hoàn tiền một phần, đối soát pháp nhân.
- **Kho vận & Tồn kho**: Hết tồn khi đang checkout, kho cách ly (`HOLD`/`DAMAGED`), đơn đã gán kho thủ công.
- **Phân quyền & Dữ liệu cũ**: Tài khoản thiếu quyền RBAC nhận thông báo gì? Bản ghi cũ trước ngày go-live thiếu trường mới hiển thị fallback ra sao?
