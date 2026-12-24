# Playbook Chuyển Đổi: Từ Vibe Coding Sang Spec-Driven Development (SDD)

_Last updated: 2026-12-24 (`v4.0.0` — Global Project-Agnostic Playbook cho 6 vị trí IT · Frontier Models 12/2026)_

Tài liệu này là **cẩm nang vận hành chuẩn** hướng dẫn toàn bộ 6 vị trí IT (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`) làm việc theo **Spec-Driven Development (SDD)** trên **bất kỳ dự án phần mềm nào** — lấy **Đặc tả (Spec)** + **Hồ sơ Workspace thực tế** (`.agents/workspace/workspace-profile.md`) làm nguồn sự thật duy nhất để điều phối cả con người lẫn AI Agents trên **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle**.

---

## 0. Bước Khởi Tạo Trên Dự Án Mới (First-Run Consent & Workspace Discovery)

Trước khi bắt đầu công việc trên một workspace mới, `cnow-ai-kit` **không bao giờ mang sẵn kiến thức hay version package của dự án khác**. Thay vào đó:

1. **Qua CLI / Web UI**: Chạy `npx github:tungphamit/cnow-ai-kit init --interactive` hoặc `scan --deep` (hoặc mở `ui`). Công cụ hiển thị phạm vi chỉ-đọc (bỏ qua `.env*`/secrets), **xin quyền tường minh từ người dùng**, đọc chung danh sách loại trừ từ `codegraph.json` + `.cnow-scan-ignore` + `--exclude`, sau đó tự động phát hiện Single-Repo / Monorepo / Multi-Repo, phân tầng repo (`Shared Core`, `Backend API`, `Frontend Web`, `Worker / Queue`, `Infra / Tooling`), trích xuất ngôn ngữ, framework, version package, scripts và nhánh Git vào `.agents/workspace/workspace-profile.{md,json}` cùng `.agents/library/` rỗng 6 miền.
2. **Qua AI Agent First-Run Guard**: Nếu mở phiên chat AI trên một workspace chưa có `.agents/workspace/workspace-profile.md`, Agent tự kích hoạt skill `workspace-onboarding` và mở **popup hỏi đáp trực quan** (`ask_question` / `AskUserQuestion`) để xin quyền quét trước khi chạm vào mã nguồn.

---

## 1. Vì Sao Phải Bỏ Vibe Coding Sang Spec-Driven Development?

| Tiêu chí | Vibe Coding (Rủi ro cao) | Spec-Driven Development (Chuẩn Global SDD `v4.0`) |
| :--- | :--- | :--- |
| **Đầu vào cho AI** | 1 câu prompt mơ hồ hoặc tiêu đề ticket ngắn | Spec có cấu trúc (`<TICKET-ID>-prd.md`, `<TICKET-ID>-plan.md`) |
| **Cách AI xử lý chỗ thiếu** | Tự suy diễn âm thầm → lệch nghiệp vụ | **Gate 0 (`grill-me`)**: Mở popup hỏi đáp (`ask_question` / `AskUserQuestion`) kèm `(Recommended)` để chốt phương án |
| **Ngữ cảnh công nghệ** | Đoán version package/framework từ ký ức cũ | Đọc `.agents/workspace/workspace-profile.md` quét trực tiếp từ dự án hiện tại + truy vết qua `CodeGraph` |
| **Phạm vi sửa code** | Tự refactor tràn lan, dễ vỡ DI & conflict nhánh | Bám sát plan, giữ *Minimal File Footprint*, kiểm soát context dưới trần Always-On `8K` chars |
| **Bàn giao liên phòng ban** | Chat rời rạc, vị trí sau phải hỏi lại | Nối tiếp 6 Artifact chuẩn `<TICKET-ID>-*`, AI sau đọc thẳng đầu ra AI trước |
| **Kiểm chứng chất lượng** | "Trông có vẻ chạy rồi" → lọt lỗi lên Staging/Prod | Cổng kiểm chứng cứng: Build, Typecheck, Lint, TDD, Fresh-Context `code-reviewer` 5 chiều, QA Matrix |
| **Tích lũy tri thức** | Đóng phiên chat là quên sạch | Phản tư bài học `cue → lesson → evidence` vào `.agents/library/` (tách bạch với `MEMORY.md` cá nhân) |

---

## 2. Luồng Vận Hành SDD Đầu-Cuối Qua Gate 0 + 6 Cổng Kiểm Duyệt

```mermaid
flowchart LR
    G0["Gate 0: Reverse Interview\nPopup ask_question / AskUserQuestion\nChốt phương án & Plan"]
    G1["Gate 1: BA / PO\n<TICKET>-prd.md\n(BR & AC)"]
    G2["Gate 2: UI / UX\n<TICKET>-design-spec.md\n(Tokens & 5 States)"]
    G3["Gate 3: TechLead\n<TICKET>-plan.md\n(ADR & Contract)"]
    G4["Gate 4: Developer\n<TICKET>-handoff.md\n(Build/Test/Review)"]
    G5["Gate 5: QC / QA\n<TICKET>-qa-report.md\n(Matrix & Sign-off)"]
    G6["Gate 6: DevOps / SRE\n<TICKET>-release-runbook.md\n(Go-Live & Learn)"]

    G0 --> G1 --> G2 --> G3 --> G4 --> G5 --> G6
    G6 -.->|"/learn & /retro"| LIB["Project Experience Library\n(.agents/library/)"]
```

> **Nguyên tắc vàng của SDD (Gate 0 → Gate 6)**:
> - **Gate 0 (Phỏng vấn Ngược — `grill-me` / `brainstorm`)**: Bất kỳ yêu cầu nào còn điểm mở về nghiệp vụ, hợp đồng, edge cases hoặc thiết kế đều mở **popup câu hỏi trực quan** (ưu tiên `ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code, đặt phương án `(Recommended)` ở đầu) để chốt rõ phương án (*Design It Twice*) và kế hoạch triển khai đầy đủ trước khi code.
> - **Không nhảy cóc qua Gate**: Nếu Spec đầu vào thiếu `AC-xx`, thiếu trạng thái UI, hoặc thiếu phân tích concurrency → trả ngược về bước trước để bổ sung vào Spec, **không tự đoán trong code**.

