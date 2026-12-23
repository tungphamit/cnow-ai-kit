# Danh Mục Bộ Global Skill & Nguồn Gốc Chuyên Môn (`v3.1.0`)

_Last updated: 2026-12-23 (`v3.1.0` — 100% Project-Agnostic Global Engineering Kit · 57 Global Skills)_

Tài liệu này mô tả **kiến trúc tri thức 2 tầng** của `cnow-ai-kit v3.0.0` và nguồn gốc các bộ AI Agent Skill chuẩn mực quốc tế đã được tổng hợp dưới dạng **trung lập công nghệ & trung lập dự án (100% Project-Agnostic)**, áp dụng đồng nhất cho mọi dự án phần mềm trên **Claude Code**, **Gemini Antigravity**, **VS Code** và **Cursor**.

---

## 1. Kiến Trúc Tri Thức 2 Tầng (Global Core vs Project Local Memory)

1. **Tầng 1 — Global Engineering Core (Đóng gói sẵn trong Kit)**:
   - Chỉ chứa **nguyên lý kỹ thuật, quy trình SDLC, tư duy kiến trúc, pattern độ tin cậy & kinh nghiệm xử lý sự cố phổ quát**.
   - **Tuyệt đối KHÔNG chứa** version package cứng, tên thương hiệu/đối tác cụ thể, mã ticket dự án cũ hay đường dẫn cá nhân — được bảo vệ tự động bởi `npm run audit:global`.
2. **Tầng 2 — Project Local Memory (Tự động khởi tạo tại workspace đích sau khi xin quyền)**:
   - Khi chạy `scan` / `init --scan` hoặc kích hoạt skill `workspace-onboarding`, người dùng cấp quyền rõ ràng để quét chỉ-đọc cấu trúc workspace (bỏ qua `.env*`/secrets), sinh ra `.agents/workspace/workspace-profile.{md,json}` chứa đúng ngôn ngữ, framework, version, lệnh build/test và nhánh Git của dự án đó.
   - Bài học thực chiến phát sinh trong quá trình vận hành dự án được ghi riêng tại `.agents/library/` (6 miền kỹ thuật phổ quát: `backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`).

---

## 2. Các Bộ Skill Nền Tảng Quốc Tế Đã Đóng Gói (`v3.0.0`)

### 2.1. `obra/superpowers` (`v7.1.0`) + `mattpocock/skills` (`v1.3.2`) — Kỷ luật SDLC & Phỏng vấn Ngược
- **Skills tiêu biểu**:
  `using-superpowers`, `brainstorm` / `brainstorming`, `grill-me`, `grilling`, `write-plan`, `execute-plan`, `single-flow-task-execution`, `systematic-debugging`, `debug`, `tdd` / `test-driven-development`, `verify`, `code-review`, `code-review-assistant`, `worktree`, `finish-branch`, `retro`, `writing-skills`, `diagnosing-superpowers`.
