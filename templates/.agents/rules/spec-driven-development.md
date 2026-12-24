---
trigger: model_decision
description: "Quy trình Spec-Driven Development 6 cổng (Gate 0 -> Gate 6) và chuẩn Artifact bàn giao liên phòng ban."
paths:
  - "docs/specs/**"
  - "docs/plans/**"
---

# Quy Trình Spec-Driven Development (SDD) — 6 Cổng Chất Lượng Cho 6 Vị Trí IT

_Last updated: 2026-12-23 (v3.1.1 — Project-Agnostic SDD 6 Gates + Interactive Popup Gate 0 + Developer Jira/BA-PM-PO Intake)_

Toàn bộ đội ngũ vận hành theo **Spec-Driven Development (SDD)**: mọi thay đổi có quy mô đều đi qua các cổng hồ sơ chuẩn tại `docs/specs/<TICKET-ID>/` để các vị trí và AI Agent kế tiếp đọc nối tiếp không mất ngữ cảnh.

## Chuỗi 6 Cổng Bắt Buộc

| Cổng | Vị trí chủ trì | Artifact chuẩn tại `docs/specs/<TICKET-ID>/` | Điều kiện qua cổng |
| :--- | :--- | :--- | :--- |
| **Gate 0 — Phỏng vấn ngược** | Mọi vị trí + AI | Bảng quyết định đã chốt (hoặc `workspace-profile.md` nếu lần đầu) | Frontier rỗng: không còn giả định ngầm, đã ưu tiên hỏi bằng popup `ask_question`/`AskUserQuestion` kèm `(Recommended)`. |
| **Gate 1 — Yêu cầu (PRD)** | `BA / PO` | `<TICKET-ID>-prd.md` | Rõ mục tiêu, phạm vi, non-goals, business rules, quyền hạn, AC `Given-When-Then` và edge cases. |
| **Gate 2 — Thiết kế UI/UX** | `UI/UX` | `<TICKET-ID>-design-spec.md` | Đủ 5 trạng thái UI (Empty/Loading/Success/Error/Disabled), responsive, WCAG 2.1 AA, tokens & mockup. |
| **Gate 3 — Kiến trúc & Kế hoạch** | `TechLead` | `<TICKET-ID>-plan.md` & `ADR-XXXX.md` | Đã truy vết E2E, có Design It Twice + Trade-off Matrix, phân rã bite-sized tasks & closing checks. |
| **Gate 4 — Triển khai & Kiểm chứng** | `Developer` | `<TICKET-ID>-handoff.md` | Đã chạy Gate 0 (`grill-me`/`brainstorm`) làm rõ mọi điểm mơ hồ từ Jira/message BA-PM-PO (xuất bản nháp hỏi ngược BA/PM/PO nếu thiếu nghiệp vụ), tuân thủ Minimal File Footprint, TDD, review 5 chiều, build/typecheck/lint/test Exit 0. |
| **Gate 5 — Đảm bảo Chất lượng** | `QC / QA` | `<TICKET-ID>-qa-report.md` | Phủ test matrix Happy/Unhappy Path, API/Security/RBAC audit & kiểm chứng hồi quy. |
| **Gate 6 — Phát hành & Vận hành** | `DevOps / SRE` | `<TICKET-ID>-release-runbook.md` | Đủ thứ tự deploy, biến môi trường, kiểm tra health/metrics và kế hoạch rollback. |

## Quy Tắc Cổng Cứng
- **Không bỏ qua Gate 0** khi yêu cầu còn điểm mơ hồ — kể cả khi Developer nhận trực tiếp ticket Jira hay tin nhắn rời rạc từ BA/PM/PO mà không đi qua Gate 1–3 đầy đủ: bắt buộc chạy `grill-me`/`brainstorm` để khảo sát code, chốt kỹ thuật qua popup và gửi ngược bản nháp câu hỏi `[BLOCKING]` cho BA/PM/PO trước khi code.
- Khởi tạo khung 6 Gates cho bất kỳ mã ticket nào bằng CLI: `npx github:tungphamit/cnow-ai-kit spec init <TICKET-ID>` và kiểm tra tiến độ bằng `spec status <TICKET-ID>`.