---

## 3. Cách Làm Việc Chi Tiết Cho Từng Vị Trí & Global Subagent (`v4.0.0`)

*(Mặc định IDE/CLI chỉ cài **6–12 Core Skills/role** chống Skill Shadowing; dùng `--all-skills` để cài thêm Optional Skill Packs. Riêng `--clients app-bundle` luôn tự động xuất **FULL role skills** cho Claude Projects / Gemini Gems.)*

### Vị trí 1: BA / PO — Khởi tạo Nguồn Sự Thật Nghiệp Vụ
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role ba --clients antigravity,app-bundle --model claude-5.6 --scan`
- **Subagents**: `ba-business-analyst` (`disallowedTools: [Bash]`, `maxTurns: 12`) phối hợp `systems-architect` (`disallowedTools: [Write, Edit]`).
- **Core Skills (7)**: `workspace-onboarding`, `brainstorm`, `grill-me`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary`, `ba-product-discovery`.
- **Optional / App Bundle FULL (16)**: Thêm `ba-user-story-mapping`, `ba-prioritization-frameworks`, `ba-jtbd-requirements`, `ba-process-modeling-bpmn`, `write-plan`, `domain-model`, `learn`, `retro`, `planning-with-files`.
- **Gate 1 (Definition of Done)**: Đủ `BR-xx`, đủ `AC-xx` dạng `Given-When-Then` đo lường được, rõ In-Scope / Out-of-Scope và bảng phân quyền RBAC trong `docs/specs/<TICKET-ID>/<TICKET-ID>-prd.md`.

