---
name: qc-regression-checklist
role: qc
description: "Checklist kiểm thử hồi quy trọng yếu cho luồng nghiệp vụ chính, dữ liệu cũ (legacy) và hiển thị đa thiết bị trước khi release (Project-Agnostic)."
---

# QC Regression Checklist (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Regression Checklist)_

1. Đọc `.agents/workspace/workspace-profile.md` và phạm vi ảnh hưởng trong `<TICKET-ID>-handoff.md` để xác định các module/dịch vụ chịu tác động trực tiếp và gián tiếp.
2. Kiểm tra 5 nhóm hồi quy bắt buộc:
   - **Core User Journeys**: Đăng nhập/xác thực, tạo/sửa/xóa tài nguyên chính, tìm kiếm/lọc/phân trang, luồng thanh toán/giao dịch (nếu có).
   - **Backward Compatibility & Legacy Data**: Bản ghi tạo trước khi deploy vẫn hiển thị, chỉnh sửa và đồng bộ bình thường.
   - **Permissions & Multi-Tenant**: Không rò rỉ dữ liệu giữa vai trò hoặc giữa các tenant/tổ chức.
   - **Web Quality**: Kiểm tra Responsive Desktop/Mobile, không vỡ layout (CLS), không lỗi console/network 4xx/5xx.
   - **Background Jobs & Notifications**: Cron/queue hoạt động bình thường, không bắn trùng thông báo.
