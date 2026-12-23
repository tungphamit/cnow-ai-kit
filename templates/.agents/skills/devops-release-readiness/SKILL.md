---
name: devops-release-readiness
role: devops
description: "Lập Release & Rollback Runbook (SDD Gate 6): thứ tự triển khai đa service, biến môi trường, DB migration zero-downtime, smoke test sau deploy và kế hoạch rollback (Project-Agnostic)."
---

# DevOps Release Readiness & Rollback Runbook (SDD Gate 6 — Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Release Readiness)_

1. Đọc `.agents/workspace/workspace-profile.md`, `<TICKET-ID>-handoff.md` và `<TICKET-ID>-qa-report.md` để xác nhận toàn bộ cổng trước đã PASS.
2. Lập tài liệu theo `.agents/artifacts/spec-release-runbook-template.md` tại `docs/specs/<TICKET-ID>/<TICKET-ID>-release-runbook.md`:
   - **Thứ tự deploy chuẩn**: Shared package/contract & DB migration tương thích ngược $\rightarrow$ Backend/Workers $\rightarrow$ Frontend/Clients.
   - **Biến môi trường & Secrets**: Liệt kê tên biến mới/thay đổi và nơi cấu hình (không ghi giá trị bí mật).
   - **Kịch bản Smoke Test & Monitoring**: Endpoint kiểm tra sau deploy, ngưỡng cảnh báo error rate / latency / queue DLQ.
   - **Kế hoạch Rollback**: Các bước hạ phiên bản an toàn và lưu ý tương thích dữ liệu nếu cần quay lui.