### Vị trí 2: UI / UX Designer — Chuẩn hóa Giao diện & Trạng thái
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role uiux --clients antigravity,cursor,app-bundle --model gemini-neon --scan`
- **Subagents**: `uiux-design-specialist` (`disallowedTools: [Bash]`, `maxTurns: 12`) & `frontend-engineer`.
- **Core Skills (6)**: `workspace-onboarding`, `brainstorm`, `grill-me`, `ui-ux-pro-max` *(kèm 4 CSV offline cốt lõi 196 KB + Figma/Stitch/Chrome DevTools MCP)*, `uiux-design-spec-handoff`, `web-quality-audit`. *(Optional/Full: 9 skills.)*
- **Gate 2**: Có link Figma/Stitch, map đúng Design System của dự án hiện tại, đủ **5 trạng thái UI** (`Empty`, `Loading`, `Success`, `Error`, `Disabled/Read-only`) và đạt **WCAG 2.1 AA** (tương phản $\ge 4.5:1$, tap target Mobile $\ge 44\text{px}$).

### Vị trí 3: TechLead / Architect — Thiết kế Kiến trúc & Lập Plan Thực Thi
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model gemini-carbon --scan` *(hoặc `--model claude-5.6` / `hybrid`)*
- **Subagents**: Toàn bộ **9 Subagents** (`systems-architect` & `code-reviewer` chạy ở chế độ read-only `disallowedTools: [Write, Edit]` với `effort: high`).
- **Core Skills (12)**: `workspace-onboarding`, `brainstorm`, `grill-me`, `write-plan`, `execute-plan`, `codebase-design-review`, `tdd`, `debug`, `code-review`, `verify`, `worktree`, `finish-branch` *(dùng `--all-skills` để cài đủ 47 Canonical Skills)*.
- **Truy vết đa repo**: Ưu tiên **CodeGraph** (`codegraph_explore` / `.agents/rules/codegraph.md`) trước khi grep rộng.
- **Gate 3**: Rõ hợp đồng chia sẻ (API/DTO/Schema/Queue), đảm bảo *Zero Cross-Domain Write*, đã phân tích *Design It Twice* (2 phương án + Trade-off Matrix) và 4 kịch bản biên (Timeout/Retry, Concurrency/Lock, Consistency, Schema Compatibility).

### Vị trí 4: Developer (Backend / Frontend / Fullstack) — Làm rõ Yêu cầu & Thực thi Kỷ luật Theo Spec
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model gemini-neon --scan` *(hoặc `claude-5.6` / `gpt-6.3-astra` / `hybrid`)*
- **Subagents**: `systems-architect`, `backend-engineer`, `frontend-engineer`, `integration-specialist` (`effort: high`), `qa-debugger` (`isolation: worktree`, `effort: high`), `code-reviewer` (fresh-context, `effort: high`).
- **Core Skills (12)**: `workspace-onboarding`, `brainstorm`, `grill-me`, `write-plan`, `execute-plan`, `tdd`, `debug`, `code-review`, `verify`, `worktree`, `finish-branch`, `webapp-testing`. *(Optional/Full: 23 skills.)*
- **Bước 0 bắt buộc của Developer (Khi nhận Jira Ticket hoặc Message trực tiếp từ BA / PM / PO)**:
  1. Dán nội dung Jira / tin nhắn BA-PM-PO và gọi `grill-me` / `brainstorm` — AI tự khảo sát code trước (không hỏi những gì code đã trả lời).
  2. AI tách rõ **2 đầu ra**: (a) mở popup `ask_question`/`AskUserQuestion` chốt phương án kỹ thuật (*Design It Twice*, phạm vi file, tương thích ngược) với Developer và (b) xuất sẵn **bản nháp câu hỏi nghiệp vụ** (đánh nhãn `[BLOCKING]`/`[NON-BLOCKING]` kèm phương án `(Đề xuất)` A/B) để Developer copy-paste gửi lên Jira/Chat cho BA, PM, PO chốt nhanh.
  3. Không tự suy diễn viết code khi còn câu hỏi `[BLOCKING]` chưa chốt; sau khi chốt xong → lập plan (`write-plan`) rồi mới triển khai.
- **Gate 4**: Chạy đúng lệnh `build` / `typecheck` / `lint` / `test` phát hiện trong `workspace-profile.md` (100% PASS), chạy `code-reviewer` trong fresh context với thay đổi lớn/đường găng, giữ *Minimal File Footprint*, xuất `<TICKET-ID>-handoff.md` đủ 5 mục.

### Vị trí 5: QC / QA Engineer — Kiểm chứng Theo Ma trận Rủi ro & Hợp đồng
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role qc --clients claude,vscode --model claude-5.6 --scan`
- **Subagents**: `qa-debugger` (`isolation: worktree`, `maxTurns: 20`, `effort: high`) & `code-reviewer`.
- **Core Skills (8)**: `workspace-onboarding`, `grill-me`, `qc-test-plan-matrix`, `webapp-testing` *(Playwright MCP/CLI + `scripts/with_server.py`)*, `qa-exploratory-testing`, `qa-bug-triage-report`, `qa-security-owasp-audit`, `verify`. *(Optional/Full: 15 skills gồm `qc-api-contract-audit`, `qc-regression-checklist`, `web-quality-audit`, `tdd`, `debug`.)*
- **Gate 5**: 100% P0/P1 PASS, có Unhappy Path (double-submit concurrency, RBAC 403, boundary data), không còn Critical/Blocker bug trong `<TICKET-ID>-qa-report.md`.

