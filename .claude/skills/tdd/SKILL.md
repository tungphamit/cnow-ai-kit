---
name: tdd
description: "Quy trình phát triển phần mềm hướng kiểm thử Test-Driven Development (Red -> Green -> Refactor) kết hợp Unhappy Path & Harness² Probe."
---

# Phát Triển Hướng Kiểm Thử (TDD Red-Green-Refactor + Harness² Probe)

_Last updated: 2026-10-30 (v1 — Chuyển đổi từ `.agents/workflows/tdd.md` sang Antigravity Skill)_

Invoke the `.agents/skills/test-driven-development/SKILL.md` skill and follow it exactly as presented to you:

1. **Đối chiếu Bất biến Nghiệp vụ từ Harness² Library**: Trước khi viết test, tra cứu `.agents/library/<domain>/INDEX.md` để đưa các kịch bản lỗi biên đã biết (`cue` / `lesson`) vào danh sách test cases.
2. **Chu trình TDD Nghiêm ngặt (`Red -> Green -> Refactor` = `Probe -> Compose`)**:
   - **RED (`Base Probe`)**: Viết ít nhất 1 Happy-Path test và 1 Unhappy-Path/Edge-Case test (hoặc simulation script trong `scratch/test-simulations/`), chạy test để xác nhận fail đúng lý do.
   - **GREEN (`Compose`)**: Viết lượng code tối thiểu tuân thủ chuẩn Cnow (`.lean()`, Redis lock `finally`, `@Restrict`, cấm `any`) để vượt qua toàn bộ test.
   - **REFACTOR**: Làm sạch code theo nguyên tắc DRY, giữ nguyên trạng thái pass 100%.
3. **Đồng bộ Kiểm chuẩn Cnow (Tuỳ chọn)**: Nếu bổ sung quy tắc kiểm chuẩn cốt lõi mới cho domain, cập nhật `harness2/benchmarks/cnow.py` và chạy `harness2-cnow` để xác thực.
