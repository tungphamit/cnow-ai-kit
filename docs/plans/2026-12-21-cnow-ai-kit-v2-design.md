# Thiết Kế Kiến Trúc Chốt: Cnow AI Kit v2.0 — Chuẩn AI Toàn Khối IT Cnow

_Date: 2026-12-21 (v2 — Finalized after `/grill-me`)_
_Repository: `git@github.com:tungphamit/cnow-ai-kit.git`_
_Status: Approved Blueprint — Sẵn sàng triển khai Phase 1 → Phase 4_

---

## 1. Tầm nhìn & 5 Quyết định Kiến trúc Đã Chốt

`cnow-ai-kit` là **chuẩn chung & kho tri thức sống** cho toàn bộ nhân viên IT tại Cnow, đóng gói theo mô hình **Zero-Dependency Single Repo + Declarative Profile Composer** (chạy trực tiếp qua `npx github:tungphamit/cnow-ai-kit ...`):

1. **Phạm vi 6 vị trí toàn khối IT**: `developer`, `techlead`, `qc`, `ba`, `devops`, `uiux` (hỗ trợ cài 1 hoặc ghép nhiều vai trò như `--role developer,qc`).
2. **Tích hợp Skill GitHub nổi tiếng theo chiến lược *Distill & Adapt***: Chắt lọc tinh hoa quy trình từ các bộ skill nổi tiếng nhất trên GitHub (`anthropics/skills`, `obra/superpowers`, `addyosmani/agent-skills`, `mattpocock/skills`, `garrytan/gstack`, `vercel-labs/agent-skills`, `ui-ux-pro-max`, `graphify`, `harness2`), chuyển thể **100% Tiếng Việt** gắn chặt stack Cnow (20 repos, NestJS/Angular/Next.js/MongoDB/RabbitMQ/Redis/Jira/GitLab) và gắn metadata `upstream_source` + `version` trong YAML frontmatter để đối chiếu nâng cấp.
3. **1 Canonical SSOT + Model-Aware Adapter Compilation**: Không nhân đôi nội dung skill/rule. Khi cài đặt, compiler tự động tối ưu cấu trúc theo hãng model:
   - **Claude (Opus / Sonnet / Haiku)**: Sinh `CLAUDE.md` cấu trúc XML tags gọn nhẹ (`<role>`, `<rules>`, `<handoff_contract>`), chỉ thị ngắn gọn tool-first, ánh xạ `model:` cho `.claude/agents/*.md`, merge hooks vào `.claude/settings.json`.
   - **Gemini (Pro / Flash / Neon)**: Sinh `GEMINI.md` / `AGENTS.md` chuẩn Harness² `c1..c8`, `file:///` links, ngân sách Always-On `<= 24,000 chars`, `.agents/hooks.json` & plugin `cnow-engineering-suite`.
   - **VS Code / Cursor / App Bundle**: Sinh `.github/copilot-instructions.md` + `.github/instructions/*.instructions.md`, `.cursor/rules/*.mdc`, và `cnow-knowledge-<role>-vX.Y.Z/` để kéo thả vào Claude Projects / Gemini Gems.
4. **Chuẩn hóa 6 Artifact bàn giao nối tiếp theo mã Jira (`IO-XXXX`)**: Mọi vị trí xuất tài liệu theo cùng một schema để AI của vị trí tiếp theo đọc hiểu trực tiếp không cần giải thích lại.
5. **Hybrid Gate trên GitHub**: GitHub Actions CI tự động kiểm toán 100% mọi PR (YAML schema, Harness² `c1..c8`, chống leak secret/đường dẫn cá nhân, Always-On budget, E2E tests) + Maintainer review & merge + SemVer GitHub Releases + CLI tự cảnh báo khi có bản mới.

---

## 2. Sơ đồ Luồng Chuẩn Hóa Thông Tin 6 Vị Trí IT (SDLC Pipeline)

