# cnow-ai-kit (v2.1)

**Chuẩn AI Governance, Skills, Rules, Subagents, Harness² (`c1..c8` + Experience Library) & Kho Kiến Thức Sống** cho toàn bộ **6 vị trí IT tại Cnow** (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`).

> **Tài liệu đọc nhanh cho nhân sự mới:**
> - **[Hướng dẫn sử dụng & Ví dụ minh họa thực chiến (`IO-5900` qua 6 vị trí)](./docs/GETTING-STARTED-EXAMPLES.md)**
> - **[Playbook chuyển đổi từ Vibe Coding sang Spec-Driven Development (SDD)](./docs/SPEC-DRIVEN-PLAYBOOK.md)**
> - **[Danh mục các bộ Skill GitHub nổi tiếng & Lý do lựa chọn](./docs/SKILL-CATALOG.md)**

Chạy trực tiếp bằng `npx` từ GitHub (`git@github.com:tungphamit/cnow-ai-kit.git`) — **zero-dependency**, tối ưu riêng cho **Claude Code** (XML/concise + model mapping), **Gemini Antigravity** (Harness² `c1..c8` + `file:///`), **VS Code (Copilot)**, **Cursor** và **App Bundle** (Claude Projects / Gemini Gems).

---

## 1. Cài đặt nhanh cho từng vị trí IT

Yêu cầu: **Node.js >= 18**, **Python 3**, **Git**, **Bash** (khuyến nghị thêm `ripgrep`).

### Cách 1: Giao diện Web cục bộ trực quan (Khuyến nghị cho BA / QC / UI-UX)
```bash
npx github:tungphamit/cnow-ai-kit ui
```
Mở trình duyệt tại `http://127.0.0.1:4310` với 4 tab: **Cài đặt theo Vai trò**, **Phiên bản & Diff**, **Tra cứu Kho Kiến thức**, và **Đóng góp Bài học Harness²**.

### Cách 2: Interactive CLI Wizard
```bash
npx github:tungphamit/cnow-ai-kit init --interactive
```

### Cách 3: Lệnh CLI trực tiếp theo vai trò, công cụ & model AI
```bash
# Developer (Backend / Frontend) dùng cả Claude & Antigravity với model Hybrid
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid

# BA / PO xuất gói App Bundle để kéo thả vào Claude Projects / Gemini Gems + dùng trên Antigravity
npx github:tungphamit/cnow-ai-kit init --role ba --clients antigravity,app-bundle --model claude-sonnet

# QC / QA cài bộ Test Matrix, Unhappy Path, API Audit & 4 Storefront Audit skills
npx github:tungphamit/cnow-ai-kit init --role qc --clients claude,vscode --model hybrid

# UI/UX Designer cài Design System, WCAG 2.1 AA & Handoff Spec
npx github:tungphamit/cnow-ai-kit init --role uiux --clients antigravity,cursor,app-bundle

# DevOps / SRE cài GitLab CI/CD Diagnosis, Incident Runbook & Release Readiness
npx github:tungphamit/cnow-ai-kit init --role devops --clients all

# TechLead cài trọn bộ 51 Skills, 13 Rules, 11 Subagents & Harness² c1..c8
npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model hybrid
```

> **Lưu ý Private Repo**: Nếu repo ở chế độ private, dùng dạng SSH:
> `npx git+ssh://git@github.com/tungphamit/cnow-ai-kit.git init --role developer`

---

## 2. Chuẩn hóa 6 Vị trí IT & Spec-Driven Development (SDD)

Toàn bộ đội ngũ làm việc theo quy trình **Spec-Driven Development** (bỏ *Vibe Coding*), xem hướng dẫn chi tiết cách vận hành và prompt mẫu cho từng vị trí/agent tại **[`docs/SPEC-DRIVEN-PLAYBOOK.md`](./docs/SPEC-DRIVEN-PLAYBOOK.md)**.

Mọi vị trí xuất tài liệu theo cùng một schema gắn mã Jira `IO-XXXX` để AI của vị trí tiếp theo đọc hiểu nối tiếp:

| Vai trò (`--role`) | Artifact đầu ra chuẩn | Trọng tâm hỗ trợ AI |
| :--- | :--- | :--- |
| **`ba`** | `IO-XXXX-prd.md` | Phản biện giả định (`/office-hours`), PRD, Business Rules, RBAC, AC `Given-When-Then` |
| **`uiux`** | `IO-XXXX-design-spec.md` | Design Tokens (Pico/NK/Ng-Zorro 18), 5 trạng thái UI, WCAG 2.1 AA, Mobile-First |
| **`techlead`** | `IO-XXXX-plan.md` & `ADR-XXXX.md` | Truy vết E2E 20 repos, Design It Twice, Trade-off Matrix, Review 5 chiều, Harness² |
| **`developer`** | `IO-XXXX-handoff.md` | Clean Code NestJS/Angular/Next.js, `.lean()`, BSON Number, Redis Lock, TDD, Build/Test |
| **`qc`** | `IO-XXXX-qa-report.md` | Test Matrix Happy/Unhappy Path, API/HMAC/RBAC Audit, Regression Pico/NK, Storefront Audit |
| **`devops`** | `IO-XXXX-release-runbook.md` | GitLab CI/CD Diagnosis, Incident Runbook (MongoDB/RabbitMQ/Redis), Release `pico`/`nk`/`main` |

---

## 3. Quản lý Phiên bản, Model AI & Đóng góp Kiến thức 2 Chiều

```bash
# Kiểm tra bản phát hành mới nhất (SemVer tags) trên GitHub
npx github:tungphamit/cnow-ai-kit check-update

# Nâng cấp theo phiên bản cụ thể (tự backup file đã sửa tay vào .cnow-ai-kit-backups/)
npx github:tungphamit/cnow-ai-kit#v2.0.0 upgrade

# Xem file đã chỉnh sửa cục bộ & bài học/skill mới tạo chưa đóng góp
npx github:tungphamit/cnow-ai-kit diff

# Khôi phục bản sao lưu trước lần upgrade gần nhất
npx github:tungphamit/cnow-ai-kit rollback

# Đổi Model AI Preset áp dụng cho toàn bộ Subagents (auto | hybrid | claude-opus | claude-sonnet | gemini-pro | gemini-flash)
npx github:tungphamit/cnow-ai-kit model list
npx github:tungphamit/cnow-ai-kit model set hybrid

# Kiểm toán & tự động tạo nhánh + Pull Request đóng góp bài học/skill mới về GitHub
npx github:tungphamit/cnow-ai-kit contribute --push --title "docs(library): add payoo timeout lesson"

# Kiểm tra sức khỏe workspace, Harness² c1..c8 & Plugins/MCP khuyến nghị
npx github:tungphamit/cnow-ai-kit doctor

# Khởi tạo bộ Spec SDD 6 Gates theo mã Jira & kiểm tra tiến độ Gate
npx github:tungphamit/cnow-ai-kit spec init IO-5818
npx github:tungphamit/cnow-ai-kit spec status IO-5818

# Cắm Cnow Read-Only MCP Server trực tiếp vào Claude Code hoặc Gemini Antigravity
claude mcp add cnow -- npx -y github:tungphamit/cnow-ai-kit mcp

# Gỡ sạch các file do kit quản lý (giữ nguyên cấu hình riêng trong .claude/settings.json)
npx github:tungphamit/cnow-ai-kit uninstall
```

---

## 4. Các Bộ Skill GitHub Nổi Tiếng Đã Tích Hợp & Lý Do Chọn

Xem phân tích chi tiết đầy đủ tại [`docs/SKILL-CATALOG.md`](./docs/SKILL-CATALOG.md).

| Nguồn GitHub nổi tiếng | Skills tiêu biểu trong kit | Lý do chọn cho đội ngũ Cnow |
| :--- | :--- | :--- |
| **`obra/superpowers`** | `brainstorm`, `write-plan`, `execute-plan`, `systematic-debugging`, `tdd`, `verify`, `code-review`, `worktree` | Cưỡng chế kỷ luật SDLC, debug 4 pha, bằng chứng build/test thật & cô lập Git Worktree |
| **`google-research/harness2`** | `harness2`, `learn`, `cnow-workspace-doctor`, Experience Library 6 domains (`c1..c8`) | Kiểm soát ngân sách ngữ cảnh Always-On ($\le 24,000$ chars) & tích lũy bài học thực chiến |
| **`nextlevelbuilder/ui-ux-pro-max-skill`** | `ui-ux-pro-max`, `uiux-design-spec-handoff` | Hệ thống thiết kế & WCAG 2.1 AA đồng nhất cho Pico, Nguyễn Kim và Admin Portal |
| **`OthmanAdi/planning-with-files`** | `planning-with-files` | Lưu kế hoạch/phát hiện/tiến độ bằng file cho các tác vụ chạm nhiều repo |
| **`graphify`** | `graphify` | Lập đồ thị quan hệ 20 repos, truy vết nhanh & tiết kiệm 60–80% token đọc code |
| **`anthropics/skills` & `garrytan/gstack`** | Chuẩn mở `SKILL.md`, `ba-prd-spec`, `ba-acceptance-criteria`, `qc-api-contract-audit` | 1 SSOT tương thích Claude & Gemini + phản biện giả định nghiệp vụ ngay từ khâu PRD |
| **`mattpocock/skills` & `addyosmani/agent-skills`** | `cnow-engineering-rules`, 4 `storefront-*` audit skills, `qc-test-plan-matrix` | Sửa code tối thiểu (*Minimal File Footprint*), strict TypeScript & Web Quality CWV |

---

## 5. Quy trình Đồng bộ & Phát hành (Maintainer)

```bash
cd /Users/tungpham/cnow-ai-kit

# 1. Đồng bộ mới nhất từ ~/cnow + tự đổi tên pico-* -> cnow-* + merge kit-extensions + quét bảo mật
npm run sync:from-cnow

# 2. Chạy toàn bộ E2E test (6 roles, 5 clients, model mapping, diff/rollback, web-ui API)
npm test

# 3. Commit, gắn SemVer tag và push để GitHub Actions tự động phát hành Release
git add .
git commit -m "chore(release): v2.0.0 multi-role multi-client cnow-ai-kit"
git tag v2.0.0
git push origin main --tags
```
