---
name: retro
description: "Phản tư phiên làm việc để cải tiến môi trường vận hành Agent (navigation, automated checks, coding standards, tool economy, pruning) theo chuẩn mattpocock/skills v1.3.2 và Harness²."
---

# Retro — Phản Tư Cải Tiến Môi Trường Agent (7 Chiều + Harness²)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Agent Environment Retrospective)_

Mục tiêu của `/retro` là nâng cấp môi trường vận hành Agent (`.agents/`, scripts, linter, hooks, skills, library) dựa trên bằng chứng thực tế từ các phiên gần đây:

1. **Đọc nguồn sự thật**: Rà soát lịch sử phiên, `docs/plans/`, báo cáo lỗi và `git log` thực tế của dự án hiện tại.
2. **Đánh giá theo 7 chiều**:
   - **Navigation**: Agent có mất nhiều bước tìm file không? Có cần cập nhật `.agents/workspace/workspace-profile.md` hoặc pointer trong `INDEX.md`?
   - **Automated Checks (`INV`)**: Đọc `package.json`/CI/linter trước; mọi lỗi cơ học ưu tiên biến thành kiểm tra tất định (lint/typecheck/test/hook).
   - **Coding Standards (`DOM`)**: Dành review checklist cho phán đoán ngữ cảnh; đặt trách nhiệm kiểm tra chuẩn ở bước review (áp lực context thấp).
   - **Always-On Budget**: Rà xem có đoạn văn xuôi nào trong `AGENTS.md` nên đẩy xuống On-Demand `SKILL.md` không.
   - **Tool Economy**: Loại bỏ các lệnh grep/đọc file lãng phí token.
   - **No-ops & Pruning**: Cắt bỏ câu hướng dẫn thừa hoặc trùng lặp.
   - **Information Access**: Bổ sung log/audit/repro script nếu phiên trước thiếu dữ liệu quan sát.
3. **Đề xuất xếp hạng theo độ nghiêm trọng (P0 $\rightarrow$ P2)** bằng popup/bảng tóm tắt để người dùng duyệt trước khi cập nhật, sau đó kiểm toán bằng `bash .agents/scripts/check-governance.sh`.
