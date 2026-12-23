---
name: tdd
description: "Phát triển hướng kiểm thử TDD (Vertical Slicing, Seam Agreement, Red-Green-Refactor) kết hợp Unhappy Path Cnow & Harness² Probe (mattpocock/skills v1.3.2)."
---

# Phát Triển Hướng Kiểm Thử (TDD v1.3.2 + Unhappy Path Cnow + Harness²)

_Last updated: 2026-12-23 (v2 — Tích hợp `mattpocock/skills@v1.3.2`: Seam Agreement, Vertical Slicing & Anti-Patterns Test)_

Đọc và tuân thủ `.agents/skills/test-driven-development/SKILL.md` theo quy tắc kiểm thử hành vi qua ranh giới công khai (public seam):

1. **Chốt Seam Trước Khi Viết Test (`Seam Agreement` + Harness² Library)**:
   - Tra cứu `.agents/library/<domain>/INDEX.md` để đưa các kịch bản lỗi biên đã biết (`cue`/`lesson`) vào danh sách kiểm thử.
   - Trước khi viết test, chỉ rõ các **seam** (ranh giới công khai: service method, HTTP endpoint, consumer `execute()`, pure helper) sẽ test và kèm **1 dòng nêu rõ mỗi seam bắt được gì và bỏ lọt gì** để tập trung vào critical path thay vì viết dàn trải.
2. **Triển Khai Theo Lát Cắt Dọc (`Vertical Slicing` — Tracer Bullets)**:
   - **Không** viết hàng loạt test cho toàn bộ tính năng trước (horizontal slicing dễ khóa cứng vào cấu trúc tưởng tượng).
   - Làm từng lát dọc: **1 seam $\rightarrow$ 1 test RED (xác nhận fail đúng lý do) $\rightarrow$ code tối thiểu GREEN $\rightarrow$ lặp lại** (tối thiểu 1 Happy-Path + 1 Unhappy-Path/Edge-Case theo `cnow-testing-rules.md`).
   - Dành bước refactor cấu trúc cho giai đoạn rà soát sau khi test xanh (`code-review`), không trộn refactor vào vòng Red $\rightarrow$ Green.
3. **Chống 3 Anti-pattern Kiểm Thử Cốt Lõi (`mattpocock/skills v1.3.2`)**:
   - **Implementation-coupled**: Không test private method hay mock nội bộ làm vỡ test khi refactor dù hành vi không đổi.
   - **Tautological**: Giá trị kỳ vọng phải đến từ nguồn độc lập (literal đối chiếu tay, spec nghiệp vụ), không tính lại bằng chính công thức của code đang test.
   - **Mock drift**: Mock boundary phải khớp contract/response thực tế của dependency hoặc DTO `core`.
4. **Đồng bộ Kiểm chuẩn Cnow (Tuỳ chọn)**:
   - Nếu bổ sung bất biến kiểm chuẩn cốt lõi mới cho domain, cập nhật `harness2/benchmarks/cnow.py` và chạy `harness2-cnow` + `pytest tests/test_cnow_workflow.py`.
