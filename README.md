# cnow-ai-kit (v3.2 — Project-Agnostic Global AI Engineering Kit)

**Bộ Global AI Governance, Skills, Rules, Subagents, Harness² (`c1..c8` + Experience Library) & First-Run Workspace Auto-Discovery** cho toàn bộ **6 vị trí IT** (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`) — **100% độc lập với dự án**, cài được ngay sang bất kỳ codebase mới nào (Node/TypeScript, Python, Go, Rust, Java, PHP; Single-Repo, Monorepo hoặc Multi-Repo).

- **Zero Project Leakage**: Không chứa tên thương hiệu, đối tác cụ thể, phiên bản package cứng hay mã lỗi nội bộ của dự án cũ (được khóa tự động bằng `npm run audit:global`).
- **First-Run Consent & Workspace Auto-Discovery**: Lần đầu chạy (qua CLI `scan`/`wizard` hoặc khi AI Agent vào phiên mới), hệ thống **phỏng vấn xin quyền truy cập rõ ràng** (cam kết bỏ qua `.env*`/secrets) rồi quét toàn bộ dự án trong workspace để tự động nạp package, version, runtime, scripts và nhánh Git vào `.agents/workspace/workspace-profile.{md,json}`.
- **Interactive Mandatory Grilling (Popup UX)**: Khi thiếu thông tin hoặc còn quyết định mở, AI **không tự đoán mặc định** mà mở popup hỏi đáp trực quan (`ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code, gắn sẵn `(Recommended)`) để chốt phương án rõ ràng và kế hoạch triển khai đầy đủ trước khi code.

Chạy trực tiếp bằng `npx` từ GitHub (`git@github.com:tungphamit/cnow-ai-kit.git`) — **zero-dependency**, hỗ trợ **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle** (Claude Projects / Gemini Gems).

---

## 1. Cài Đặt & Quét Workspace Lần Đầu

Yêu cầu: **Node.js >= 18**, **Python 3**, **Git**, **Bash**.

### Cách 1: Interactive Wizard (Cài đặt + Xin quyền quét workspace ngay)

```bash
npx github:tungphamit/cnow-ai-kit init --interactive
```

### Cách 2: Lệnh CLI trực tiếp (tự động hỏi lựa chọn quét trên terminal)

```bash
# Cài bộ kỹ năng theo vai trò — khi chạy trên terminal (TTY), hệ thống sẽ tự hỏi lựa chọn quét dự án:
#   [1] Quét tiêu chuẩn (Recommended): Manifest, version, scripts, Git, README & cây thư mục
#   [2] Quét sâu (Deep): Thêm cấu trúc ORM/Schema & Kiến trúc API
#   [3] Bỏ qua lúc này
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid

# Bỏ qua bước hỏi quét khi không cần:
npx github:tungphamit/cnow-ai-kit init --role developer --no-scan

# Quét tự động trong CI/non-interactive (hoặc quét sâu thêm ORM/Schema & API):
npx github:tungphamit/cnow-ai-kit init --role techlead --scan --deep --yes
npx github:tungphamit/cnow-ai-kit scan --deep
```

### Cách 3: Giao diện Web cục bộ trực quan (1-click Cài đặt + Chọn quét & nạp dữ liệu)

```bash
npx github:tungphamit/cnow-ai-kit ui
```

---

## 2. Cơ Chế Xin Quyền & Khởi Tạo Tri Thức Dự Án

Khi chạy `init` (trên terminal), `scan` hoặc khi AI Agent mở phiên đầu trên workspace chưa có `.agents/workspace/workspace-profile.md`:

