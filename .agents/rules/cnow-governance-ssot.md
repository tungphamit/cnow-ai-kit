---
trigger: model_decision
description: "Kích hoạt khi cập nhật, tạo mới hoặc kiểm tra các file quản trị AI Agent (AGENTS.md, GEMINI.md, CLAUDE.md, CURSOR.md, .agents/rules/*, .agents/skills/*, .agents/agents/*)."
---

# Governance Single-Source-of-Truth (SSOT) & Harness² Surface cho Cnow (Workspace Cnow)

_Last updated: 2026-10-23 (v5 — Tích hợp Kiến trúc Bề mặt c1..c8, Ngân sách Ngữ cảnh Always-On <= 24,000 chars & Experience Library 6 Domains theo Google Research Harness²)_

Quy tắc meta để giữ bộ rule/skill/library nhất quán giữa mọi AI agent (Gemini, Claude, Codex/ChatGPT, Cursor, Antigravity) trong workspace Cnow (thư mục codebase `/Users/tungpham/cnow-ai-kit`).

## 1. Nguồn sự thật duy nhất & Bề mặt `c1..c8` (Canonical SSOT & Harness² Surface)
- **Canonical SSOT (`c1..c8` + `Library R`)** = `AGENTS.md` (`c1`) + `.agents/rules/cnow-governance-ssot.md` (`c2`) + `.agents/rules/*` & `.agents/artifacts/*` (`c3`) + `.agents/AGENTS.md` (`c4`) + `.agents/agents/*` (`c5`) + `.agents/skills/*` (`c6`) + `.agents/scripts/*` (`c7`) + `.agents/hooks/hooks.json` (`c8`) + `.agents/library/*` (`Experience Library R`) + `.agents/harness.yaml`.
- File vendor (`GEMINI.md`, `CLAUDE.md`, `CURSOR.md`) là **adapter mỏng**: chỉ chứa
  (a) ngôn ngữ phản hồi (Tiếng Việt), (b) vai trò/thế mạnh vendor, (c) link trỏ về canonical.
- **CẤM** sao chép nội dung rule, danh sách DO/DON'T, hay số liệu phiên bản package vào file vendor.

## 2. Chống Rule Drift & Bảo vệ Ngân sách Ngữ cảnh Always-On (`c1..c8` Cost Hierarchy)
- KHÔNG hardcode con số đếm được hoặc phiên bản trong file vendor — chỉ trỏ link tới nơi canonical.
- **Giới hạn cứng Always-On (`<= 24,000 chars`)**: Tổng dung lượng `AGENTS.md` + `.agents/AGENTS.md` không được vượt quá 24,000 ký tự để tránh cạnh tranh ngân sách đầu ra của mô hình.
- **Thứ tự ưu tiên khi bổ sung tri thức/quy trình mới (Context Cost Hierarchy)**:
  1. **Skill On-Demand (`c6` — `.agents/skills/<name>/SKILL.md`)** hoặc **Experience Library (`R` — `.agents/library/<domain>/`)**: Tốn 0 token cho đến khi khớp tình huống kích hoạt (`cue` / `Trigger Line`).
  2. **Deterministic Script (`c7` — `.agents/scripts/*`)**: Thực thi tất định qua Bash/Python cho các bước kiểm toán cơ học.
  3. **Subagent Cô lập (`c5` — `.agents/agents/*.md`)**: Dành cho tác vụ có Input lớn $\rightarrow$ Output tóm tắt nhỏ.
  4. **Tool-Loop Hook (`c8` — `.agents/hooks/hooks.json`)**: Cưỡng chế tự động bên trong vòng lặp công cụ (`PreToolUse` / `PostToolUse`).
  5. **Always-On Prose (`c1`/`c3` — `AGENTS.md`)**: Đắt đỏ nhất — chỉ dùng cho quy tắc áp dụng trên mọi lượt chạy; thêm 1 dòng phải rút gọn 1 dòng tương ứng.
- Mọi file rule/skill phải có header version `vN (YYYY-MM-DD)`.
- Trước khi sửa một rule, chạy `rg` để chắc chắn rule đó không có bản sao ở file khác:
  ```bash
  rg -n "<cụm từ đặc trưng của rule>" /Users/tungpham/cnow-ai-kit --glob='*.md'
  ```

## 3. Quy trình thay đổi Governance & Phản tư Bài học (`Experience Reflection`)
1. Sửa tại canonical (`rule` / `skill` / `script` / `hooks.json` / `library/<domain>/` tương ứng).
2. Nếu ghi nhận bài học thực nghiệm vào `.agents/library/<domain>/harnesses/<task>/EXPERIENCE.md`, bắt buộc có đủ 3 trường: `- **cue**:`, `- **lesson**:`, `- **evidence**:` và cập nhật `<domain>/INDEX.md`.
3. Cập nhật header version của file đã sửa và ghi tóm tắt vào `.agents/CHANGELOG.md`.
4. Nếu thay đổi ảnh hưởng adapter vendor, chỉ cập nhật **link**, không copy nội dung.
5. Chạy self-check (bao gồm cả `check-harness2-surface.py`) trước khi handoff — phải PASS 100%:
   ```bash
   bash .agents/scripts/check-governance.sh
   ```
