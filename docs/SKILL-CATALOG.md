# Danh Mục Bộ Skill GitHub Nổi Tiếng & Lý Do Lựa Chọn Cho Cnow

_Last updated: 2026-12-21_

Tài liệu này giải thích rõ **nguồn gốc các bộ AI Agent Skill nổi tiếng nhất trên GitHub** đã được tích hợp (và định hướng mở rộng) vào `cnow-ai-kit`, cùng **lý do kỹ thuật & nghiệp vụ** tại sao từng bộ skill lại phù hợp với hệ sinh thái đa thương hiệu **Cnow** (20 repositories: Pico, Nguyễn Kim, Shared Core, 11 NestJS Microservices, Angular 19 Admin Portal, Next.js Storefronts) trên cả **Claude Code** và **Gemini Antigravity**.

---

## 1. Các Bộ Skill GitHub Nổi Tiếng ĐÃ Cài Đặt & Đóng Gói Sẵn

### 1.1. `obra/superpowers` (`v7.1.0`) + `mattpocock/skills` (`v1.3.2`) — Kỷ luật Kỹ thuật Phần mềm Đầu-Cuối (SDLC Discipline)
- **Skills đã cài & đồng bộ v2.1.0 trong kit**:
  `using-superpowers` (kèm platform references), `brainstorm` / `brainstorming` (kèm Visual Companion), `grill-me`, `grilling`, `write-plan`, `execute-plan`, `single-flow-task-execution`, `systematic-debugging`, `tdd` / `test-driven-development`, `verify`, `code-review`, `worktree`, `finish-branch`, `retro`, `writing-skills`, `diagnosing-superpowers`.
- **Vị trí áp dụng**: TechLead, Developer (BE/FE), QC/QA, BA/PO.
- **Lý do chọn cho Cnow**:
  - Là bộ workflow skill nổi tiếng nhất cộng đồng Claude Code & Antigravity, giải quyết triệt để bệnh kinh điển của AI: *"code vội khi chưa hiểu yêu cầu, sửa bug đoán mò, báo xong nhưng chưa build/test"*.
  - Cưỡng chế **Iron Law of Verification** (chạy `build`/`test` thật trước khi tuyên bố hoàn thành), **Root Cause Tracing 4 pha** khi debug lỗi phức tạp trên microservices, và **Git Worktree cô lập** chống làm bẩn nhánh production `pico` / `nk` / `main`.

### 1.2. `google-research/harness2` — Kiến trúc Bề mặt `c1..c8` & Thư viện Kinh nghiệm Đệ quy
- **Skills & Surface đã cài trong kit**:
  `harness2`, `learn`, `cnow-workspace-doctor`, cùng hệ thống `.agents/harness.yaml`, `.agents/library/` (6 domains kinh nghiệm thực chiến) và kiểm toán tự động `check-harness2-surface.py`.
- **Vị trí áp dụng**: Toàn bộ 6 vị trí IT (đặc biệt TechLead & Maintainer).
- **Lý do chọn cho Cnow**:
  - Dựa trên nghiên cứu **Harness² của Google Research**, giúp kiểm soát **ngân sách ngữ cảnh Always-On ($\le 24,000$ chars)** để tránh tràn context và suy giảm trí tuệ model.
  - Biến dự án thành **kho tri thức tự tiến hóa** theo chuẩn `cue → lesson → evidence`: mỗi khi team gặp bẫy thực tế (ví dụ: thanh toán Techcombank/Payoo, đồng bộ tồn kho sàn TMĐT, lỗi Angular AoT/CD), AI và thành viên ghi nhận 1 lần và cả team được bảo vệ vĩnh viễn về sau.

