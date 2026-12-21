---
name: brainstorm
description: "Khám phá yêu cầu, đối chiếu Thư viện Kinh nghiệm Harness² (.agents/library/) và thiết kế phương án kiến trúc trước khi triển khai."
---

# Brainstorm & Thiết Kế Kiến Trúc (Cnow + Harness²)

_Last updated: 2026-10-30 (v1 — Chuyển đổi từ `.agents/workflows/brainstorm.md` sang Antigravity Skill)_

Invoke the `.agents/skills/brainstorming/SKILL.md` skill and follow it exactly as presented to you:

1. **Khảo sát Ngữ cảnh & Thư viện Kinh nghiệm Harness² (`Experience Library R`)**:
   - Xác định các repo Cnow bị ảnh hưởng và ánh xạ sang miền nghiệp vụ tương ứng (`finance-payment`, `marketplace`, `inventory-wms`, `cart-checkout`, `admin-portal`, `git-governance`).
   - Đọc `.agents/library/<domain>/INDEX.md`. Nếu bài toán khớp với dấu hiệu **`cue`**, đọc `EXPERIENCE.md` tương ứng để kế thừa ngay bài học (**`lesson`**) và bằng chứng thực nghiệm (**`evidence`**) vào thiết kế.
2. **Làm rõ Yêu cầu (The Grilling Protocol)**: Hỏi từng câu hỏi một (ưu tiên trắc nghiệm) để chốt mục tiêu, ràng buộc và điều kiện biên.
3. **Đề xuất 2–3 Phương án (*Design It Twice*)**: Phân tách rõ giải pháp thuộc chiều **`INV`** (cải tiến quy trình, script tất định `c7`, subagent `c5`, hook `c8`) và chiều **`DOM`** (logic nghiệp vụ Cnow, hợp đồng `core`, skill `c6`) kèm *Trade-off Matrix*.
4. **Trình bày Thiết kế & Chuyển giao**: Lưu thiết kế vào `docs/plans/YYYY-MM-DD-<topic>-design.md` sau khi người dùng phê duyệt và chuyển sang `.agents/skills/single-flow-task-execution/SKILL.md`.
