---
name: code-review-assistant
description: "Quy trình Code Review 360 độ: tự rà soát diff 5 chiều kỹ thuật, yêu cầu review hiệu quả và nguyên tắc tiếp nhận phản biện dựa trên bằng chứng kỹ thuật (Project-Agnostic)."
---

# Trợ Lý Rà Soát Mã Nguồn Toàn Diện (360° Code Review Assistant)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Code Review 360)_

## 1. Tự Rà Soát Trước Khi Gửi Review (Self-Review)
- Kiểm tra toàn bộ `git diff` theo 5 chiều trong `.agents/rules/code-review.md` và đối chiếu `.agents/artifacts/anti-patterns.md`.
- Xác minh không có file ngoài phạm vi, không để sót log `[DEBUG-*]`, không có secret/token.
- Chạy đủ lệnh `build`, `typecheck`, `lint`, `test` theo `.agents/workspace/workspace-profile.md` (Exit 0).

## 2. Yêu Cầu Review (Requesting Code Review)
- Cung cấp đủ ngữ cảnh: mục tiêu, phương án đã chốt, bảng ảnh hưởng contract, bằng chứng kiểm chứng, các *deferred findings* và vùng rủi ro cần reviewer chú ý.
- Không lặp review trùng thừa từng task nếu đã có task reviewer kiểm tra cả spec lẫn quality; luôn có final review cho toàn nhánh.

## 3. Tiếp Nhận Phản Biện (Receiving Code Review)
- Tiếp nhận phản biện bằng tư duy kỹ thuật, không đồng ý mù quáng: xác minh từng nhận xét trên mã nguồn và chạy test thực tế trước khi sửa.
- Nếu phản biện chưa rõ hoặc có đánh đổi kiến trúc, hỏi lại bằng bằng chứng cụ thể từ codebase.
