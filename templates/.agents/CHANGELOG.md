# Global AI Kit Changelog

## 4.0.0 (2026-12-24)
- **Frontier Models 12/2026 & Effort Control**: Bổ sung bộ preset mới `gemini-neon`, `gemini-carbon`, `claude-5.6` (Opus 5.6 / Sonnet 5.6 / Haiku 5.5), `gpt-6.3-astra` (an toàn ngưỡng 272K short-context cliff + mẫu GCBC), cập nhật `hybrid` và giữ tương thích ngược các alias cũ. Tự động biên dịch `effortOverrides` (`high` cho `systems-architect`, `code-reviewer`, `integration-specialist`, `qa-debugger`; `medium` cho Implementers/BA/UIUX/DevOps) và nâng `qa-debugger` từ `flash` lên `pro`/`sonnet`.
- **Hybrid 3-Tier Context-Rot Safe**: `AGENTS.md` biên dịch động theo đúng role (**0 dead links** trên cả 6 vai trò, Always-On chỉ **~5.5K / 8,000 chars**), giọng điềm tĩnh GCBC, tách bạch `MEMORY.md` vs `.agents/library/`.
- **47 Canonical Skills (Chống Skill Shadowing — SkillsBench 2026)**: Hợp nhất toàn bộ skill trùng lặp trigger (`0` duplicate, chuẩn `agentskills.io`, `<= 420` dòng, `description <= 185` chars); mặc định chỉ cài **6–12 Core Skills/role** trên IDE/CLI (bật đủ qua `--all-skills` hoặc Web UI), riêng **App Bundle** (`Claude Projects` / `Gemini Gems`) luôn tự động xuất **FULL role skills** (`skills + optionalSkills`).
- **Curated `ui-ux-pro-max` Offline Refs (196 KB)**: Giữ 4 file CSV cốt lõi (`colors.csv`, `typography.csv`, `ui-reasoning.csv`, `ux-guidelines.csv`) kết hợp Figma/Stitch/Chrome DevTools MCP, cắt tổng dung lượng `templates/` xuống dưới `1 MB`.
- **Path-Scoped Rules không rơi glob**: Biên dịch danh sách `paths:` thành 1 chuỗi brace-expansion `{a,b}` cho Claude Code & Cursor (giữ 100% globs, né bug mảng YAML nhiều phần tử).
- **Zero-Dependency Cross-Platform Node.js Guardrails**: Thay hook/script Bash-Python bằng `hook-guard.mjs` & `check-governance.mjs` chạy thuần Node.js; whitelist `.env.example`, `.env.sample`, `.env.template`, `.env.dist` nhưng vẫn chặn cứng đọc `.env*` bí mật.
- **Least-Privilege cho 9 Subagents**: Áp `maxTurns` cho 9/9 subagents, `disallowedTools` cho các agent chỉ đọc/không chạy shell (`systems-architect`, `code-reviewer`, `ba-business-analyst`, `uiux-design-specialist`) và `isolation: worktree` cho `qa-debugger`.
- **Workspace Scanner đa repo thông minh**: Tự đọc `codegraph.json` (`exclude`) + `.cnow-scan-ignore` + cờ `--exclude <dirs>`; tự phân tầng repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`).
- **Local Web UI v4.0**: Nâng cấp Role Cards (`Core vs Full skills`), nhóm Model Preset Frontier 12/2026 kèm bảng xem trước `Model + Effort`, sửa layout toggle grid, thêm ô `--exclude` ở Bước 5 và nâng cấp Tab Kho Kiến thức hỗ trợ tra cứu đầy đủ **Skills (47) · Rules (10) · Subagents (9)**.

## 3.2.1 (2026-12-23)
- Cưỡng chế **Chính sách Phân vai Subagent theo 3 Pha** trên `AGENTS.md`, `code-review.md`, `role-baseline-techlead-senior.md` và `code-review/SKILL.md`:
  - Khảo sát đa repo/package ($\ge 2$ repo): bắt buộc giao đọc rộng cho `research` (`flash`) hoặc `systems-architect` (`inherit`/`pro`) để chống phình ngữ cảnh Agent chính.
  - Nghiệm thu độc lập: tác vụ lớn/trọng yếu ($\ge 2$ repo, $\ge 5$ file, $\ge 150$ dòng diff, hoặc chạm đường găng bảo mật/tài chính/tồn kho/đơn hàng/consumer/schema) bắt buộc gọi subagent `code-reviewer` trong **fresh context window**.

## 3.2.0 (2026-12-23)
- Tích hợp sẵn **MCP Servers cho Jira, Playwright & Chrome DevTools** (non-destructive merge vào `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json` và mẫu Antigravity `.agents/mcp-config.antigravity.example.json`):
  - **Jira Cloud (Atlassian Official Remote MCP — OAuth 2.1)** & **Jira Server/Data Center (`sooperset/mcp-atlassian` qua `uvx` dùng biến môi trường an toàn)**.
  - **Playwright MCP (`@playwright/mcp@latest`)** kèm cờ `--install-chromium` tải sẵn trình duyệt Chromium.
  - **Chrome DevTools MCP (`chrome-devtools-mcp@latest`)** debug Console/Network/Core Web Vitals.
- Bổ sung lệnh mới `mcp-setup`, tùy chọn `--no-mcp`/`--mcp`/`--install-chromium`, kiểm tra sẵn sàng trình duyệt & MCP trong `doctor`, mục cấu hình MCP trong Local Web UI (`/api/mcp-setup`), dọn sạch bảo toàn MCP riêng của user khi `uninstall`, và cẩm nang hướng dẫn chi tiết `.agents/docs/MCP-SETUP-GUIDE.md`.

## 3.1.1 (2026-12-23)
- Bổ sung **Chế độ Developer Requirement Intake (Jira / Message từ BA, PM, PO)** trực tiếp vào `grill-me`, `brainstorm`, 3 Developer Subagents (`backend-engineer`, `frontend-engineer`, `integration-specialist`), `spec-driven-development.md` và SDD Playbook:
  - Tự khảo sát codebase trước (*Zero Fact Questions*) rồi soi 6 điểm mù nghiệp vụ hay thiếu trong ticket/tin nhắn.
  - Tách rõ **2 đầu ra**: (1) Popup `ask_question`/`AskUserQuestion` chốt quyết định kỹ thuật (*Design It Twice*) với Developer và (2) Bản nháp câu hỏi nghiệp vụ gắn `[BLOCKING]`/`[NON-BLOCKING]` kèm phương án `(Đề xuất)` A/B để Developer copy-paste gửi thẳng lên Jira/Chat cho BA, PM, PO xác nhận trước khi lập plan & viết code.

## 3.1.0 (2026-12-23)
- Bổ sung **10 Global Skills nổi tiếng từ cộng đồng GitHub (đối chiếu trực tiếp từ nguồn gốc & chuẩn hóa Tiếng Việt 100% Project-Agnostic)** nâng tổng số lên **57 Global Skills**:
  - **5 QC / QA Skills**: `webapp-testing` (`anthropics/skills` kèm script `scripts/with_server.py`), `qa-exploratory-testing` (`garrytan/gstack` `/qa` + `qualiow` + `petrkindlmann/qa-skills`), `playwright-e2e-automation` (`lackeyjb/playwright-skill` + `petrkindlmann/qa-skills`), `qa-bug-triage-report` (`petrkindlmann/qa-skills` + `gstack`), `qa-security-owasp-audit` (`petrkindlmann/qa-skills` + OWASP Top 10 2025).
  - **5 BA / PO Skills**: `ba-product-discovery` (`garrytan/gstack` `/office-hours` & `/plan-ceo-review` + `rohanpatriot/product-skills`), `ba-user-story-mapping` (`rohanpatriot` + `phuryn/pm-skills` + `deanpeters/Product-Manager-Skills`), `ba-prioritization-frameworks` (`phuryn/pm-skills` + `alirezarezvani/claude-skills`), `ba-jtbd-requirements` (`phuryn/pm-skills` + `rohanpatriot` + `deanpeters`), `ba-process-modeling-bpmn` (IIBA BABOK + `deanpeters`).
- Tích hợp **lựa chọn quét dự án (Standard / Deep Scan — ORM/Schema & API Surface / Bỏ qua)** trực tiếp trong quá trình cài đặt (`init` trên TTY, `--deep`/`--no-scan`, Web UI 1-click cài đặt kèm quét).

## 3.0.0 (2026-12-23)
- Tái kiến trúc toàn bộ bộ kit sang **100% Project-Agnostic Global SSOT** (không chứa tên dự án cụ thể, phiên bản package cứng hay mã lỗi nội bộ).
- Bổ sung cơ chế **First-Run Workspace Discovery** (xin quyền tường minh qua CLI `scan`/`wizard` và AI popup `ask_question`/`AskUserQuestion`) để tự động quét Single-Repo, Monorepo, Multi-Repo và nạp tri thức vào `.agents/workspace/workspace-profile.{md,json}`.
- Chuẩn hóa **Mandatory Reverse-Interview Gate** ưu tiên giao diện popup trực quan (`ask_question` / `AskUserQuestion` kèm `(Recommended)`).
- Khởi tạo **Experience Library 6 miền kỹ thuật phổ quát** (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`) sạch để mỗi dự án tích lũy tri thức riêng qua `/learn` và `/retro`.
