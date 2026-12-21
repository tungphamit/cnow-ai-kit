---
name: domain-model
description: "Quy trình thiết kế mô hình domain (Domain Modeling), xây dựng Ngôn ngữ chung (Ubiquitous Language CONTEXT.md), lập hồ sơ quyết định kiến trúc (ADR) và bảo vệ ranh giới module kết hợp Harness²."
---

# Thiết Kế Mô Hình Domain, ADR & Bảo Vệ Ranh Giới Module

_Last updated: 2026-10-30 (v1 — Chuyển đổi từ `.agents/workflows/domain-model.md` sang Antigravity Skill)_

Invoke the `.agents/skills/codebase-design-review/SKILL.md` skill and follow it exactly as presented to you:

1. **Khảo sát Ngôn ngữ chung & Experience Library (`R`)**:
   - Kiểm tra/khởi tạo `docs/architecture/domains/<domain-name>/CONTEXT.md`.
   - Đối chiếu `.agents/library/<domain>/INDEX.md` để đảm bảo các bất biến nghiệp vụ đã học (`cue` / `lesson`) được phản ánh vào mô hình domain.
2. **Design It Twice (`INV` + `DOM`)**: Phác thảo ít nhất 2 phương án kiến trúc độc lập kèm bảng *Trade-off Matrix*, chỉ rõ tác động lên hợp đồng `core` và bề mặt `c1..c8`.
3. **Deepening (Đào sâu 4 kịch bản lỗi biên)**: Phân tích Network timeout/Circuit Breaker, Race condition/Redis lock, MongoDB Standalone consistency, và Null/undefined fallback.
4. **Zero Cross-Domain Write & Dependency Cruiser**: Lập hồ sơ `docs/architecture/adr/ADR-XXXX-<slug>.md`, quét ranh giới tĩnh bằng `npx depcruise` và cập nhật bài học mới vào `.agents/library/<domain>/` nếu có.