1. **Xin quyền minh bạch & chọn mức quét**: Hiển thị rõ thư mục sẽ quét (độ sâu tối đa 2) và cho chọn **Standard** (manifest, package/version, scripts, Git, mô tả `README.md`, cây thư mục chính) hoặc **Deep** (quét thêm cấu trúc **ORM/Schema** như `schema.prisma`, `*.schema.ts`, `*.entity.ts`, `models.py` & **Kiến trúc API** như `openapi/swagger`, `*.graphql`, `*.proto`, `*.controller.ts`, `routes/`, `app/`/`pages/`). Cam kết **tuyệt đối không đọc `.env*`, khóa bí mật, `node_modules/`, `dist/`, `.next/`**.
2. **Tự động nhận diện cấu trúc**: Phân loại **Single-Repo**, **Monorepo** (`pnpm-workspace.yaml`/`workspaces`/`turbo.json`) hoặc **Multi-Repo** và trích xuất phiên bản package/framework/scripts thực tế.
3. **Ghi nhớ On-Demand**: Lưu vào `.agents/workspace/workspace-profile.{md,json}` (không làm phình `AGENTS.md` Always-On) và khởi tạo 6 miền `.agents/library/` rỗng (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`) để tích lũy bài học riêng của chính dự án đó qua `/learn` và `/retro`.

---

## 3. Chuẩn Hóa 6 Vị Trí IT & Spec-Driven Development (SDD 6 Gates)

| Vai trò (`--role`) | Artifact chuẩn (`docs/specs/<TICKET-ID>/`) | Trọng tâm hỗ trợ AI                                                                     |
| :----------------- | :----------------------------------------- | :-------------------------------------------------------------------------------------- |
| **`ba`**           | `<TICKET-ID>-prd.md`                       | Phỏng vấn ngược popup, Product Discovery (OST/Premise Challenge), Story Mapping (INVEST), Prioritization (RICE/WSJF), JTBD, Process Modeling AS-IS/TO-BE, PRD & AC `Given-When-Then` |
| **`uiux`**         | `<TICKET-ID>-design-spec.md`               | Design Tokens, 5 trạng thái UI, Responsive Mobile-First, WCAG 2.1 AA, Web Quality                                                                                                      |
| **`techlead`**     | `<TICKET-ID>-plan.md` & `ADR-XXXX.md`      | Truy vết E2E, Design It Twice, Trade-off Matrix, Review 5 chiều, Harness² `c1..c8`                                                                                                     |
| **`developer`**    | `<TICKET-ID>-handoff.md`                   | Brainstorm & Grill-Me làm rõ Jira/message BA-PM-PO (kèm bản nháp hỏi ngược BA/PM/PO), Backend/Frontend/DB/S3/Payment, TDD, Playwright Webapp Testing, Debug 4 pha, Git Worktree        |
| **`qc`**           | `<TICKET-ID>-qa-report.md`                 | Test Matrix, Exploratory QA (`gstack`/Adversarial Evidence), Playwright E2E + `with_server.py` (`anthropics/skills`), OWASP Top 10 (2025) Security Audit, Bug Triage & Web Quality     |
| **`devops`**       | `<TICKET-ID>-release-runbook.md`           | CI/CD Diagnosis, Incident Runbook, Release & Rollback Runbook                           |

---

## 4. Các Lệnh Quản Trị & Kiểm Chứng

```bash
# Quét lại workspace sau khi thêm repo mới hoặc nâng cấp package
npx github:tungphamit/cnow-ai-kit scan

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

# Quản lý phiên bản, model preset & gỡ cài đặt an toàn
npx github:tungphamit/cnow-ai-kit check-update
npx github:tungphamit/cnow-ai-kit diff
npx github:tungphamit/cnow-ai-kit model set hybrid
npx github:tungphamit/cnow-ai-kit uninstall
```

> 📖 Xem hướng dẫn chi tiết từng bước kết nối **Jira MCP (Cloud OAuth & Server/DC PAT)**, **Playwright MCP + Chromium**, **Chrome DevTools MCP** và **CodeGraph MCP** cho cả Antigravity, Claude Code, VS Code & Cursor tại [docs/MCP-SETUP-GUIDE.md](./docs/MCP-SETUP-GUIDE.md) (tự động cài sẵn vào `.agents/docs/MCP-SETUP-GUIDE.md` của workspace).

---

## 5. Kiểm Toán & Phát Hành (Maintainer)

```bash
cd <path-to-cnow-ai-kit>

# 1. Quét Zero-Leak đảm bảo 0 từ khóa đặc thù dự án cũ / đường dẫn cá nhân / secrets
npm run audit:global

# 2. Chạy toàn bộ E2E tests (Scanner, Consent, Audit, 6 roles, 5 clients, Web UI, MCP)
npm test
```
