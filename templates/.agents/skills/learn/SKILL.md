---
name: learn
description: "Quy trình ghi nhận bài học kinh nghiệm, phân loại mechanical check vs judgement rule (mattpocock retro v1.3.2) và chuẩn hóa vào Harness² Experience Library."
---

# Quy Trình Ghi Nhận Kiến Thức & Bài Học (Learn + Retro v1.3.2 + Harness²)

_Last updated: 2026-12-23 (v2 — Tích hợp `mattpocock/skills@v1.3.2` `retro` & `writing-for-agents`: Mechanical Check ưu tiên hơn Prose, Pruning No-ops)_

1. **Xác định bài học & Phân loại theo chiều Harness² (`INV` vs `DOM`)**:
   - **Chiều `INV` (Ưu tiên cho lỗi cơ học — Mechanical Violations)**: Nếu lỗi có thể chặn tự động bằng quy tắc cú pháp/API/build/test, ưu tiên tạo kiểm tra tất định (ESLint rule, `tsc` flag, script `.agents/scripts/` `c7`, benchmark task trong `harness2/benchmarks/cnow.py`, hoặc hook `.agents/hooks/hooks.json` `c8`) thay vì chỉ viết thêm quy tắc văn xuôi.
   - **Chiều `DOM` (Tri thức Nghiệp vụ & Phán đoán — Judgement Calls)**: Chuẩn hóa vào `.agents/skills/*/SKILL.md` (`c6`), `.agents/artifacts/cnow-antifacts.md`, hoặc `.agents/rules/*.md` (`c3`).
2. **Đối chiếu SSOT, Ngân sách Always-On & Pruning (`writing-for-agents v1.3.2`)**:
   - Đảm bảo 1 nguồn sự thật duy nhất (không lặp cùng một quy tắc ở nhiều file), ưu tiên đặt chi tiết vào `SKILL.md` (On-Demand) thay vì làm phình `AGENTS.md` (Always-On $\le 24,000$ chars).
   - Loại bỏ câu hướng dẫn thừa (*no-ops* không thay đổi hành vi mặc định) và ưu tiên diễn đạt tích cực (nêu hành vi cần làm thay vì chỉ liệt kê điều cấm).
3. **Cập nhật Governance & Thư viện Kinh nghiệm Đệ quy (`.agents/library/`)**:
   - Nếu là quy tắc kỹ thuật toàn hệ thống: cập nhật `.agents/rules/cnow-engineering-rules.md`.
   - Nếu là anti-pattern cần tránh: bổ sung vào `.agents/artifacts/cnow-antifacts.md`.
   - Nếu là bài học thực nghiệm theo miền nghiệp vụ (`finance-payment`, `marketplace`, `inventory-wms`, `cart-checkout`, `admin-portal`, `git-governance`): cập nhật `EXPERIENCE.md` (đủ 3 trường `cue`, `lesson`, `evidence`) + `harness/` và đăng ký vào `INDEX.md` trong `.agents/library/<domain>/`.
4. **Kiểm tra tính nhất quán**:
   - Chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh`.
