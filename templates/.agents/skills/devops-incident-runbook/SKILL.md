---
name: devops-incident-runbook
role: devops
description: "Quy trình ứng cứu sự cố Production (Incident Response & Post-Mortem Runbook): khoanh vùng tác động, giảm thiểu thiệt hại, thu thập bằng chứng có redaction và ngăn tái diễn (Project-Agnostic)."
---

# DevOps Incident Response & Post-Mortem Runbook (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Incident Response)_

1. **Ổn định trước, tối ưu sau (Mitigate First)**:
   - Xác định mức độ nghiêm trọng (P0/P1/P2), phạm vi ảnh hưởng (blast radius) và mốc thời gian bắt đầu (timeline).
   - Ưu tiên phương án giảm thiểu nhanh nhất (rollback bản deploy gần nhất, tắt feature flag, tạm dừng consumer gây bão hòa) và thông báo rõ trạng thái.
2. **Thu thập bằng chứng có Redaction**:
   - Gom log lỗi, metrics (CPU/RAM/Latency/Error rate/Queue lag), trace ID, và diff commit gần nhất; che mọi secret/PII bằng `<REDACTED>`.
3. **Post-Mortem Không Đổ Lỗi (Blameless RCA) & Phòng Ngừa**:
   - Lập báo cáo gồm: *Tác động thực tế, Dòng thời gian, Nguyên nhân gốc rễ 3 lớp, Hành động khắc phục ngay & dài hạn*.
   - Đưa bài học vào `.agents/library/<domain>/` qua `/learn` hoặc tạo automated guardrail (`INV`) qua `/retro` để lỗi không thể tái diễn.
