---
trigger: model_decision
description: "Chính sách Canonical SSOT vs Vendor Adapter, Progressive Disclosure và kiểm soát Context Budget."
paths:
  - ".agents/**"
  - "AGENTS.md"
  - "CLAUDE.md"
  - "GEMINI.md"
  - "CURSOR.md"
---

# Governance Single-Source-of-Truth (SSOT) & Harness² Surface

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Global SSOT & First-Run Workspace Discovery)_

Quy tắc meta giữ bộ rule/skill/library nhất quán giữa mọi AI agent (Antigravity/Gemini, Claude Code, Codex, Cursor, VS Code Copilot).

## 1. Nguồn Sự Thật Duy Nhất & Bề Mặt `c1..c8`
- **Canonical SSOT (`c1..c8` + `Library R` + `Workspace Memory`)**:
  - `AGENTS.md` (`c1`), `.agents/rules/governance-ssot.md` (`c2`), `.agents/rules/*` & `.agents/artifacts/*` (`c3`), `.agents/AGENTS.md` (`c4`), `.agents/agents/*` (`c5`), `.agents/skills/*` (`c6`), `.agents/scripts/*` (`c7`), `.agents/hooks/hooks.json` (`c8`), `.agents/library/*` (`Experience Library R`), `.agents/workspace/workspace-profile.{md,json}` (`Workspace Memory`), và `.agents/harness.yaml`.
- File vendor (`GEMINI.md`, `CLAUDE.md`, `CURSOR.md`) là **adapter mỏng** ($\le 40$ dòng): chỉ nêu ngôn ngữ phản hồi, ưu tiên popup hỏi đáp và link trỏ về canonical.
- **CẤM** sao chép nội dung rule, danh sách DO/DON'T hoặc thông tin phiên bản package cứng vào file vendor hay global rules. Mọi dữ liệu cụ thể về repo/package/version sống tại `.agents/workspace/workspace-profile.{md,json}`.

## 2. Bảo Vệ Ngân Sách Ngữ Cảnh Always-On ($\le 24,000$ chars)
- Tổng dung lượng `AGENTS.md` + `.agents/AGENTS.md` không vượt quá `24,000` ký tự.
- **Thứ tự ưu tiên tiết kiệm ngữ cảnh (Context Cost Hierarchy)**:
  1. **Skill On-Demand (`c6`)** & **Experience Library (`R`)** & **Workspace Profile**: 0 token cho tới khi khớp tình huống.
  2. **Deterministic Script (`c7`)** / Linter / CI check: ưu tiên cho lỗi cơ học (mechanical violations).
  3. **Subagent Cô lập (`c5`)**: cho tác vụ đọc nhiều $\rightarrow$ tóm tắt gọn hoặc review trong fresh context window.
  4. **Tool-Loop Hook (`c8`)**: cưỡng chế tự động `PreToolUse` / `PostToolUse`.
  5. **Always-On Prose (`c1`/`c3`)**: đắt nhất — chỉ giữ nguyên tắc bất biến áp dụng mọi lượt.

## 3. Quy Trình Cập Nhật & Phản Tư (`Experience Reflection`)
1. Mọi thay đổi quy tắc sửa duy nhất tại canonical; cập nhật version header `_Last updated: YYYY-MM-DD (vN)_`.
2. Khi ghi bài học thực nghiệm vào `.agents/library/<domain>/harnesses/<task>/EXPERIENCE.md`, bắt buộc đủ 3 trường: `- **cue**:`, `- **lesson**:`, `- **evidence**:`, có thư mục `harness/`, và đăng ký vào `<domain>/INDEX.md`.
3. Xác thực 100% trước khi bàn giao: `bash .agents/scripts/check-governance.sh`.