```mermaid
flowchart LR
    BA["1. BA / PO\nIO-XXXX-prd.md"] --> UIUX["2. UI/UX Designer\nIO-XXXX-design-spec.md"]
    UIUX --> TL["3. TechLead\nIO-XXXX-plan.md\n& ADR-XXXX.md"]
    TL --> DEV["4. Developer (BE/FE)\nIO-XXXX-handoff.md\n& Code/MR"]
    DEV --> QC["5. QC / QA\nIO-XXXX-qa-report.md\n& Test Matrix"]
    QC --> OPS["6. DevOps / SRE\nIO-XXXX-release-runbook.md"]
    OPS -.->|"Experience Library R\n(contribute PR)"| GH["tungphamit/cnow-ai-kit\n(SemVer v2.x)"]
```

---

## 3. Bản đồ 6 Role Profiles & Bộ Skill Chắt Lọc Từ GitHub

| Vị trí (`--role`) | Nguồn Skill GitHub chắt lọc (`upstream_source`) | Skills cốt lõi & bổ sung mới (in đậm = mới tạo) | Subagents đi kèm | Artifact chuẩn đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| **`ba`** | `garrytan/gstack` (`/office-hours`), `anthropics/skills` (doc co-authoring), chuẩn IIBA / Karl Wiegers | `brainstorm`, `domain-model`, `payment-gateway-finance`, `invoice-vat-engineering`, `wms-logistics-engineering`, `crm-domain-implementation`, `marketplace-lazada-shopee-tiktok`, **`ba-prd-spec`**, **`ba-acceptance-criteria`**, **`ba-cnow-domain-glossary`** | **`ba-business-analyst`**, `cnow-architect` | `IO-XXXX-prd.md` (Mục tiêu, Phạm vi, Flow, AC Given-When-Then, Edge Cases) |
| **`uiux`** | `nextlevelbuilder/ui-ux-pro-max`, `addyosmani/agent-skills` (Web Quality & a11y), Stitch/Figma workflows | `ui-ux-pro-max`, `storefront-uiux-a11y`, `storefront-visual-cwv`, **`uiux-design-spec-handoff`** (Tokens, Responsive Pico/NK/Admin Ng-Zorro, WCAG 2.1 AA) | **`uiux-design-specialist`**, `storefront-web-engineer` | `IO-XXXX-design-spec.md` (Screens, Tokens, States Empty/Loading/Error, A11y) |
| **`techlead`** | `obra/superpowers`, `mattpocock/skills`, `garrytan/gstack` (`/review`), `google-research/harness2`, `graphify` | **Full Skills** (`codebase-design-review`, `brainstorm`, `cnow-multi-repo`, `harness2`, `code-review`, `squash-branch`, `cnow-workspace-doctor`, ...) | **Full Subagents** (`cnow-architect`, `code-reviewer`, ...) | `IO-XXXX-plan.md` & `ADR-XXXX.md` (Design It Twice, Trade-off Matrix, Contract Impact) |
| **`developer`** | `obra/superpowers`, `mattpocock/skills` (surgical TS), `vercel-labs/agent-skills`, `addyosmani/agent-skills` | `nestjs-microservice-delivery`, `angular-admin-portal`, `nextjs-web-application`, `mongodb-indexing-optimization`, `aws-s3-secure-storage`, `tdd`, `systematic-debugging`, `worktree`, `finish-branch`, `verify`, `code-review` | `backend-microservice-engineer`, `admin-portal-engineer`, `storefront-web-engineer`, `domain-integration-specialist`, `qa-verification-debugger`, `code-reviewer` | `IO-XXXX-handoff.md` (5 mục: What, Why, Contract, Build/Test Evidence, Open Risks) |
| **`qc`** | `obra/superpowers` (TDD/Debugging), `addyosmani/agent-skills`, AI Evals & Risk-based Testing packs | `tdd`, `test-driven-development`, `systematic-debugging`, `storefront-load-test`, `storefront-seo-audit`, `storefront-uiux-a11y`, `storefront-visual-cwv`, **`qc-test-plan-matrix`**, **`qc-regression-checklist`**, **`qc-api-contract-audit`** | **`qc-quality-engineer`**, `qa-verification-debugger` | `IO-XXXX-qa-report.md` (Test Matrix Happy/Unhappy, Reproduction Steps, Bug Severity, Sign-off) |
| **`devops`** | DevOps/SRE & CI/CD Log-Parsing packs, `anthropics/skills`, Harness² Deterministic Guardrails | `cnow-workspace-doctor`, `verify`, `git-branch-squash`, **`devops-ci-cd-gitlab`**, **`devops-incident-runbook`**, **`devops-release-readiness`** | **`devops-sre-engineer`**, `qa-verification-debugger` | `IO-XXXX-release-runbook.md` (Env vars, Migration/Index, Rollout Order, Rollback Plan) |

