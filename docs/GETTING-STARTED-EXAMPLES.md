# Hướng Dẫn Sử Dụng & Ví Dụ Minh Họa Thực Chiến (`cnow-ai-kit v4.0.0`)

_Last updated: 2026-12-24 (`v4.0.0` — 100% Project-Agnostic Global Engineering Kit · Frontier Models 12/2026)_

Tài liệu này hướng dẫn từng bước cách cài đặt trên **bất kỳ dự án phần mềm nào** (Single-Repo, Monorepo hay Multi-Repo), chạy bước **xin quyền & quét workspace tự động**, và áp dụng quy trình **Spec-Driven Development (SDD)** qua ví dụ minh họa **`PROJ-101: Flash Sale Discount Quota`** trên **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle**.

---

## 1. Cài Đặt & Quét Workspace Lần Đầu (3 Phút)

Đứng tại thư mục gốc của bất kỳ dự án nào (VD: `~/projects/my-app`):

### 1.1. Cài đặt kèm Frontier Models, `--all-skills` & Lựa chọn Quét dự án
```bash
# Cách 1 — Cài nhanh 1 dòng (mặc định 6–12 Core Skills/role chống Skill Shadowing)
# Khi chạy trên terminal TTY, tự động hỏi chọn Standard / Deep / Bỏ qua
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model gemini-neon

# Các Frontier Model Presets (12/2026):
#   auto | hybrid | gemini-neon | gemini-carbon | claude-5.6 | gpt-6.3-astra
# (Vẫn tương thích ngược với claude-opus, claude-sonnet, claude-haiku, gemini-pro, gemini-flash)

# Cài thêm toàn bộ Optional Skill Packs (riêng --clients app-bundle luôn xuất FULL skills):
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model claude-5.6 --all-skills

# Cách 2 — Wizard tương tác chọn từng bước (vai trò, AI client, model preset, MCP, mức quét)
npx github:tungphamit/cnow-ai-kit init --interactive

# Cách 3 — Giao diện Web cục bộ (Setup & Knowledge Studio):
#   - Bước 1: Role cards kèm số lượng Core/Full skills
#   - Bước 3: Chọn Frontier Model + xem live bảng ánh xạ Subagent Model & Effort
#   - Bước 5: Checkbox chọn quét Standard/Deep + ô --exclude
#   - Tab 3: Tra cứu toàn bộ 47 Skills, 10 Rules & 9 Subagents
npx github:tungphamit/cnow-ai-kit ui

# Cờ điều khiển nhanh cho CI / non-interactive:
npx github:tungphamit/cnow-ai-kit init --role techlead --scan --deep --exclude legacy,sandbox --yes
npx github:tungphamit/cnow-ai-kit init --role developer --no-scan
```

### 1.2. Quét lại Workspace bất kỳ lúc nào (Standard / Deep + `--exclude`)
```bash
npx github:tungphamit/cnow-ai-kit scan
npx github:tungphamit/cnow-ai-kit scan --deep --exclude legacy,sandbox
```
> **Cam kết bảo mật & lọc thông minh của Workspace Scanner**:
> - Chỉ đọc các file whitelist an toàn (Standard: manifest, version, scripts, README đầu trang, cây thư mục, Docker/CI, git branch; Deep: thêm cấu trúc ORM/Schema & API).
> - **Tuyệt đối bỏ qua** `.env*`, `*.key`, `*.pem`, `secrets*`, `node_modules/`, `dist/`.
> - Tự động đọc danh sách loại trừ từ `codegraph.json` (`exclude`), `.cnow-scan-ignore` và cờ `--exclude <dirs>`; tự phân tầng mỗi repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`). Kết quả lưu tại `.agents/workspace/workspace-profile.{md,json}`.

### 1.3. Nâng cấp & Kiểm tra sức khỏe
```bash
npx github:tungphamit/cnow-ai-kit check-update
npx github:tungphamit/cnow-ai-kit diff
npx github:tungphamit/cnow-ai-kit upgrade
npx github:tungphamit/cnow-ai-kit doctor
node .agents/scripts/check-governance.mjs
```

---

## 2. Ví Dụ Minh Họa Đầu-Cuối: Ticket `PROJ-101` Qua Gate 0 + 6 Vị Trí IT

Giả sử dự án cần triển khai tính năng: **`PROJ-101` — Mã giảm giá Flash Sale giới hạn 100 lượt theo khung giờ**.

### Bước 0: Khởi tạo khung Spec 6 Gates theo mã Ticket của dự án
```bash
npx github:tungphamit/cnow-ai-kit spec init PROJ-101
```
Lệnh tạo sẵn thư mục `docs/specs/PROJ-101/` gồm 6 file chuẩn nối tiếp nhau:
- `PROJ-101-prd.md` (Gate 1 — BA)
- `PROJ-101-design-spec.md` (Gate 2 — UI/UX)
- `PROJ-101-plan.md` (Gate 3 — TechLead)
- `PROJ-101-handoff.md` (Gate 4 — Developer)
- `PROJ-101-qa-report.md` (Gate 5 — QC)
- `PROJ-101-release-runbook.md` (Gate 6 — DevOps)

---

### Bước 1 — Gate 0 (Popup Phỏng vấn Ngược) & BA / PO xuất PRD
Khi nhận yêu cầu còn điểm mở, AI **không tự suy diễn** mà mở **popup câu hỏi trực quan** (`ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code) kèm lựa chọn `(Recommended)` ở đầu:

