# Hướng Dẫn Sử Dụng & Ví Dụ Minh Họa Thực Chiến (`cnow-ai-kit v3.0.0`)

_Last updated: 2026-12-23 (`v3.0.0` — 100% Project-Agnostic Global Engineering Kit)_

Tài liệu này hướng dẫn từng bước cách cài đặt trên **bất kỳ dự án phần mềm nào** (Single-Repo, Monorepo hay Multi-Repo), chạy bước **xin quyền & quét workspace tự động**, và áp dụng quy trình **Spec-Driven Development (SDD)** qua ví dụ minh họa **`PROJ-101: Flash Sale Discount Quota`** trên **Gemini Antigravity**, **Claude Code**, **VS Code** và **Cursor**.

---

## 1. Cài Đặt & Quét Workspace Lần Đầu (3 Phút)

Đứng tại thư mục gốc của bất kỳ dự án nào (VD: `~/projects/my-app`):

### 1.1. Cài đặt kèm Lựa chọn Quét dự án & Nạp dữ liệu
```bash
# Cách 1 — Cài nhanh 1 dòng (khi chạy trên terminal TTY, tự động hỏi chọn Standard / Deep / Bỏ qua)
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid

# Cách 2 — Wizard tương tác chọn từng bước (vai trò, AI client, model preset, mức quét Standard/Deep)
npx github:tungphamit/cnow-ai-kit init --interactive

# Cách 3 — Giao diện Web cục bộ (1-click Cài đặt + checkbox chọn quét Standard hoặc Deep ở Bước 4)
npx github:tungphamit/cnow-ai-kit ui

# Cờ điều khiển nhanh:
npx github:tungphamit/cnow-ai-kit init --role techlead --scan --deep --yes   # Cài + quét sâu tự động
npx github:tungphamit/cnow-ai-kit init --role developer --no-scan           # Cài nhanh không hỏi quét
```

### 1.2. Quét lại Workspace bất kỳ lúc nào (Standard hoặc Deep)
```bash
npx github:tungphamit/cnow-ai-kit scan
npx github:tungphamit/cnow-ai-kit scan --deep
```
> **Cam kết bảo mật của Workspace Scanner**: Chỉ đọc các file whitelist an toàn (Standard: manifest, version, scripts, README đầu trang, cây thư mục, Docker/CI, git branch; Deep: thêm cấu trúc ORM/Schema & API). **Tuyệt đối bỏ qua** `.env*`, `*.key`, `*.pem`, `secrets*`, `node_modules/`, `dist/`. Kết quả lưu tại `.agents/workspace/workspace-profile.{md,json}`.

