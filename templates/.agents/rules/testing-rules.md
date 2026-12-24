---
trigger: model_decision
description: "Quy tắc kiểm thử TDD, Unhappy Path Matrix, phòng chống flaky test và kiểm chứng trước khi hoàn thành."
paths:
  - "**/*.{test,spec}.{ts,tsx,js,jsx,mjs,py,go,rs}"
  - "**/test/**"
  - "**/tests/**"
  - "**/__tests__/**"
---

# Quy Tắc Kiểm Thử (Global Testing Rules)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic TDD, Seam Agreement & Unhappy Path Standards)_

## 1. Bắt Buộc Kiểm Thử Cho Critical Paths
Mọi thay đổi chạm vào các luồng trọng yếu sau PHẢI kèm ít nhất **1 happy-path test + 1 failure/unhappy-path test**:
- Giao dịch tài chính, tính giá, khuyến mãi, hoàn tiền, số dư hoặc bộ đếm tồn kho.
- Xác thực, phân quyền (RBAC/ABAC), xác thực webhook signature.
- Message consumer bất đồng bộ (kiểm tra idempotency, release lock trong `finally`, nhánh lỗi $\rightarrow$ retry/DLQ).
- Thay đổi contract/DTO dùng chung hoặc logic chuyển đổi trạng thái quan trọng.

## 2. Kỷ Luật Kiểm Thử (Seam Agreement & Vertical Slicing)
- **Chốt Seam trước khi viết test**: Xác định ranh giới công khai (service method, HTTP endpoint, consumer `execute()`, pure helper) và nêu rõ 1 dòng mỗi seam bắt được gì / bỏ lọt gì.
- **Vertical Slicing (Red $\rightarrow$ Green từng lát dọc)**: Viết 1 test fail đúng lý do $\rightarrow$ viết code tối thiểu để pass $\rightarrow$ lặp lại. Không viết hàng loạt test cho cấu trúc tưởng tượng trước khi hiểu implementation.
- **Chống 3 Anti-Pattern Kiểm Thử**:
  1. *Implementation-coupled*: Không test private method hoặc mock nội bộ dễ vỡ khi refactor.
  2. *Tautological*: Giá trị kỳ vọng phải lấy từ spec/tính tay độc lập, không dùng lại đúng công thức code đang test.
  3. *Mock drift*: Mock phải bám sát contract thực tế của dependency.

## 3. Xác Thực Thực Địa (Iron Law of Verification)
- Chạy đúng bộ test/typecheck/lint/build thực tế đã phát hiện trong `.agents/workspace/workspace-profile.md` (Jest, Vitest, Pytest, Go test, Cargo test, Maven/Gradle, PHPUnit...).
- Báo cáo bàn giao phải ghi rõ lệnh đã chạy và kết quả Exit Code; nếu bỏ qua test ở khu vực quan trọng phải nêu rõ lý do.
