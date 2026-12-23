---
name: retro
description: "Phản tư phiên làm việc để cải tiến môi trường vận hành Agent (navigation, automated checks, coding standards, tool economy, pruning) theo mattpocock/skills v1.3.2 và Harness²."
---

# Retro — Phản Tư Cải Tiến Môi Trường Agent (`mattpocock/skills v1.3.2` + Harness²)

_Last updated: 2026-12-23 (v1 — Đồng bộ từ `mattpocock/skills@v1.3.2` và ánh xạ vào Harness² `INV`/`DOM`)_

Mục tiêu của `/retro` không phải sửa code ứng dụng mà là **nâng cấp môi trường làm việc của AI Agent** (`.agents/`, scripts, linter, hooks, skills, library) dựa trên bằng chứng thực tế từ các phiên gần đây.

## Quy trình 4 bước

1. **Thu thập nguồn sự thật thực tế**:
   - Đọc lịch sử phiên làm việc (`transcript.jsonl`, `docs/plans/`, báo cáo sự cố, `git log` của các repo chạm tới) thay vì suy đoán.
   - Luôn ưu tiên nguyên tắc **ngắn gọn, 1 nguồn sự thật (SSOT)** và bảo vệ ngân sách Always-On (`AGENTS.md` + `.agents/AGENTS.md` $\le 24,000$ chars).
2. **Phân loại ứng viên cải tiến theo 7 chiều (ánh xạ `INV` vs `DOM`)**:
   - **Navigation (`DOM`/Pointer)**: Agent có mất nhiều lượt để tìm file/quy ước không? Có cần thêm context pointer hoặc mục `INDEX.md` trong `.agents/library/<domain>/`?
   - **Automated Checks (`INV` — ưu tiên cao nhất)**: Đọc `package.json`, CI, pre-commit hook, `.agents/scripts/` trước. Nếu lỗi do Agent gây ra là **lỗi cơ học (mechanical violation)** — như quên lint, quên typecheck, cấm API/pattern cố định — ưu tiên biến thành **kiểm tra tất định** (`c7` script / `c8` hook / ESLint / Jest invariant test) thay vì viết thêm văn xuôi vào rule.
   - **Coding Standards (`DOM` — Review vs Implement)**: Dành quy tắc review (`code-review.md`, `SKILL.md`) cho các phán đoán đòi hỏi ngữ cảnh (judgement calls); đặt trách nhiệm rà soát chuẩn ở bước review (áp lực context thấp) thay vì nhồi nhét vào lúc implement.
   - **Global `AGENTS.md` (Context Load)**: Có dòng văn bản nào đang tốn ngân sách Always-On nhưng chỉ áp dụng cho một nhánh hẹp nên đẩy xuống On-Demand `SKILL.md` (`c6`) không?
   - **Tool Economy (`INV`)**: Có lệnh/tool nào tốn token hoặc chậm (như `grep -rn` trúng `.next/`, đọc full file >500 dòng thay vì slice) cần chuẩn hóa lại không?
   - **No-ops & Sediment (Pruning)**: Săn tìm câu hướng dẫn không làm thay đổi hành vi mặc định của mô hình hoặc đã lỗi thời/trùng lặp ở nhiều file để cắt bỏ gọn.
   - **Information Access (`INV`)**: Có nguồn log/chứng cứ nào bị thiếu (như thiếu audit log `/payment/link` hoặc thiếu script tái hiện) khiến Agent mù thông tin trong phiên?
3. **Trình bày đề xuất theo mức độ nghiêm trọng**:
   - Xếp hạng theo tác động thực tế (P0 $\rightarrow$ P1 $\rightarrow$ P2), phân rõ chiều `INV` vs `DOM`, chờ người dùng duyệt trước khi sửa.
4. **Thực thi & Kiểm toán**:
   - Ghi nhận bài học bền vững theo `.agents/skills/learn/SKILL.md` vào `.agents/library/<domain>/` (`cue`, `lesson`, `evidence`) và xác thực bằng `python3 .agents/scripts/check-harness2-surface.py && bash .agents/scripts/check-governance.sh`.
