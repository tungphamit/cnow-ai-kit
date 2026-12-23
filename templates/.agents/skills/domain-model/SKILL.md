---
name: domain-model
description: "Quy trình thiết kế mô hình domain (Domain Modeling), xây dựng Ngôn ngữ chung (Ubiquitous Language GLOSSARY.md / CONTEXT.md), lập hồ sơ quyết định kiến trúc (ADR) và bảo vệ ranh giới module."
---

# Thiết Kế Mô Hình Domain, Glossary & ADR (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Domain Modeling, Ubiquitous Language & ADR)_

Đọc và tuân thủ `.agents/skills/codebase-design-review/SKILL.md`:

1. **Xây dựng Ngôn ngữ chung (`GLOSSARY.md` / `CONTEXT.md`)**: Định nghĩa thống nhất các thực thể nghiệp vụ, trạng thái vòng đời, bất biến (invariants) và ranh giới sở hữu dữ liệu (Bounded Context) để BA, TechLead, Dev, QC và AI Agent dùng chung một bộ thuật ngữ.
2. **Thiết kế Deep Modules & Seams**: Thiết kế module có giao diện nhỏ, ẩn độ phức tạp bên trong, đặt seam rõ ràng để kiểm thử hành vi qua giao diện công khai.
3. **Lập Hồ Sơ Quyết Định Kiến Trúc (`docs/architecture/adr/ADR-XXXX.md`)**: Ghi rõ 5 phần (*Context, Options Considered / Design It Twice, Decision, Consequences / Trade-offs, Verification*).
4. **Bảo vệ ranh giới**: Cấm circular dependency và Zero Cross-Domain DB Write.
