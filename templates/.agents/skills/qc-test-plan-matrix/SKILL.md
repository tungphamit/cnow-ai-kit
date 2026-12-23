---
name: qc-test-plan-matrix
role: qc
description: "Thiết kế ma trận kiểm thử toàn diện (Happy Path, Unhappy Path, Boundary, Concurrency, Security/RBAC, Regression) cho SDD Gate 5 (Project-Agnostic)."
---

# QC Test Plan Matrix (SDD Gate 5 — Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic QA Test Matrix)_

1. Đọc PRD (`<TICKET-ID>-prd.md`), Design Spec và Implementation Plan của ticket.
2. Lập ma trận test case theo 5 nhóm bắt buộc:
   - **Happy Path**: Toàn bộ AC chính.
   - **Unhappy Path & Boundary**: Input rỗng/sai định dạng, giá trị biên (`0`, âm, vượt ngưỡng), lỗi mạng/timeout.
   - **Concurrency & Idempotency**: Gửi đúp nút bấm, 2 request đồng thời, retry webhook/job.
   - **Security & RBAC**: Thiếu quyền (`401`/`403`), truy cập chéo tenant/user, kiểm tra rò rỉ dữ liệu nhạy cảm.
   - **Regression & Cross-Platform**: Luồng lõi liên quan trên Desktop & Mobile.
3. Ghi nhận kết quả theo `.agents/artifacts/spec-qa-report-template.md` tại `docs/specs/<TICKET-ID>/<TICKET-ID>-qa-report.md`.
