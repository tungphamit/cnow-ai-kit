---
name: code-review
description: "Tự động đánh giá chất lượng mã nguồn thay đổi theo 5 chiều kết hợp fresh-context review subagent, phân loại Mechanical vs Judgement và kiểm toán bề mặt Harness²."
---

# Tự Động Đánh Giá Chất Lượng Mã Nguồn (Code Review 5 Chiều + Harness²)

_Last updated: 2026-12-23 (v3.2.1 — Mandatory Fresh-Context `code-reviewer` Gate)_

Đọc và tuân thủ `.agents/rules/code-review.md` và `.agents/skills/code-review-assistant/SKILL.md`:

1. **Trích xuất Diff & Full Commit Messages**:
   - Lấy `git diff` / `git diff --cached` kèm full commit messages và đối chiếu `.agents/library/<domain>/INDEX.md` + `.agents/artifacts/anti-patterns.md`.
   - **Cổng Fresh-Context Bắt Buộc**: Khi thay đổi chạm **$\ge 2$ repo/package**, **$\ge 5$ file**, **$\ge 150$ dòng diff**, hoặc chạm **đường găng** (Thanh toán/Tài chính, Tồn kho, Đơn hàng, Auth/RBAC, Consumer, Shared Schema/DTO, Migration), **BẮT BUỘC gọi subagent `code-reviewer` trong fresh context window** (không fork hội thoại đang code) và truyền trực tiếp `git diff` + spec/plan + tài liệu chuẩn (`AGENTS.md`, `.agents/rules/code-review.md`, `.agents/rules/engineering-rules.md`). Chỉ miễn sửa nhỏ $\le 3$ file, $< 50$ dòng không chạm đường găng.
2. **Rà soát 5 Chiều Kỹ Thuật**: Bảo mật (Auth/RBAC/HMAC/Redaction), Hiệu năng (Lean/No N+1/No Full Scan), Độ tin cậy (Try-Catch/No `.forEach(async)`/Atomic/Lock `finally`/Zero Cross-Domain Write), Type Safety & Logic (No `any`/Route Order/Types), và Clean Code (Minimal Footprint & Comment Hygiene).
3. **Phân Loại Phát Hiện & Kiểm Toán Harness²**:
   - Lỗi cơ học lặp lại đề xuất chuyển sang **kiểm tra tự động (`INV`)** thay vì thêm prose.
   - Nếu diff chạm `AGENTS.md` hoặc `.agents/`, chạy `python3 .agents/scripts/check-harness2-surface.py && bash .agents/scripts/check-governance.sh`.
4. **Báo Cáo & Deferred Findings**: Ghi nhận kết quả review và các rủi ro tạm gác lại vào báo cáo bàn giao / mô tả PR/MR.
