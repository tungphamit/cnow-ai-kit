---
name: ba-prd-spec
role: ba
description: "Soạn tài liệu PRD chuẩn SDD (Gate 1) sau vòng phỏng vấn ngược: mục tiêu, phạm vi, non-goals, business rules, phân quyền RBAC và edge cases (Project-Agnostic)."
---

# BA PRD Specification (SDD Gate 1 — Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic PRD Authoring)_

1. Bắt buộc mở vòng phỏng vấn ngược (`.agents/skills/grilling/SKILL.md`, ưu tiên popup `ask_question`/`AskUserQuestion`) để chốt rõ mục tiêu, đối tượng sử dụng, non-goals, luồng lỗi biên và tác động dữ liệu cũ trước khi viết PRD.
2. Đọc `.agents/workspace/workspace-profile.md` và glossary hiện có của dự án (nếu có) để dùng đúng tên khái niệm.
3. Viết PRD theo template `.agents/artifacts/spec-prd-template.md` và lưu tại `docs/specs/<TICKET-ID>/<TICKET-ID>-prd.md`:
   - Problem Statement, Goals & Non-Goals đo lường được.
   - Business Rules đánh số (`BR-1`, `BR-2`...), ma trận phân quyền RBAC/tenant.
   - Happy path, Unhappy path, Edge cases & bảng quyết định đã chốt ở Gate 0.
