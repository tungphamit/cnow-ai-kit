---
name: harness2
description: "Quy trình điều phối trung tâm Harness² (Propose-Probe-Compose & Experience Library 6 Miền Phổ Quát) kết nối toàn bộ Skills, Rules, Workspace Profile và Governance."
---

# Quy Trình Tinh Chỉnh Đệ Quy Harness² (Project-Agnostic Recursive Harnessing)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Harness² c1..c8 & 6 Universal Experience Domains)_

## 1. Tra Cứu Tri Thức Đầu Luồng (`Workspace Profile` + `Experience Library R`)
Trước khi bắt đầu bất kỳ quy trình nào (`/brainstorm`, `/grill-me`, `/write-plan`, `/execute-plan`, `/debug`, `/tdd`, `/code-review`):
1. Đọc `.agents/workspace/workspace-profile.md` (nếu chưa có, chạy `.agents/skills/workspace-onboarding/SKILL.md` để xin quyền quét).
2. Xác định miền kỹ thuật tương ứng trong `.agents/library/<domain>/INDEX.md`:
   - `backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`.
   - Nếu khớp `cue`, đọc `EXPERIENCE.md` để kế thừa `lesson` và `evidence`.

## 2. Đệ Quy Cấp Tác Vụ (`Propose [INV vs DOM] – Probe – Compose`)
- **Chiều `INV` (Ưu tiên cho lỗi cơ học)**: Tự động hóa bằng linter, typecheck, test, script tất định `.agents/scripts/` (`c7`), subagent cô lập (`c5`), hoặc lifecycle hook `.agents/hooks/hooks.json` (`c8`).
- **Chiều `DOM` (Tri thức nghiệp vụ & Phán đoán)**: Chuẩn hóa vào `.agents/skills/*/SKILL.md` (`c6`), `.agents/artifacts/anti-patterns.md` hoặc `.agents/rules/*.md` (`c3`).
- **Context Cost Hierarchy**: `Skill On-Demand (c6)` $\succ$ `Script (c7)` $\succ$ `Subagent (c5)` $\succ$ `Hook (c8)` $\succ$ `Always-On Prose (c1/c3 — giữ <= 24,000 chars)`.

## 3. Đệ Quy Cấp Hệ Thống & Kiểm Toán
- Sau các phiên sửa lỗi quan trọng, tối ưu hiệu năng hoặc chốt quyết định kiến trúc mới, ghi bài học vào `.agents/library/<domain>/` với đủ 3 trường `cue`, `lesson`, `evidence` theo `/learn` hoặc `/retro`.
- Xác thực toàn vẹn bề mặt:
  ```bash
  python3 .agents/scripts/check-harness2-surface.py
  bash .agents/scripts/check-governance.sh
  ```
