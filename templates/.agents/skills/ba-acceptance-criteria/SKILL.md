---
name: ba-acceptance-criteria
role: ba
description: "Viết bộ Acceptance Criteria chuẩn Given-When-Then đầy đủ Happy Path, Unhappy Path, Boundary Cases và RBAC để Dev và QC nghiệm thu không mơ hồ (Project-Agnostic)."
---

# BA Acceptance Criteria (Given-When-Then — Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Given-When-Then AC)_

- Mỗi tiêu chí nghiệm thu (`AC-1`, `AC-2`...) viết rõ ràng, đo kiểm được theo cấu trúc **Given (Điều kiện đầu) — When (Hành động) — Then (Kết quả quan sát được)**.
- Phủ đủ 4 nhóm: Luồng chính (Happy Path), Lỗi đầu vào & điều kiện biên (Boundary/Validation), Phân quyền & Trạng thái khóa (RBAC/Lifecycle), và Đồng thời / Dữ liệu cũ (Concurrency/Legacy).
- Loại bỏ từ ngữ mơ hồ (*"nhanh"*, *"đẹp"*, *"phù hợp"*) bằng ngưỡng định lượng hoặc hành vi cụ thể.