> **Ví dụ AI hỏi ngược qua Popup trước khi chốt PRD & Plan:**
> - **Q1 (Phạm vi áp dụng)**: Hạn mức 100 lượt tính theo `(Recommended) Từng chiến dịch/tenant độc lập` hay `Toàn hệ thống dùng chung`?
> - **Q2 (Xung đột khuyến mãi)**: `(Recommended) Không cộng dồn, tự chọn mức giảm tốt nhất` hay `Cho phép cộng dồn nhiều mã`?
> - **Q3 (Hủy đơn hoàn lượt)**: `(Recommended) Hoàn lượt tự động khi hủy trước khi giao vận trong khung giờ` hay `Không hoàn lượt`?
> - **Q4 (Kiến trúc chống vượt hạn mức)**: `(Recommended) Atomic counter + Distributed Lock trên Redis` hay `Kiểm tra trực tiếp DB (có rủi ro race condition)`?

Sau khi người dùng bấm chọn trên popup, AI hoàn thiện `docs/specs/PROJ-101/PROJ-101-prd.md` với đủ `BR-xx` và `AC-xx` dạng `Given-When-Then`.

---

### Bước 2 — UI / UX Designer: Chuẩn hóa 5 trạng thái UI & WCAG 2.1 AA
**Prompt mẫu:**
> *"Đọc `docs/specs/PROJ-101/PROJ-101-prd.md` và `.agents/workspace/workspace-profile.md`. Dùng agent `uiux-design-specialist` và skill `uiux-design-spec-handoff` (tham chiếu `ui-ux-pro-max`) hoàn thiện `docs/specs/PROJ-101/PROJ-101-design-spec.md` với đủ 5 trạng thái UI (Empty, Loading, Success, Error, Disabled/Read-only) và chuẩn WCAG 2.1 AA."*

---

### Bước 3 — TechLead: Thiết kế 2 phương án & lập Plan có Global Constraints
**Prompt mẫu:**
> *"Đọc `PROJ-101-prd.md`, `PROJ-101-design-spec.md` và `.agents/workspace/workspace-profile.md`. Dùng agent `systems-architect` (ưu tiên `codegraph_explore` nếu có `.codegraph/`), tra `.agents/library/` và skill `write-plan` lập `docs/specs/PROJ-101/PROJ-101-plan.md` (Design It Twice + Trade-off Matrix + Bite-Sized Tasks + Closing Checks theo đúng scripts của dự án)."*

---

### Bước 4 — Developer: Grill-Me/Brainstorm Yêu cầu Jira → Worktree cô lập → TDD → Fresh-Context Review
**Khi Developer nhận trực tiếp Ticket Jira hoặc tin nhắn ngắn từ BA/PM/PO (chưa có PRD/Plan chi tiết):**
> *"Dùng skill `grill-me` và `brainstorm` phân tích nội dung Jira / tin nhắn từ PO dưới đây: [dán nội dung]. Kiểm tra code hiện tại trước, sau đó (1) mở popup chốt phương án kỹ thuật với tôi và (2) viết sẵn bản nháp câu hỏi nghiệp vụ (gắn `[BLOCKING]`/`[NON-BLOCKING]` kèm phương án Đề xuất A/B) để tôi gửi lại trên Jira cho BA/PO xác nhận trước khi lập plan."*

**Sau khi BA/PO xác nhận xong các câu `[BLOCKING]` và đã chốt Plan:**
> *"Dùng skill `worktree` tạo nhánh làm việc cô lập `feat/PROJ-101-flash-sale-quota` từ nhánh mặc định trong `workspace-profile.md`. Sau đó đọc `PROJ-101-plan.md`, dùng `execute-plan` và `tdd` triển khai từng task, chạy `code-review` (gọi `code-reviewer` trong fresh context nếu diff lớn/chạm đường găng), chạy `verify` (build/lint/test) và điền `docs/specs/PROJ-101/PROJ-101-handoff.md`."*

---

### Bước 5 — QC / QA: Ma trận Test Case Happy/Unhappy Path, Playwright E2E & OWASP Audit
**Prompt mẫu:**
> *"Đọc `PROJ-101-prd.md` và `PROJ-101-handoff.md`. Dùng agent `qa-debugger` (chạy cô lập trong worktree), skill `qc-test-plan-matrix`, `webapp-testing` và `qa-security-owasp-audit` lập ma trận test case ánh xạ 1-1 `AC-xx` + Unhappy Path (2 request đồng thời, RBAC 403, hết hạn khung giờ) vào `docs/specs/PROJ-101/PROJ-101-qa-report.md`."*