- **Điểm nâng cấp nổi bật trong `v3.0.0`**:
  - **Mandatory Reverse-Interview Gate (Gate 0)** ưu tiên giao diện **popup hỏi đáp trực quan** (`ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code) với lựa chọn `(Recommended)` đặt đầu tiên.
  - **Iron Law of Verification**: Chạy lệnh kiểm chứng thật (`build`, `typecheck`, `lint`, `test`) của dự án trước mọi tuyên bố hoàn thành.
  - **Root Cause Tracing 4 pha** & **Minimal Surgical Edits** (chống tự ý refactor tràn lan).

### 2.2. `google-research/harness2` — Bề mặt `c1..c8` & Thư viện Kinh nghiệm Đệ quy
- **Skills & Công cụ**: `harness2`, `learn`, `workspace-doctor`, `workspace-onboarding`, cùng `.agents/harness.yaml`, `.agents/library/` và bộ kiểm toán `check-harness2-surface.py` + `check-governance.sh`.
- **Giá trị cốt lõi**: Kiểm soát ngân sách ngữ cảnh Always-On ($\le 24,000$ chars) và chuẩn hóa việc rút kinh nghiệm (`cue → lesson → evidence`) cục bộ cho từng dự án.

### 2.3. `nextlevelbuilder/ui-ux-pro-max-skill` — Design Intelligence
- **Skill**: `ui-ux-pro-max` (kết hợp `uiux-design-spec-handoff`, `web-quality-audit`, `dashboard-analytics-delivery`).
- **Giá trị cốt lõi**: Cơ sở dữ liệu thiết kế cục bộ (phong cách, bảng màu, font pairing, UX guidelines, WCAG 2.1 AA, biểu đồ) giúp UI/UX Designer và Frontend Dev dựng màn hình nhất quán, Responsive Mobile-First.

### 2.4. `OthmanAdi/planning-with-files` & `graphify` — Bộ nhớ Dài hạn & Đồ thị Codebase
- **Skills**: `planning-with-files`, `graphify` (+ rule `graphify.md`).
- **Giá trị cốt lõi**: Duy trì kế hoạch dài hạn bằng file trên ổ đĩa khi làm việc đa repo/nhiều bước và truy vấn đồ thị phụ thuộc để giảm tiêu thụ token đọc mã nguồn.

### 2.5. `anthropics/skills` — Chuẩn Mở `SKILL.md` & `webapp-testing`
- Toàn bộ **57 Global Skills** tuân thủ YAML frontmatter chuẩn (`name`, `description`, `role`, `upstream_source`), chỉ nạp chi tiết khi khớp ngữ cảnh để giữ context tinh gọn trên mọi nền tảng AI.
- Tích hợp trực tiếp `webapp-testing` kèm script thực thi `scripts/with_server.py` từ `anthropics/skills` để khởi chạy/tắt server tự động và kiểm thử Playwright.

### 2.6. Bộ Tinh Hoa Cộng Đồng GitHub cho QC / QA & BA / PO (`v3.1.0`)
- **QC / QA**: `anthropics/skills` (`webapp-testing` + `with_server.py`), `garrytan/gstack` (`/qa`), `qualiow/qualiow-exploratory-testing-skills`, `lackeyjb/playwright-skill`, `petrkindlmann/qa-skills` (Playwright POM, Bug Triage Fingerprinting, OWASP Top 10 2025 Security Testing).
- **BA / PO**: `garrytan/gstack` (`/office-hours`, `/plan-ceo-review`), `phuryn/pm-skills` (Opportunity Score, RICE/ICE/WSJF/MoSCoW, User Stories & Job Stories), `deanpeters/Product-Manager-Skills`, `alirezarezvani/claude-skills`, `rohanpatriot/product-skills` (Opportunity Solution Tree, Story Mapping, JTBD) & IIBA BABOK Process Modeling.

---

## 3. Bộ Global Engineering & Role Skills (6 Vị Trí IT — 57 Skills)

| Nhóm chuyên môn | Global Skills (`v3.1.0`) | Subagents tương ứng |
| :--- | :--- | :--- |
| **Onboarding & Governance** | `workspace-onboarding`, `harness2`, `learn`, `retro`, `git-branch-squash`, `squash-branch` (+ plugin `workspace-doctor`) | `systems-architect` |
| **Kiến trúc & Thiết kế** | `codebase-design-review`, `domain-model`, `graphify`, `planning-with-files` | `systems-architect` |
| **Backend, Dữ liệu & Tích hợp** | `backend-api-engineering`, `database-indexing-optimization`, `cloud-storage-s3`, `payment-webhook-reliability` | `backend-engineer`, `integration-specialist` |
| **Frontend & Chất lượng Web** | `frontend-web-engineering`, `web-quality-audit`, `dashboard-analytics-delivery`, `ui-ux-pro-max`, `uiux-design-spec-handoff` | `frontend-engineer`, `uiux-design-specialist` |
| **BA / Product (8)** | `ba-product-discovery`, `ba-user-story-mapping`, `ba-prioritization-frameworks`, `ba-jtbd-requirements`, `ba-process-modeling-bpmn`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary` | `ba-business-analyst` |
| **QC / QA & Kiểm thử (12)** | `webapp-testing`, `qa-exploratory-testing`, `playwright-e2e-automation`, `qa-bug-triage-report`, `qa-security-owasp-audit`, `qc-test-plan-matrix`, `qc-regression-checklist`, `qc-api-contract-audit`, `tdd`, `test-driven-development`, `systematic-debugging`, `verify` | `qa-debugger`, `code-reviewer` |
| **DevOps / SRE (3)** | `devops-release-readiness`, `devops-ci-cd`, `devops-incident-runbook` | `devops-sre-engineer` |