### 1.3. `nextlevelbuilder/ui-ux-pro-max-skill` — Hệ thống Thiết kế & UI/UX Thông minh
- **Skill đã cài trong kit**: `ui-ux-pro-max`.
- **Vị trí áp dụng**: UI/UX Designer, Frontend Developer (`ecom-admin`, `cnow-web`, `ecom-*-web`, `nk-*-web`), QC UI/UX.
- **Lý do chọn cho Cnow**:
  - Tích hợp sẵn cơ sở tri thức cục bộ phong phú (79 phong cách thiết kế, 192 bảng màu, 74 bộ font pairing, 119 UX guidelines, 25 loại biểu đồ) cho cả Web, Mobile và Admin Dashboard.
  - Giúp UI/UX Designer và Frontend Dev thiết kế màn hình mới đồng nhất, tuân thủ WCAG 2.1 AA, tránh giao diện chắp vá khi phát triển song song 2 thương hiệu **Pico** và **Nguyễn Kim**.

### 1.4. `OthmanAdi/planning-with-files` — Quản trị Ngữ cảnh Dài hạn Bằng File
- **Skill đã cài trong kit**: `planning-with-files`.
- **Vị trí áp dụng**: TechLead, Developer, BA/PO, QC/QA.
- **Lý do chọn cho Cnow**:
  - Các tác vụ trên Cnow thường chạm đồng thời nhiều repo (`core` → `ecom-*` → `ecom-admin` → Storefront) với hàng chục bước đọc/sửa file.
  - Ghi kế hoạch (`task_plan.md`), phát hiện (`findings.md`) và tiến độ (`progress.md`) ra ổ đĩa giúp AI **không bao giờ quên mục tiêu** khi phiên làm việc dài hoặc khi cần bàn giao giữa Claude và Gemini.

### 1.5. `graphify` — Đồ thị Tri thức Codebase (Codebase Knowledge Graph)
- **Skill & Rule đã cài trong kit**: `graphify` (+ rule `graphify.md`, workflow `graphify.md`).
- **Vị trí áp dụng**: TechLead, Developer (đặc biệt nhân sự mới onboarding), QC/QA.
- **Lý do chọn cho Cnow**:
  - Hệ sinh thái Cnow có **20 repositories** với hàng nghìn file. Thay vì để AI grep/đọc tràn lan tốn token, `graphify` xây dựng đồ thị quan hệ (`query_graph`, `shortest_path`, `god_nodes`) giúp truy vết tác động chéo repo nhanh và tiết kiệm 60–80% token đọc code.

### 1.6. `anthropics/skills` (Chuẩn Mở `SKILL.md` & Progressive Disclosure)
- **Ứng dụng trong kit**: Toàn bộ 41+ skills trong `.agents/skills/*/SKILL.md` tuân thủ chuẩn YAML frontmatter (`name`, `description`) và cơ chế **Progressive Disclosure** (chỉ nạp vào ngữ cảnh khi khớp trigger).
- **Vị trí áp dụng**: Toàn bộ 6 vị trí IT.
- **Lý do chọn cho Cnow**:
  - Là chuẩn công nghiệp mở do Anthropic khởi xướng, tương thích nguyên bản với **Claude Code**, đồng thời chạy mượt trên **Gemini Antigravity**, **VS Code** và **Cursor** — đảm bảo 1 nguồn sự thật duy nhất (SSOT) không bị lệch giữa các công cụ AI.

---

## 2. Các Bộ Skill GitHub Nổi Tiếng Chắt Lọc Bổ Sung Cho 6 Vị Trí IT (Lộ trình `v2.0`)

Để phủ kín 100% các vị trí IT (không chỉ mạnh ở Developer/TechLead mà còn phục vụ chuyên sâu BA, UI/UX, QC, DevOps), bản `v2.0` áp dụng chiến lược **Distill & Adapt** (chắt lọc tinh hoa, viết lại 100% Tiếng Việt gắn ngữ cảnh Cnow, ghi rõ `upstream_source`):