Kiểm tra nhanh tiến độ 6 Gates:
```bash
npx github:tungphamit/cnow-ai-kit spec status PROJ-101
```

---

### Bước 6 — DevOps / SRE: Release Runbook & Ghi nhận Bài học Cục bộ
**Prompt mẫu:**
> *"Đọc `PROJ-101-handoff.md` và `PROJ-101-qa-report.md`. Dùng agent `devops-sre-engineer` và skill `devops-release-readiness` hoàn thiện `docs/specs/PROJ-101/PROJ-101-release-runbook.md` (thứ tự deploy, biến môi trường, smoke test và kế hoạch rollback)."*

Sau khi release, chạy `/learn` hoặc `/retro` để ghi bài học thực chiến vào `.agents/library/<domain>/` của dự án hiện tại.

---

## 3. Kết Nối MCP Servers: Jira, Playwright, Chrome DevTools, CodeGraph & Workspace Kit

Khi chạy `init`, kit tự động tạo/merge cấu hình MCP chuẩn cho Claude Code (`.mcp.json`), Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`) và mẫu Antigravity (`.agents/mcp-config.antigravity.example.json`).

```bash
# Tùy chỉnh Jira (Cloud OAuth hoặc Server/DC uvx), Playwright (+ Chromium), Chrome DevTools & CodeGraph:
npx github:tungphamit/cnow-ai-kit mcp-setup
npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-cloud,codegraph --install-chromium --init-codegraph
```

Xem hướng dẫn chi tiết kết nối OAuth/Token và `codegraph.json` cho từng nền tảng tại [MCP-SETUP-GUIDE.md](./MCP-SETUP-GUIDE.md) (hoặc `.agents/docs/MCP-SETUP-GUIDE.md` ngay trong workspace đã cài).

### Kết nối thêm Workspace Read-Only MCP Server (`cnow-ai-kit mcp`)

- **Claude Code**:
  ```bash
  claude mcp add global-kit -- npx -y github:tungphamit/cnow-ai-kit mcp
  ```
- **Gemini Antigravity** (thêm vào `~/.gemini/config/mcp_config.json`):
  ```json
  {
    "mcpServers": {
      "global-kit": {
        "command": "npx",
        "args": ["-y", "github:tungphamit/cnow-ai-kit", "mcp"]
      }
    }
  }
  ```

### 4 MCP Tools động phục vụ mọi dự án
1. `workspace_get_profile`: Trả về cấu trúc repo, phân tầng kiến trúc, ngôn ngữ, framework, package version & lệnh build/test đã quét từ `.agents/workspace/workspace-profile.json` (nếu chưa quét, trả kèm phạm vi quét an toàn để xin quyền).
2. `kit_search_knowledge`: Tìm nhanh theo từ khóa phân tách trọng số trong `.agents/{skills,rules,library,artifacts}` của workspace hiện tại.
3. `kit_check_spec_gates`: Kiểm tra tiến độ 6 Gates SDD cho bất kỳ mã ticket nào (`PROJ-101`, `FEAT-42`...).
4. `kit_list_roles`: Liệt kê 6 vai trò IT (`ba`, `uiux`, `techlead`, `developer`, `qc`, `devops`) và bộ skills/agents tương ứng.

---

## 4. Mẹo Dùng Nhanh Hằng Ngày (`v4.0.0`)

1. **Chỉnh sửa thuần cơ học 1–5 dòng (0 điểm mơ hồ)**: Nêu rõ yêu cầu nguyên văn để AI hiện diff ngắn gọn, xác thực build/test rồi bàn giao mà không cần viết 6 file Spec.
2. **Đổi Frontier Model Preset nhanh**:
   ```bash
   npx github:tungphamit/cnow-ai-kit model list
   npx github:tungphamit/cnow-ai-kit model set gemini-neon
   npx github:tungphamit/cnow-ai-kit model set gemini-carbon
   npx github:tungphamit/cnow-ai-kit model set claude-5.6
   npx github:tungphamit/cnow-ai-kit model set gpt-6.3-astra
   npx github:tungphamit/cnow-ai-kit model set hybrid
   ```
3. **Vệ sinh ngữ cảnh chống Context Rot**: Gõ `/clear` khi chuyển sang ticket mới; gõ `/compact` khi phiên vượt ~50% cửa sổ ngữ cảnh (giữ dưới mốc `272K` cliff khi dùng `gpt-6.3-astra`).
4. **Chẩn đoán sự cố cấu hình/governance**: Chạy `npx github:tungphamit/cnow-ai-kit doctor`, `node .agents/scripts/check-governance.mjs` hoặc gọi skill `diagnosing-superpowers`.