### 1.3. Nâng cấp & Kiểm tra sức khỏe
```bash
npx github:tungphamit/cnow-ai-kit check-update
npx github:tungphamit/cnow-ai-kit diff
npx github:tungphamit/cnow-ai-kit upgrade
npx github:tungphamit/cnow-ai-kit doctor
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
> *"Đọc `docs/specs/PROJ-101/PROJ-101-prd.md` và `.agents/workspace/workspace-profile.md`. Dùng agent `uiux-design-specialist` và skill `uiux-design-spec-handoff` hoàn thiện `docs/specs/PROJ-101/PROJ-101-design-spec.md` với đủ 5 trạng thái UI (Empty, Loading, Success, Error, Disabled/Read-only) và chuẩn WCAG 2.1 AA."*

---

### Bước 3 — TechLead: Thiết kế 2 phương án & lập Plan có Global Constraints
**Prompt mẫu:**
> *"Đọc `PROJ-101-prd.md`, `PROJ-101-design-spec.md` và `.agents/workspace/workspace-profile.md`. Dùng agent `systems-architect`, tra `.agents/library/` và skill `write-plan` lập `docs/specs/PROJ-101/PROJ-101-plan.md` (Design It Twice + Trade-off Matrix + Bite-Sized Tasks + Closing Checks theo đúng scripts của dự án)."*

---

### Bước 4 — Developer: Grill-Me/Brainstorm Yêu cầu Jira → Worktree cô lập → TDD → Review 5 chiều
**Khi Developer nhận trực tiếp Ticket Jira hoặc tin nhắn ngắn từ BA/PM/PO (chưa có PRD/Plan chi tiết):**
> *"Dùng skill `grill-me` và `brainstorm` phân tích nội dung Jira / tin nhắn từ PO dưới đây: [dán nội dung]. Kiểm tra code hiện tại trước, sau đó (1) mở popup chốt phương án kỹ thuật với tôi và (2) viết sẵn bản nháp câu hỏi nghiệp vụ (kèm phương án Đề xuất A/B) để tôi gửi lại trên Jira cho BA/PO xác nhận trước khi lập plan."*

**Sau khi BA/PO xác nhận xong các câu `[BLOCKING]` và đã chốt Plan:**
> *"Dùng skill `worktree` tạo nhánh làm việc cô lập `feat/PROJ-101-flash-sale-quota` từ nhánh mặc định trong `workspace-profile.md`. Sau đó đọc `PROJ-101-plan.md`, dùng `execute-plan` và `tdd` triển khai từng task, tự rà soát bằng `code-review`, chạy build/lint/test xác thực và điền `docs/specs/PROJ-101/PROJ-101-handoff.md`."*

---

### Bước 5 — QC / QA: Ma trận Test Case Happy/Unhappy Path & Audit API
**Prompt mẫu:**
> *"Đọc `PROJ-101-prd.md` và `PROJ-101-handoff.md`. Dùng agent `qa-debugger`, skill `qc-test-plan-matrix` và `qc-api-contract-audit` lập ma trận test case ánh xạ 1-1 `AC-xx` + Unhappy Path (2 request đồng thời, RBAC 403, hết hạn khung giờ) vào `docs/specs/PROJ-101/PROJ-101-qa-report.md`."*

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

## 3. Kết Nối MCP Servers: Jira, Playwright, Chrome DevTools & Workspace Kit

Khi chạy `init`, kit đã tự động tạo/merge cấu hình MCP chuẩn cho Claude Code (`.mcp.json`), Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`) và mẫu Antigravity (`.agents/mcp-config.antigravity.example.json`).

```bash
# Tùy chỉnh Jira (Cloud OAuth hoặc Server/DC uvx), Playwright (+ tải sẵn Chromium) & Chrome DevTools:
npx github:tungphamit/cnow-ai-kit mcp-setup
npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-cloud --install-chromium
```

Xem hướng dẫn chi tiết kết nối OAuth/Token cho từng nền tảng tại [MCP-SETUP-GUIDE.md](./MCP-SETUP-GUIDE.md) (hoặc `.agents/docs/MCP-SETUP-GUIDE.md` ngay trong workspace đã cài).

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
1. `workspace_get_profile`: Trả về cấu trúc repo, ngôn ngữ, framework, package version & lệnh build/test đã quét từ `.agents/workspace/workspace-profile.json` (nếu chưa quét, trả kèm phạm vi quét an toàn để xin quyền).
2. `kit_search_knowledge`: Tìm nhanh trong `.agents/{skills,rules,library,artifacts}` của workspace hiện tại.
3. `kit_check_spec_gates`: Kiểm tra tiến độ 6 Gates SDD cho bất kỳ mã ticket nào (`PROJ-101`, `FEAT-42`...).
4. `kit_list_roles`: Liệt kê 6 vai trò IT (`ba`, `uiux`, `techlead`, `developer`, `qc`, `devops`) và bộ skills/agents tương ứng.

---

## 4. Mẹo Dùng Nhanh Hằng Ngày

1. **Chỉnh sửa thuần cơ học 1–5 dòng (0 điểm mơ hồ)**: Nêu rõ yêu cầu nguyên văn để AI hiện diff ngắn gọn, xác thực build/test rồi bàn giao mà không cần viết 6 file Spec.
2. **Đổi Model AI Preset nhanh**:
   ```bash
   npx github:tungphamit/cnow-ai-kit model set hybrid
   npx github:tungphamit/cnow-ai-kit model set claude-sonnet
   npx github:tungphamit/cnow-ai-kit model set gemini-pro
   ```
3. **Chẩn đoán sự cố cấu hình/governance**: Chạy `npx github:tungphamit/cnow-ai-kit doctor` hoặc gọi skill `diagnosing-superpowers`.
