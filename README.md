# cnow-ai-kit (v4.0 — Project-Agnostic Global AI Engineering Kit)

**Bộ Global AI Governance, Skills, Rules, Subagents, Harness² (`c1..c8` + Experience Library) & First-Run Workspace Auto-Discovery** cho toàn bộ **6 vị trí IT** (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`) — **100% độc lập với dự án**, cài được ngay sang bất kỳ codebase mới nào (Node/TypeScript, Python, Go, Rust, Java, PHP; Single-Repo, Monorepo hoặc Multi-Repo).

### Điểm nổi bật của kiến trúc `v4.0.0` (Tháng 12/2026)

- **Frontier Models 12/2026 & Effort Control**: Hỗ trợ preset thế hệ mới **`gemini-neon`**, **`gemini-carbon`**, **`claude-5.6`** (Opus 5.6 / Sonnet 5.6 / Haiku 5.5), **`gpt-6.3-astra`** (an toàn ngưỡng `272K` short-context cliff + mẫu GCBC), cùng `hybrid` và `auto` — tự động gán `effort: high` cho Architect/Reviewer/Integration/QA-Debugger và `effort: medium` cho Implementers/BA/UIUX/DevOps.
- **Hybrid 3-Tier Context-Rot Safe**: `AGENTS.md` được biên dịch động theo từng vai trò (**0 dead links**, giữ Always-On **~5.5K / 8,000 chars**); 10 Rules path-scoped dùng single-string brace expansion `{a,b}` (Claude Code, Cursor, VS Code); **47 Canonical Skills** chuẩn `agentskills.io` (Progressive Disclosure, 0 trùng lặp trigger).
- **Chống Skill Shadowing (SkillsBench 2026)**: Mặc định chỉ cài **6–12 Core Skills/role** trên IDE/CLI để giữ độ chính xác định tuyến tối đa (bật đủ 47 qua `--all-skills` hoặc Web UI); riêng **App Bundle** (`Claude Projects` / `Gemini Gems`) luôn tự động xuất **FULL role skills** (`skills + optionalSkills`).
- **Zero-Dependency Cross-Platform Guardrail Hooks**: Chuyển hoàn toàn sang Node.js (`hook-guard.mjs` + `check-governance.mjs`), không phụ thuộc Bash/Python; chặn lệnh Git/SQL hủy diệt & đọc `.env*` bí mật nhưng **whitelist** `.env.example`, `.env.sample`, `.env.template`, `.env.dist`.
- **Smart Workspace Auto-Discovery**: Xin quyền tường minh trước khi quét; tự đọc `codegraph.json` (`exclude`) + `.cnow-scan-ignore` + cờ `--exclude <dirs>`; tự phân tầng repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`) và hỗ trợ Standard / Deep Scan (`ORM/Schema` + `API Surface`).
- **Interactive Mandatory Grilling (Popup UX) & Zero Project Leakage**: Khi thiếu thông tin, AI mở popup hỏi đáp trực quan (`ask_question` / `AskUserQuestion`, gắn sẵn `(Recommended)`) trước khi code; khóa zero-leak tự động bằng `npm run audit:global`.

Chạy trực tiếp bằng `npx` từ GitHub (`git@github.com:tungphamit/cnow-ai-kit.git`) — **zero-dependency**, hỗ trợ **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle** (Claude Projects / Gemini Gems).

---

## 1. Cài Đặt & Quét Workspace Lần Đầu

Yêu cầu: **Node.js >= 18** *(khuyến nghị **Node >= 20** cho Playwright / Chrome DevTools MCP)*, **Git**. *(Python 3 chỉ tùy chọn khi chạy `webapp-testing/scripts/with_server.py`.)*

### Cách 1: Interactive Wizard (Cài đặt + Xin quyền quét workspace ngay)

```bash
npx github:tungphamit/cnow-ai-kit init --interactive
```

### Cách 2: Lệnh CLI trực tiếp (hỗ trợ Frontier Models, `--all-skills`, `--exclude`)

