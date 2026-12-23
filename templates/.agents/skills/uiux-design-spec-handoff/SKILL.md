---
name: uiux-design-spec-handoff
role: uiux
description: "Lập UI/UX Design Spec Handoff (SDD Gate 2): Design Tokens, Responsive Mobile-First, ma trận 5 trạng thái UI, WCAG 2.1 AA và Mockup trực quan (Project-Agnostic)."
---

# UI/UX Design Spec Handoff (SDD Gate 2 — Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Design Spec Handoff)_

1. Đọc PRD (`docs/specs/<TICKET-ID>/<TICKET-ID>-prd.md`) và `.agents/workspace/workspace-profile.md` để nắm UI framework / CSS system của dự án hiện tại.
2. Làm rõ mọi điểm mờ về trải nghiệm người dùng qua popup phỏng vấn ngược (`.agents/skills/grilling/SKILL.md`).
3. Xuất tài liệu theo `.agents/artifacts/spec-design-template.md` tại `docs/specs/<TICKET-ID>/<TICKET-ID>-design-spec.md`:
   - Luồng người dùng, bố cục Desktop/Mobile, Design Tokens (màu sắc, spacing, typography).
   - Bắt buộc đủ **5 trạng thái UI**: Empty, Loading (không gây CLS), Success, Error (inline validation), Disabled/Read-only.
   - Đạt chuẩn WCAG 2.1 AA (độ tương phản $\ge 4.5:1$, tap target $\ge 44\times44\text{px}$, điều hướng bàn phím).
   - Ưu tiên dựng mockup trực quan (Figma / Stitch MCP / interactive HTML preview) để chốt trước khi Frontend triển khai.
