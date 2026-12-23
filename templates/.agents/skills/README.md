# Danh Mục Kỹ Năng Toàn Cầu (Global Skills Catalog — 57 Skills)

_Last updated: 2026-12-23 (v3.1 — Bổ sung 10 Global Skills nổi tiếng cho BA/PO & QC/QA từ GitHub upstream)_

Mọi kỹ năng dưới đây được thiết kế **độc lập với dự án** (không hardcode tên thương hiệu, phiên bản package hay mã lỗi đặc thù). Ngữ cảnh dự án thực tế được nạp động từ `.agents/workspace/workspace-profile.md` (sau khi người dùng cấp quyền quét lần đầu) và `.agents/library/<domain>/INDEX.md`.

---

## 1. Khởi Tạo Workspace, Phỏng Vấn & Điều Phối (12 Skills)
| Skill | Mục đích |
| :--- | :--- |
| `workspace-onboarding` | Phỏng vấn xin quyền (popup `ask_question`/`AskUserQuestion`) và quét workspace lần đầu để nạp repos, package, version, scripts và nhánh Git vào `.agents/workspace/workspace-profile.{md,json}`. |
| `grilling` | Phỏng vấn phản biện theo Design Tree & Frontier Rounds, ưu tiên popup tương tác kèm `(Recommended)`. |
| `grill-me` | Entrypoint phỏng vấn ngược bắt buộc trước khi chốt phương án & kế hoạch triển khai đầy đủ. |
| `brainstorm` | Quy trình khám phá yêu cầu, phỏng vấn ngược bắt buộc, *Design It Twice* và chuyển sang `write-plan`. |
| `brainstorming` | Khung brainstorm `superpowers@v7.1.0` kèm Global Hard Override chặn tự đoán defaults. |
| `write-plan` | Lập kế hoạch triển khai đầy đủ (Bite-Sized Planning) kèm Pre-Plan Completeness Gate. |
| `execute-plan` | Thực thi kế hoạch đơn luồng tuần tự kèm 2 cổng kiểm duyệt (Spec Compliance & Code Quality). |
| `single-flow-task-execution` | Master Skill quản trị vòng đời tác vụ đơn luồng và Iron Law of Verification. |
| `codebase-design-review` | Thiết kế 2 phương án (*Design It Twice*), Deep Modules & Seams, Deepening lỗi biên & ADR. |
| `domain-model` | Xây dựng Domain Model, Ubiquitous Language (`GLOSSARY.md`) và bảo vệ ranh giới module. |
| `planning-with-files` | Lưu trạng thái kế hoạch bền vững trên đĩa cho tác vụ dài nhiều bước. |
| `graphify` | Truy vấn đồ thị tri thức codebase (`graphify-out/`) để khảo sát kiến trúc & luồng phụ thuộc. |

## 2. Chuyên Môn Kỹ Thuật Phổ Quát (7 Skills)
| Skill | Mục đích |
| :--- | :--- |
| `backend-api-engineering` | Thiết kế API, Microservices, Route Order, RBAC, Concurrency, Atomic Update, Queue Consumer, Lock `finally`, Broadcast Cache & Async Backfill. |
| `frontend-web-engineering` | Phát triển SPA/SSR/Admin Portal, LCP/CLS/INP, CDN Cache Safety, chống render loop, Form UX & Master Data fallback. |
| `database-indexing-optimization` | Tối ưu chỉ mục ESR, `.lean()`/projection, diệt N+1, chống `COLLSCAN`, Keyset Pagination & Zero-Downtime Migration. |
| `cloud-storage-s3` | Presigned URL ngắn hạn, Multipart Streaming (>50MB), kiểm tra MIME & cô lập bucket. |
| `payment-webhook-reliability` | Idempotency Key, Atomic CAS, phòng thủ đa tenant/pháp nhân 3 lớp, verify HMAC trên `rawBody`, an toàn `REFUND` & log redaction. |
| `dashboard-analytics-delivery` | Tách Global Statistic khỏi API phân trang, lọc thời gian đúng kiểu dữ liệu & xuất báo cáo lớn. |
| `web-quality-audit` | Kiểm định Web 4 trụ cột: Core Web Vitals, SEO/JSON-LD, UI/UX WCAG 2.1 AA, và Load/CDN Cache. |

