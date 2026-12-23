---
name: learn
description: "Quy trình ghi nhận bài học kinh nghiệm và chuẩn hóa quy tắc mới vào Knowledge Base, Experience Library (Harness²) hoặc Governance Rules."
---

# Quy Trình Ghi Nhận Kiến Thức & Bài Học (Learn & Harness² Reflection Skill)

_Last updated: 2026-10-30 (v1 — Chuyển đổi từ `.agents/workflows/learn.md` sang Antigravity Skill)_

1. **Xác định bài học & Phân loại theo chiều Harness² (`INV` vs `DOM`)**:
   - **Chiều `INV` (Quy trình / Công cụ)**: Tối ưu hóa bằng script tất định (`.agents/scripts/`, `c7`), subagent (`.agents/agents/`, `c5`) hoặc tool-loop hook (`.agents/hooks/hooks.json`, `c8`).
   - **Chiều `DOM` (Tri thức Nghiệp vụ)**: Chuẩn hóa vào `.agents/rules/*.md` (`c3`), `.agents/skills/*/SKILL.md` (`c6`) hoặc `.agents/artifacts/cnow-antifacts.md`.
2. **Đối chiếu nguồn sự thật & Ngân sách Always-On**:
   - Đảm bảo không tạo mâu thuẫn với các rules trong `.agents/rules/`.
   - Ưu tiên đặt hướng dẫn chi tiết vào `SKILL.md` (On-Demand) thay vì làm phình `AGENTS.md` (Always-On).
3. **Cập nhật Governance & Thư viện Kinh nghiệm Đệ quy (`.agents/library/`)**:
   - Nếu là quy tắc kỹ thuật toàn hệ thống: cập nhật `.agents/rules/cnow-engineering-rules.md`.
   - Nếu là anti-pattern cần tránh: bổ sung vào `.agents/artifacts/cnow-antifacts.md`.
   - Nếu là bài học thực nghiệm theo miền nghiệp vụ (`finance-payment`, `marketplace`, `inventory-wms`, `cart-checkout`, `admin-portal`, `git-governance`): cập nhật `EXPERIENCE.md` (đủ 3 trường `cue`, `lesson`, `evidence`) và `INDEX.md` trong `.agents/library/<domain>/` hoặc chạy `harness2-cnow --sync-cnow-library /Users/tungpham/cnow-ai-kit/.agents/library`.
4. **Kiểm tra tính nhất quán**:
   - Chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh`.
