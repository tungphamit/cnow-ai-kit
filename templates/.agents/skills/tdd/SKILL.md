---
name: tdd
description: "Phát triển hướng kiểm thử TDD (Seam Agreement, Vertical Slicing, Red-Green-Refactor) kết hợp Unhappy Path & Harness² Probe (Project-Agnostic)."
---

# Phát Triển Hướng Kiểm Thử (TDD + Seam Agreement + Vertical Slicing)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic TDD & Unhappy Path)_

Đọc và tuân thủ `.agents/skills/test-driven-development/SKILL.md`:

1. **Chốt Seam Trước Khi Viết Test (`Seam Agreement`)**:
   - Đọc `.agents/workspace/workspace-profile.md` (để dùng đúng test runner của dự án) và `.agents/library/<domain>/INDEX.md`.
   - Chỉ rõ các **seam công khai** (service method, HTTP endpoint, queue consumer `execute()`, pure helper) sẽ test kèm **1 dòng nêu rõ mỗi seam bắt được gì và bỏ lọt gì**.
2. **Vertical Slicing (`Red -> Green` Từng Lát Dọc)**:
   - Không viết hàng loạt test trước cho toàn bộ hệ thống (horizontal slicing).
   - Đi từng lát dọc: **1 seam $\rightarrow$ 1 test RED (fail đúng lý do) $\rightarrow$ code tối thiểu GREEN $\rightarrow$ lặp lại** (đủ Happy-Path + Unhappy-Path/Edge-Case).
   - Tách bước refactor sang giai đoạn sau khi test đã xanh (`code-review`).
3. **Chống 3 Anti-Pattern Kiểm Thử**: *Implementation-coupled* (mock nội bộ / test private), *Tautological* (tính expected bằng chính công thức code), và *Mock drift* (mock lệch contract thực tế).