```bash
# Cài bộ kỹ năng theo vai trò (mặc định 6–12 Core Skills chống Skill Shadowing)
# Khi chạy trên terminal (TTY), hệ thống tự hỏi lựa chọn quét dự án (Standard / Deep / Bỏ qua)
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model gemini-neon

# Chọn preset Frontier khác: claude-5.6 | gpt-6.3-astra | gemini-carbon | hybrid | auto
npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model claude-5.6

# Cài đủ cả Optional Skill Packs (thay vì chỉ 6–12 Core Skills):
npx github:tungphamit/cnow-ai-kit init --role developer --all-skills

# Cài + quét sâu tự động trong CI/non-interactive (loại trừ thư mục thử nghiệm):
npx github:tungphamit/cnow-ai-kit init --role techlead --scan --deep --exclude legacy,sandbox --yes

# Cài nhanh bỏ qua bước hỏi quét:
npx github:tungphamit/cnow-ai-kit init --role developer --no-scan
```

### Cách 3: Giao diện Web cục bộ trực quan (`Setup & Knowledge Studio`)

```bash
npx github:tungphamit/cnow-ai-kit ui
```

Local Web UI cung cấp 1-click cài đặt theo vai trò (hiển thị rõ `Core vs Full Skills`), chọn preset Frontier 12/2026 kèm bảng `Model + Effort`, cấu hình MCP, quét dự án hỗ trợ `--exclude`, xem Diff/Rollback, tra cứu **Kho Kiến thức (47 Skills · 10 Rules · 9 Subagents)** và đóng góp bài học Harness².

---

## 2. Cơ Chế Xin Quyền & Khởi Tạo Tri Thức Dự Án

Khi chạy `init` (trên terminal), `scan` hoặc khi AI Agent mở phiên đầu trên workspace chưa có `.agents/workspace/workspace-profile.md`:

1. **Xin quyền minh bạch & chọn mức quét**: Hiển thị rõ thư mục sẽ quét (độ sâu tối đa 2) và cho chọn **Standard** (manifest, package/version, scripts, Git, mô tả `README.md`, cây thư mục chính) hoặc **Deep** (quét thêm cấu trúc **ORM/Schema** như `schema.prisma`, `*.schema.ts`, `*.entity.ts`, `models.py` & **Kiến trúc API** như `openapi/swagger`, `*.graphql`, `*.proto`, `*.controller.ts`, `routes/`, `app/`/`pages/`). **Tuyệt đối bỏ qua** `.env*`, `*.key`, `*.pem`, `secrets*`, `node_modules/`, `dist/`, `.next/`.
2. **Tự động lọc & phân tầng đa repo**: Đọc chung danh sách loại trừ từ `codegraph.json`, `.cnow-scan-ignore` và cờ `--exclude <dirs>`; tự phân loại **Single-Repo / Monorepo / Multi-Repo** và phân tầng từng repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`).
3. **Ghi nhớ On-Demand**: Lưu vào `.agents/workspace/workspace-profile.{md,json}` (không làm phình `AGENTS.md` Always-On) và khởi tạo 6 miền `.agents/library/` rỗng (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`) để tích lũy bài học riêng của chính dự án đó qua `/learn` và `/retro`.

---

## 3. Chuẩn Hóa 6 Vị Trí IT & Spec-Driven Development (SDD 6 Gates)

