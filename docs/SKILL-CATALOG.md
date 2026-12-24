# Danh Mục Global Skills, Rules & Subagents (`v4.0.0`)

_Last updated: 2026-12-24 (`v4.0.0` — 100% Project-Agnostic · 47 Canonical Skills · 10 Path-Scoped Rules · 9 Least-Privilege Subagents)_

Tài liệu này mô tả **kiến trúc Hybrid 3-Tier chống Context Rot** của `cnow-ai-kit v4.0.0`, cơ chế **chống Skill Shadowing (SkillsBench 2026)** và danh mục đầy đủ **47 Canonical Skills**, **10 On-Demand Rules** và **9 Least-Privilege Subagents** áp dụng đồng nhất cho mọi dự án phần mềm trên **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle** (Claude Projects / Gemini Gems).

---

## 1. Kiến Trúc Hybrid 3-Tier & Chống Context Rot (`v4.0.0`)

1. **Tầng 1 — Always-On Core (`<= 8,000 chars`, thực tế ~5.5K chars)**:
   - `AGENTS.md` (biên dịch động theo đúng role cài đặt, **0 dead router links**) + `.agents/AGENTS.md` + thin vendor adapter (`CLAUDE.md` / `GEMINI.md` / `CURSOR.md`).
   - Sử dụng giọng điềm tĩnh chuẩn GCBC (*Goal–Context–Boundaries–Checks*), gắn `<important if="...">` cho điều kiện biên, và tách bạch rõ `MEMORY.md` (ghi chú cá nhân) với `.agents/library/` (kinh nghiệm chung của dự án).
2. **Tầng 2 — On-Demand & Path-Scoped Rules (10 Rules + `workspace-profile.md`)**:
   - Toàn bộ 10 rules trong `.agents/rules/*.md` dùng `trigger: model_decision` kèm `paths:` glob (biên dịch thành single-string brace expansion `{a,b}` cho Claude Code & Cursor — giữ đủ **100% globs**, không rơi pattern).
   - Hồ sơ tri thức cục bộ của từng dự án (`.agents/workspace/workspace-profile.{md,json}`) chỉ nạp khi cần sau bước xin quyền quét (`scan`), hỗ trợ đọc chung `codegraph.json` (`exclude`), `.cnow-scan-ignore`, `--exclude` và phân tầng repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`).
3. **Tầng 3 — Progressive Disclosure Skills (47 Canonical Skills + `references/`)**:
   - Tuân thủ chuẩn mở `agentskills.io`: **0 trùng lặp trigger**, `<= 420` dòng/file, `description <= 185` chars; tài liệu tham chiếu chi tiết tách sang `references/` để chỉ đọc khi kích hoạt.
   - **Chống Skill Shadowing**: Mặc định IDE/CLI chỉ cài **6–12 Core Skills/role** (thêm `--all-skills` hoặc tick trong Web UI để cài đủ Optional Skill Packs); riêng **App Bundle** (`Claude Projects` / `Gemini Gems`) luôn tự động xuất **FULL role skills** (`skills + optionalSkills`).

---

## 2. Phân Bổ Core Skills vs Full Skills Theo 6 Vị Trí IT

| Vai trò (`--role`) | Core Skills (Mặc định IDE/CLI) | Full Skills (`--all-skills` / App Bundle) | Subagents đi kèm |
| :--- | :---: | :---: | :--- |
| **`ba`** | **7** (`workspace-onboarding`, `brainstorm`, `grill-me`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary`, `ba-product-discovery`) | **16** *(+ Story Mapping, Prioritization, JTBD, BPMN, `write-plan`, `domain-model`, `learn`, `retro`, `planning-with-files`)* | `ba-business-analyst`, `systems-architect` |
| **`uiux`** | **6** (`workspace-onboarding`, `brainstorm`, `grill-me`, `ui-ux-pro-max`, `uiux-design-spec-handoff`, `web-quality-audit`) | **9** *(+ `frontend-web-engineering`, `learn`, `retro`)* | `uiux-design-specialist`, `frontend-engineer` |
| **`techlead`** | **12** (`workspace-onboarding`, `brainstorm`, `grill-me`, `write-plan`, `execute-plan`, `codebase-design-review`, `tdd`, `debug`, `code-review`, `verify`, `worktree`, `finish-branch`) | **47** *(toàn bộ Canonical Skills)* | Toàn bộ **9** Subagents |
| **`developer`** | **12** (`workspace-onboarding`, `brainstorm`, `grill-me`, `write-plan`, `execute-plan`, `tdd`, `debug`, `code-review`, `verify`, `worktree`, `finish-branch`, `webapp-testing`) | **23** *(+ Backend, Frontend, DB Indexing, S3, Payment Webhook, Dashboard, `ui-ux-pro-max`, `harness2`, `learn`, `retro`, `planning-with-files`)* | `systems-architect`, `backend-engineer`, `frontend-engineer`, `integration-specialist`, `qa-debugger`, `code-reviewer` |
| **`qc`** | **8** (`workspace-onboarding`, `grill-me`, `qc-test-plan-matrix`, `webapp-testing`, `qa-exploratory-testing`, `qa-bug-triage-report`, `qa-security-owasp-audit`, `verify`) | **15** *(+ `qc-api-contract-audit`, `qc-regression-checklist`, `web-quality-audit`, `tdd`, `debug`, `learn`, `retro`)* | `qa-debugger`, `code-reviewer` |
| **`devops`** | **7** (`workspace-onboarding`, `grill-me`, `devops-ci-cd`, `devops-incident-runbook`, `devops-release-readiness`, `verify`, `finish-branch`) | **13** *(+ `cloud-storage-s3`, `database-indexing-optimization`, `web-quality-audit`, `worktree`, `learn`, `retro`)* | `devops-sre-engineer`, `systems-architect` |

