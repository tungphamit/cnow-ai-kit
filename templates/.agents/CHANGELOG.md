# Global AI Kit Changelog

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