| Vai trò (`--role`) | Core / Full Skills | Artifact chuẩn (`docs/specs/<TICKET-ID>/`) | Trọng tâm hỗ trợ AI |
| :--- | :---: | :--- | :--- |
| **`ba`** | **7 / 16** | `<TICKET-ID>-prd.md` | Phỏng vấn ngược popup (`grill-me`), Product Discovery, PRD, AC `Given-When-Then`, Domain Glossary *(App Bundle xuất đủ 16 skills gồm Story Mapping, RICE/WSJF, JTBD, BPMN)* |
| **`uiux`** | **6 / 9** | `<TICKET-ID>-design-spec.md` | Design Tokens, 4 CSV offline `ui-ux-pro-max` (196 KB) + Figma/Stitch MCP, 5 trạng thái UI, Responsive Mobile-First, WCAG 2.1 AA, Web Quality |
| **`techlead`** | **12 / 47** | `<TICKET-ID>-plan.md` & `ADR-XXXX.md` | Truy vết E2E (`CodeGraph`), Design It Twice, Trade-off Matrix, Review 5 chiều, Harness² `c1..c8` (`--all-skills` cài đủ 47) |
| **`developer`** | **12 / 23** | `<TICKET-ID>-handoff.md` | Brainstorm & Grill-Me làm rõ Jira/message BA-PM-PO (Gate 0), `worktree`, `webapp-testing`, `tdd`, `debug` 4 pha, `code-review` fresh-context & `systems-architect` |
| **`qc`** | **8 / 15** | `<TICKET-ID>-qa-report.md` | Test Matrix, Exploratory QA, Playwright E2E (`webapp-testing` + `with_server.py`), OWASP Top 10 (2025), Bug Triage; `qa-debugger` chạy trong `isolation: worktree` (`maxTurns: 20`) |
| **`devops`** | **7 / 13** | `<TICKET-ID>-release-runbook.md` | CI/CD Diagnosis, Incident Runbook, Release & Rollback Runbook, kiểm chứng `verify` & `finish-branch` |

---

## 4. Các Lệnh Quản Trị & Kiểm Chứng

```bash
# Quét lại workspace (hỗ trợ --deep và --exclude; tự đọc codegraph.json & .cnow-scan-ignore)
npx github:tungphamit/cnow-ai-kit scan --deep --exclude legacy,sandbox

# Cấu hình & cài đặt MCP Servers: Jira (Cloud OAuth / Server PAT), Playwright (+ Chromium), Chrome DevTools & CodeGraph
npx github:tungphamit/cnow-ai-kit mcp-setup
npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-cloud,codegraph --install-chromium --init-codegraph

# Kiểm tra sức khỏe workspace, hồ sơ dự án, MCP/Playwright/Chrome & bề mặt Harness² c1..c8
npx github:tungphamit/cnow-ai-kit doctor

# Khởi tạo 6 Gates SDD cho bất kỳ mã ticket nào & xem tiến độ
npx github:tungphamit/cnow-ai-kit spec init PROJ-101
npx github:tungphamit/cnow-ai-kit spec status PROJ-101

# Cắm Read-Only MCP Server (đọc động workspace-profile, tìm kiếm global skills, check spec gates)
claude mcp add workspace-kit -- npx -y github:tungphamit/cnow-ai-kit mcp

# Quản lý Model AI Preset (Frontier 12/2026), phiên bản & gỡ cài đặt an toàn
npx github:tungphamit/cnow-ai-kit model list
npx github:tungphamit/cnow-ai-kit model set gemini-neon   # hoặc: gemini-carbon | claude-5.6 | gpt-6.3-astra | hybrid | auto
npx github:tungphamit/cnow-ai-kit check-update
npx github:tungphamit/cnow-ai-kit diff
npx github:tungphamit/cnow-ai-kit upgrade
npx github:tungphamit/cnow-ai-kit rollback
npx github:tungphamit/cnow-ai-kit uninstall
```

---

## 5. Tài Liệu Hướng Dẫn Chi Tiết

- [Hướng dẫn Bắt đầu & Ví dụ Thực chiến (`PROJ-101`)](./docs/GETTING-STARTED-EXAMPLES.md)
- [Playbook Spec-Driven Development (Gate 0 → Gate 6)](./docs/SPEC-DRIVEN-PLAYBOOK.md)
- [Danh mục 47 Canonical Skills, 10 Rules & 9 Subagents](./docs/SKILL-CATALOG.md)
- [Hướng dẫn Cài đặt & Kết nối MCP (Jira, Playwright, Chrome DevTools, CodeGraph)](./docs/MCP-SETUP-GUIDE.md)
- [Lịch sử phiên bản (`CHANGELOG.md`)](./templates/.agents/CHANGELOG.md)

---

## 6. Kiểm Toán & Phát Hành (Maintainer)

```bash
cd <path-to-cnow-ai-kit>

# 1. Quét Zero-Leak & Always-On Context Budget (<= 8,000 chars)
npm run audit:global

# 2. Chạy toàn bộ test suite (E2E CLI, Hooks/Adapters, Skill Trigger Eval, Web UI, MCP)
npm test
```