| Nguồn GitHub Nổi Tiếng | Vị trí hưởng lợi | Tinh hoa chắt lọc vào `cnow-ai-kit` | Lý do chọn cho Cnow |
| :--- | :--- | :--- | :--- |
| **`garrytan/gstack`** (`/office-hours`, `/review`) | BA/PO, TechLead | Phản biện giả định sản phẩm trước khi viết PRD (`ba-prd-spec`) và quy trình review nghiêm ngặt trước khi merge | Ngăn chặn làm sai nghiệp vụ ngay từ khâu đề bài; tiết kiệm công sức sửa lại trên nhiều microservices |
| **`mattpocock/skills`** | Developer, TechLead | Kỷ luật sửa code tối thiểu (Minimal Surgical Edits), TypeScript strict (`Zero any`), tránh AI tự ý refactor tràn lan | Khớp tuyệt đối với nguyên tắc *Minimal File Footprint* của Cnow, chống xung đột merge cho đội >20 devs |
| **`addyosmani/agent-skills`** & **`vercel-labs/agent-skills`** | Frontend Dev, UI/UX, QC | Chuẩn Web Quality, Core Web Vitals (LCP/CLS/INP), React/Next.js performance (kết hợp bộ `storefront-*` audit đã cài) | Tối ưu tốc độ tải trang & SEO cho Storefront bán lẻ lưu lượng lớn (Pico & Nguyễn Kim) |
| **IIBA / Karl Wiegers PRD & Use Case Packs** | BA/PO | Chuẩn hóa PRD, Acceptance Criteria (`Given-When-Then`), Domain Glossary (`ba-acceptance-criteria`, `ba-cnow-domain-glossary`) | Chuẩn hóa ngôn ngữ chung giữa BA và Dev/QC cho các domain khó (OMS, WMS, Thanh toán, Hóa đơn CQT) |
| **AI Evals & Risk-Based QA Packs** | QC/QA | Ma trận Test Plan Happy/Unhappy Path (`qc-test-plan-matrix`), Regression đa thương hiệu (`qc-regression-checklist`), API Contract Audit (`qc-api-contract-audit`) | Tự động hóa việc tìm edge cases (tranh chấp tồn kho, webhook trùng lặp, lỗi công nợ) trước khi lên production |
| **DevOps / SRE & CI/CD Log-Parsing Packs** | DevOps/SRE | Phân tích nhanh lỗi GitLab CI/CD (`devops-ci-cd-gitlab`), Incident Runbook cho RabbitMQ/Redis/MongoDB (`devops-incident-runbook`), Release Checklist (`devops-release-readiness`) | Giảm thời gian xử lý sự cố (MTTR) và chuẩn hóa quy trình go-live an toàn cho 20 repos |

---

## 3. Bộ Skill Đặc Thù Nghiệp Vụ Cnow (Cnow Domain-Native)

Song song với các bộ skill GitHub chuẩn quốc tế ở trên, `cnow-ai-kit` đóng gói sẵn **bộ tri thức cốt lõi đặc thù của Cnow** (điều mà không một repo public nào bên ngoài có được):

- **Kiến trúc & Đa Repo**: `cnow-multi-repo`, `codebase-design-review`, `code-review-assistant`, `git-branch-squash`, `squash-branch`.
- **Backend & Dữ liệu**: `nestjs-microservice-delivery`, `mongodb-indexing-optimization`, `aws-s3-secure-storage`.
- **Frontend & Storefront Audit**: `angular-admin-portal`, `nextjs-web-application`, `dashboard-analytics-delivery`, `storefront-load-test`, `storefront-seo-audit`, `storefront-uiux-a11y`, `storefront-visual-cwv`.
- **Nghiệp vụ chuyên sâu**: `payment-gateway-finance` (Techcombank PGW, Payoo, VA, đối soát), `marketplace-lazada-shopee-tiktok` (Shopee/Lazada/TikTok/Tiki HMAC), `invoice-vat-engineering` (Hóa đơn điện tử Odoo/VNPT/MobiFone/Viettel, `macqt`), `wms-logistics-engineering` (WMS & GHTK), `crm-domain-implementation`, `domain-model`.
