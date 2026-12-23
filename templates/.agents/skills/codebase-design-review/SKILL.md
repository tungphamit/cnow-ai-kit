---
name: codebase-design-review
description: "Master Skill Đánh Giá & Quản Trị Kiến Trúc: Thiết kế 2 phương án (Design It Twice & Trade-off Matrix), Deep Modules & Seams, Deepening kịch bản lỗi biên, lập ADR/Glossary và bảo vệ ranh giới module."
---

# Master Skill Đánh Giá & Quản Trị Kiến Trúc (Design It Twice + Deep Modules + ADR)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Architecture Design & Review)_

## 1. Design It Twice & Trade-off Matrix
- Trước khi quyết định kiến trúc cho tính năng mới, tích hợp phức tạp hoặc refactor lớn, luôn phác thảo tối thiểu **2 phương án thực sự khác biệt**.
- So sánh trên ma trận đánh đổi: Độ phức tạp, Phạm vi ảnh hưởng (Minimal File Footprint), Hiệu năng/Concurrency, Tương thích ngược, Khả năng kiểm thử và Rủi ro rollback.

## 2. Deep Modules, Seams & Deepening Failure Modes
- Thiết kế **Deep Modules** (giao diện nhỏ gọn, độ phức tạp ẩn bên trong, có thể test trực tiếp qua seam công khai) thay vì nhiều lớp pass-through nông.
- Đào sâu tối thiểu **4 kịch bản lỗi biên (Deepening)**: race condition / concurrent requests, lỗi mạng / timeout đối tác, dữ liệu cũ (legacy/null/thiếu trường), và lỗi nửa chừng (partial failure / rollback / idempotency).

## 3. Hồ Sơ Kiến Trúc & Kiểm Soát Ranh Giới
- Lưu quyết định quan trọng vào `ADR-XXXX.md` và thuật ngữ domain vào `GLOSSARY.md`.
- Giữ luồng phụ thuộc 1 chiều, chống circular dependencies và nghiêm cấm ghi DB chéo domain.