---

## 3. Các Nguồn Tinh Hoa Quốc Tế & Công Cụ Nền Tảng (`v4.0.0`)

- **`obra/superpowers` (`v7.1.0`) + `mattpocock/skills` (`v1.3.2`)**: Kỷ luật SDLC (`brainstorm`, `grill-me` popup hỏi đáp ngược, `write-plan`, `execute-plan`, `tdd`, `debug` 4 pha, `code-review` 5 chiều, `verify` Iron Law, `worktree`, `finish-branch`, `retro`, `writing-skills`, `diagnosing-superpowers`).
- **`google-research/harness2` + Cross-Platform Node.js Guardrails**: Bề mặt `c1..c8`, Experience Library 6 miền phổ quát (`.agents/library/`), cùng bộ kiểm toán & guardrail thuần Node.js **`check-governance.mjs`** và **`hook-guard.mjs`** (chạy mượt trên macOS/Linux/Windows không cần Bash/Python; whitelist `.env.example`, `.env.sample`, `.env.template`, `.env.dist`).
- **CodeGraph (`@colbymchenry/codegraph` + `.agents/rules/codegraph.md`)**: Đồ thị AST + call-graph SQLite WAL tự đồng bộ nền, cung cấp 1 MCP tool duy nhất (`codegraph_explore`) giúp truy vết call paths & blast radius tiết kiệm token thay thế hoàn toàn `graphify`.
- **`nextlevelbuilder/ui-ux-pro-max-skill` (Curated 196 KB)**: Giữ đúng **4 file CSV cốt lõi** trong `references/` (`colors.csv`, `typography.csv`, `ui-reasoning.csv`, `ux-guidelines.csv`) để tra cứu offline siêu nhẹ kết hợp Figma / Stitch / Chrome DevTools MCP.
- **`anthropics/skills` & Bộ QC/BA Cộng Đồng**: Chuẩn mở `SKILL.md`, `webapp-testing` (kèm `scripts/with_server.py` & Playwright Accessibility Tree), `garrytan/gstack`, `phuryn/pm-skills`, `petrkindlmann/qa-skills` (OWASP Top 10 2025, Bug Triage Fingerprinting) & IIBA BABOK.

---

## 4. Danh Mục 47 Canonical Skills

| Nhóm chuyên môn | Canonical Skills (47) |
| :--- | :--- |
| **Onboarding & Governance (7)** | `workspace-onboarding`, `using-superpowers`, `harness2`, `learn`, `retro`, `writing-skills`, `diagnosing-superpowers` |
| **SDLC Workflow Core (10)** | `brainstorm`, `grill-me`, `write-plan`, `execute-plan`, `tdd`, `debug`, `code-review`, `verify`, `worktree`, `finish-branch` |
| **Kiến trúc & Kế hoạch dài hạn (3)** | `codebase-design-review`, `domain-model`, `planning-with-files` |
| **Backend, Dữ liệu & Tích hợp (4)** | `backend-api-engineering`, `database-indexing-optimization`, `cloud-storage-s3`, `payment-webhook-reliability` |
| **Frontend, UI/UX & Web Quality (5)** | `frontend-web-engineering`, `dashboard-analytics-delivery`, `ui-ux-pro-max`, `uiux-design-spec-handoff`, `web-quality-audit` |
| **BA / Product (8)** | `ba-product-discovery`, `ba-user-story-mapping`, `ba-prioritization-frameworks`, `ba-jtbd-requirements`, `ba-process-modeling-bpmn`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary` |
| **QC / QA & Bảo mật (7)** | `webapp-testing`, `qa-exploratory-testing`, `qa-bug-triage-report`, `qa-security-owasp-audit`, `qc-test-plan-matrix`, `qc-api-contract-audit`, `qc-regression-checklist` |
| **DevOps / SRE (3)** | `devops-ci-cd`, `devops-incident-runbook`, `devops-release-readiness` |

---

## 5. Bảng 9 Subagents Chuẩn Least-Privilege & Effort Mapping (`v4.0.0`)

| Subagent | Vai trò | `maxTurns` | Hạn chế quyền / Cô lập | `effort` mặc định (Frontier Presets) |
| :--- | :--- | :---: | :--- | :---: |
| `systems-architect` | Khảo sát đa repo, E2E trace, Design It Twice, ADR | `15` | `disallowedTools: [Write, Edit]` | `high` |
| `code-reviewer` | Kiểm toán fresh-context 5 chiều + Regression Guard | `12` | `disallowedTools: [Write, Edit]` | `high` |
| `integration-specialist` | Thanh toán, Webhook HMAC/RSA, S3, đối soát | `25` | — | `high` |
| `qa-debugger` | Exploratory QA, Playwright E2E, OWASP, Debug 4 pha | `20` | `isolation: worktree` | `high` |
| `backend-engineer` | Gate 0 Jira/BA-PM-PO + Backend API, Queue, DB | `25` | — | `medium` |
| `frontend-engineer` | Gate 0 Jira/BA-PM-PO + SPA/SSR, CWV, WCAG | `25` | — | `medium` |
| `ba-business-analyst` | Phỏng vấn ngược, Product Discovery, PRD, AC | `12` | `disallowedTools: [Bash]` | `medium` |
| `uiux-design-specialist` | Design Tokens, 5 trạng thái UI, WCAG 2.1 AA | `12` | `disallowedTools: [Bash]` | `medium` |
| `devops-sre-engineer` | CI/CD, Incident Runbook, Release & Rollback | `18` | — | `medium` |
