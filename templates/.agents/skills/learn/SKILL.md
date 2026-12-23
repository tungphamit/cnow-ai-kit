---
name: learn
description: "Quy trình ghi nhận bài học kinh nghiệm của dự án hiện tại, phân loại mechanical check vs judgement rule và chuẩn hóa vào Harness² Experience Library (.agents/library/)."
---

# Quy Trình Ghi Nhận Bài Học Kinh Nghiệm (Learn + Retro + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Experience Capture)_

1. **Phân loại theo chiều Harness² (`INV` vs `DOM`)**:
   - **Chiều `INV` (Ưu tiên cho lỗi cơ học)**: Nếu lỗi có thể ngăn chặn tất định (cú pháp, API cấm, thiếu lint/typecheck), ưu tiên tạo automated check (ESLint/linter rule, CI step, unit invariant test, script `.agents/scripts/` `c7`, hook `c8`).
   - **Chiều `DOM` (Tri thức nghiệp vụ & Phán đoán)**: Chuẩn hóa vào `.agents/library/<domain>/`, `.agents/skills/*/SKILL.md` (`c6`), hoặc `.agents/artifacts/anti-patterns.md`.
2. **Bảo vệ SSOT & Ngân sách Always-On ($\le 24,000$ chars)**:
   - Không lặp quy tắc ở nhiều file; loại bỏ câu hướng dẫn thừa (*no-ops*); ưu tiên đặt chi tiết vào On-Demand `SKILL.md` và `.agents/library/` thay vì làm phình `AGENTS.md`.
3. **Lưu Bài Học Dự Án (`.agents/library/<domain>/`)**:
   - Chọn miền phù hợp (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`), tạo `harnesses/<lesson-slug>/EXPERIENCE.md` (đủ `- **cue**:`, `- **lesson**:`, `- **evidence**:`) + `harness/README.md`, và đăng ký vào `<domain>/INDEX.md`.
4. **Kiểm toán**: Chạy `python3 .agents/scripts/check-harness2-surface.py && bash .agents/scripts/check-governance.sh`.