### Vị trí 6: DevOps / SRE — Triển khai An toàn & Vận hành Chủ động
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role devops --clients all --model hybrid --scan`
- **Subagents**: `devops-sre-engineer` (`maxTurns: 18`) & `systems-architect`.
- **Core Skills (7)**: `workspace-onboarding`, `grill-me`, `devops-ci-cd`, `devops-incident-runbook`, `devops-release-readiness`, `verify`, `finish-branch` *(kết hợp `npx github:tungphamit/cnow-ai-kit doctor` & `node .agents/scripts/check-governance.mjs`)*. *(Optional/Full: 13 skills.)*
- **Gate 6**: Rõ thứ tự deploy, kiểm tra biến môi trường (không lưu secret trong docs), kế hoạch rollback nhanh, smoke test & monitoring sau go-live trong `<TICKET-ID>-release-runbook.md`.

---

## 4. Kỷ Luật Ngữ Cảnh 2026 (Context Hygiene & Anti-Context-Rot)

- **Chuyển ticket → `/clear`**: Bắt đầu phiên sạch cho mỗi ticket/task độc lập để tránh nhiễu ngữ cảnh cũ.
- **Dùng `/compact` chủ động**: Khi phiên dài tiến gần **~50% cửa sổ ngữ cảnh** (đặc biệt giữ phiên dưới mốc **272K short-context cliff** khi chạy `gpt-6.3-astra`), nén hội thoại để giữ độ sắc bén suy luận và tránh tăng gấp đôi chi phí token.
- **Tách bạch Bộ nhớ Cá nhân vs Tập thể**:
  - `MEMORY.md` / ghi chú cá nhân: thói quen riêng của từng thành viên, không commit làm phình context chung.
  - `.agents/library/<domain>/`: bài học thực chiến `cue → lesson → evidence` đã kiểm chứng, dùng chung cho toàn đội ngũ và mọi AI Agent trong dự án.

---

## 5. Ngoại Lệ Đường Tắt: Pure Mechanical Edit (Tránh Quan Liêu)

SDD không biến các chỉnh sửa hiển nhiên 100% thành thủ tục rườm rà:
- **Áp dụng cho**: Sửa lỗi chính tả, đổi copy/nhãn cố định do người dùng chỉ định nguyên văn, không có bất kỳ quyết định nghiệp vụ hay thay đổi hợp đồng nào.
- **Quy trình rút gọn**: Trình bày ngắn gọn diff dự kiến → sửa gọn → chạy lệnh xác thực của dự án → bàn giao. Không cần lập 6 file Spec.

---

## 6. Vòng Lặp Học Hỏi Cục Bộ & Nâng Cấp Global Kit

- **Tri thức đặc thù của dự án hiện tại**: Lưu tại `.agents/library/<domain>/` thông qua `/learn` hoặc `/retro` (chỉ phục vụ dự án đó, không rò rỉ sang dự án khác).
- **Kinh nghiệm kỹ thuật phổ quát (Global)**: Nếu muốn đóng góp một nguyên lý tổng quát về bộ Global Kit chung, chạy `npm run audit:global` để bảo đảm **0 rò rỉ dữ liệu dự án** trước khi mở PR bằng `npx github:tungphamit/cnow-ai-kit contribute --push`.