## 3. Kiểm Thử, Gỡ Lỗi, Review & Quản Trị Git (12 Skills)
| Skill | Mục đích |
| :--- | :--- |
| `tdd` | Phát triển hướng kiểm thử theo Seam Agreement & Vertical Slicing. |
| `test-driven-development` | Master Skill TDD Red-Green-Refactor + Ma trận Unhappy Path & Concurrency. |
| `debug` | Điều tra lỗi 4 pha (Redact First, Tight Red-Capable Loop, 3–5 Falsifiable Hypotheses, Tagged Logs). |
| `systematic-debugging` | Kỷ luật tìm nguyên nhân gốc rễ 4 pha trước khi sửa (`superpowers@v7.1.0`). |
| `diagnosing-superpowers` | Chẩn đoán phiên làm việc gặp trục trặc trong quy trình AI Agent. |
| `code-review` | Rà soát diff 5 chiều kèm fresh-context subagent và phân loại Mechanical vs Judgement. |
| `code-review-assistant` | Quy trình Code Review 360° (Self-review, Requesting, Receiving). |
| `verify` | Luật sắt xác thực bằng chứng build/typecheck/lint/test theo `workspace-profile.md`. |
| `worktree` | Tạo Git Worktree cô lập theo nhánh gốc tự động phát hiện của từng repo. |
| `finish-branch` | Hoàn tất nhánh, Safer Worktree Cleanup, đưa deferred findings vào PR/MR và phản tư `/learn`/`/retro`. |
| `squash-branch` | Gộp commit an toàn khi người dùng yêu cầu kèm Contamination Audit. |
| `git-branch-squash` | Master Skill Git Workflow, Atomic Multi-Commit, Contamination Audit & khử nhiễm nhánh bẩn. |

## 4. Kỹ Năng Theo 6 Vị Trí IT — Spec-Driven Development (21 Skills)
- **BA / PO (8)**:
  - `ba-product-discovery` (`garrytan/gstack` `/office-hours` & `/plan-ceo-review` + `rohanpatriot/product-skills`): Premise Challenge, Opportunity Solution Tree & Assumption Mapping.
  - `ba-user-story-mapping` (`rohanpatriot/product-skills` + `phuryn/pm-skills` + `deanpeters`): Jeff Patton Story Mapping, Walking Skeleton & INVEST User Stories.
  - `ba-prioritization-frameworks` (`phuryn/pm-skills` + `alirezarezvani/claude-skills`): Opportunity Score, RICE, ICE, WSJF, Kano & MoSCoW.
  - `ba-jtbd-requirements` (`phuryn/pm-skills` + `rohanpatriot` + `deanpeters`): Jobs-to-be-Done, 4 Lực Chuyển Đổi & Job Stories.
  - `ba-process-modeling-bpmn` (IIBA BABOK + `deanpeters`): Mô hình hóa AS-IS/TO-BE Swimlane, State Machine & 6 điểm kiểm toán lỗ hổng quy trình.
  - `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary`: Đặc tả PRD Gate 1, tiêu chí Given-When-Then & Từ điển Domain.
- **UI/UX (2)**: `ui-ux-pro-max`, `uiux-design-spec-handoff`
- **QC / QA (8)**:
  - `webapp-testing` (`anthropics/skills`): Kiểm thử Web local bằng Playwright kèm `scripts/with_server.py`, Reconnaissance-then-Action & console/network/visual evidence.
  - `qa-exploratory-testing` (`garrytan/gstack` `/qa` + `qualiow` + `petrkindlmann/qa-skills`): Vòng lặp thăm dò Charter → Probe → Chứng minh bug có bằng chứng → Self-Regulation.
  - `playwright-e2e-automation` (`lackeyjb/playwright-skill` + `petrkindlmann/qa-skills`): POM, user-facing locators, web-first assertions, chống flaky & Trace Viewer.
  - `qa-bug-triage-report` (`petrkindlmann/qa-skills` + `gstack`): Chuẩn hóa log, dấu vân tay chống trùng lặp, phân loại P0–P3 & Bug Report tối giản.
  - `qa-security-owasp-audit` (`petrkindlmann/qa-skills` + OWASP Top 10 2025): Kiểm thử nhánh phủ định IDOR/RBAC, Account-Switch Leak, Injection, SSRF & Supply Chain.
  - `qc-test-plan-matrix`, `qc-api-contract-audit`, `qc-regression-checklist`: Ma trận kiểm thử Gate 5, kiểm toán hợp đồng API & Regression Checklist.
- **DevOps / SRE (3)**: `devops-ci-cd`, `devops-incident-runbook`, `devops-release-readiness`

## 5. Harness², Phản Tư & Siêu Kỹ Năng (5 Skills)
- `harness2`: Điều phối bề mặt `c1..c8` và 6 miền Experience Library phổ quát (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`).
- `learn`: Chuyển hóa bài học thực chiến của dự án hiện tại thành kiểm tra tự động (`INV`) hoặc tri thức `.agents/library/` (`DOM`).
- `retro`: Phản tư 7 chiều nâng cấp môi trường vận hành Agent (`mattpocock/skills@v1.3.2`).
- `using-superpowers`, `writing-skills`: Kích hoạt và biên soạn kỹ năng chuẩn (`<20KB`, SSOT, không no-ops).