---

## 4. Kiến trúc Kỹ thuật của `cnow-ai-kit` v2.0

### 4.1. Cấu trúc thư mục repo
```
cnow-ai-kit/
├── bin/cli.mjs                     # CLI: init, ui, update/upgrade, check-update, diff, rollback, model, contribute, doctor, list, uninstall
├── lib/
│   ├── constants.mjs
│   ├── fs-utils.mjs                # Copy, render {{WORKSPACE_ROOT}}, SHA-256 checksum, backup/restore
│   ├── profile-composer.mjs        # Lọc Skills/Rules/Subagents theo --role (1 hoặc nhiều vai trò)
│   ├── model-compiler.mjs          # Biên dịch adapter tối ưu cho Claude (XML) vs Gemini (Harness²) & ánh xạ model subagents
│   ├── client-adapters.mjs         # Xuất cấu hình cho Antigravity, Claude, VS Code, Cursor, App Bundle
│   ├── installer.mjs               # Điều phối cài đặt + manifest v2 (SHA-256) + auto-backup khi conflict
│   ├── version-manager.mjs         # check-update, changelog, diff, upgrade --to vX.Y.Z, rollback
│   ├── contributor.mjs             # Đóng góp EXPERIENCE.md / skill / rule -> validate -> tạo PR lên GitHub
│   ├── wizard.mjs                  # Interactive CLI Wizard (Node built-in readline)
│   ├── web-ui.mjs                  # Local Web UI (http.createServer zero-dep) cho BA/QC/UIUX/Dev
│   ├── doctor.mjs
│   └── uninstaller.mjs
├── profiles/                       # JSON khai báo 6 vai trò (ba, uiux, techlead, developer, qc, devops)
├── models/presets.json             # Preset model AI (auto, claude-*, gemini-*, gpt-5, hybrid)
├── templates/                      # Canonical SSOT: AGENTS.md, .agents/* (gồm 9 skills mới + 4 subagents mới + 6 artifact templates)
├── scripts/sync-from-cnow.mjs      # Đồng bộ 1 lệnh từ ~/cnow + giữ lại các skill/template mở rộng của kit
├── .github/workflows/
│   ├── ci.yml                      # Tự động test, scan leak, kiểm toán Harness² trên mọi PR
│   └── release.yml                 # Tự động tạo SemVer GitHub Release + Changelog khi push tag v*
└── test/                           # E2E tests cho toàn bộ 6 roles, 5 clients, model mapping, upgrade/rollback
```

### 4.2. Lộ trình Triển khai 4 Phase (Single-Flow Execution)
- **Phase 1 — Tri thức 6 Vai trò & 6 Artifact chuẩn (DOM)**: Tạo 9 skills mới (BA/UIUX/QC/DevOps) kèm metadata `upstream_source`, 4 subagents mới (`ba-business-analyst`, `uiux-design-specialist`, `qc-quality-engineer`, `devops-sre-engineer`), 6 artifact templates `IO-XXXX-*`, và 6 file `profiles/*.json` + `models/presets.json`.
- **Phase 2 — Core Engine v2 (Composer + Model Compiler + Multi-Client Adapters)**: Nâng cấp `installer.mjs` hỗ trợ `--role`, `--clients` (`antigravity`, `claude`, `vscode`, `cursor`, `app-bundle`), `--model`, SHA-256 manifest v2 và backup chống ghi đè.
- **Phase 3 — Trải nghiệm Người dùng (Interactive CLI Wizard + Local Web UI `npx ... ui`)**: Để BA/QC/UIUX/Dev bấm chọn vai trò, công cụ, model và xem kho kiến thức trực quan trên trình duyệt.
- **Phase 4 — Package Versioning + Vòng lặp Đóng góp + GitHub CI/CD**: Hoàn thiện `check-update`, `diff`, `upgrade`, `rollback`, `contribute`, `.github/workflows/{ci,release}.yml`, và kiểm thử E2E toàn diện 100% PASS trước khi anh push lên `git@github.com:tungphamit/cnow-ai-kit.git`.
