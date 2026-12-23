# Playbook Chuyển Đổi: Từ Vibe Coding Sang Spec-Driven Development (SDD)

_Last updated: 2026-12-23 (`v3.0.0` — Global Project-Agnostic Playbook cho 6 vị trí IT)_

Tài liệu này là **cẩm nang vận hành chuẩn** hướng dẫn toàn bộ 6 vị trí IT (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`) làm việc theo **Spec-Driven Development (SDD)** trên **bất kỳ dự án phần mềm nào** — lấy **Đặc tả (Spec)** + **Hồ sơ Workspace thực tế** (`.agents/workspace/workspace-profile.md`) làm nguồn sự thật duy nhất để điều phối cả con người lẫn AI Agents trên **Claude Code**, **Gemini Antigravity**, **VS Code** và **Cursor**.

---

## 0. Bước Khởi Tạo Trên Dự Án Mới (First-Run Consent & Workspace Discovery)

Trước khi bắt đầu công việc trên một workspace mới, `cnow-ai-kit` **không bao giờ mang sẵn kiến thức hay version package của dự án khác**. Thay vào đó:

1. **Qua CLI / Web UI**: Chạy `npx github:tungphamit/cnow-ai-kit init --interactive` hoặc `scan` (hoặc mở `ui`). Công cụ sẽ hiển thị phạm vi chỉ-đọc (bỏ qua `.env*`/secrets), **xin quyền tường minh từ người dùng**, sau đó tự động phát hiện Single-Repo / Monorepo / Multi-Repo, ngôn ngữ, framework, version package, scripts và nhánh Git, lưu vào `.agents/workspace/workspace-profile.{md,json}` cùng `.agents/library/` rỗng 6 miền.
2. **Qua AI Agent First-Run Guard**: Nếu mở phiên chat AI trên một workspace chưa có `.agents/workspace/workspace-profile.md`, Agent tự kích hoạt skill `workspace-onboarding` và mở **popup hỏi đáp trực quan** (`ask_question` / `AskUserQuestion`) để xin quyền quét trước khi chạm vào mã nguồn.

---

## 1. Vì Sao Phải Bỏ Vibe Coding Sang Spec-Driven Development?

| Tiêu chí | Vibe Coding (Rủi ro cao) | Spec-Driven Development (Chuẩn Global SDD) |
| :--- | :--- | :--- |
| **Đầu vào cho AI** | 1 câu prompt mơ hồ hoặc tiêu đề ticket ngắn | Spec có cấu trúc (`<TICKET-ID>-prd.md`, `<TICKET-ID>-plan.md`) |
| **Cách AI xử lý chỗ thiếu** | Tự suy diễn âm thầm → lệch nghiệp vụ | **Gate 0**: Mở popup hỏi đáp (`ask_question` / `AskUserQuestion`) kèm `(Recommended)` để chốt phương án |
| **Ngữ cảnh công nghệ** | Đoán version package/framework từ ký ức cũ | Đọc `.agents/workspace/workspace-profile.md` quét trực tiếp từ dự án hiện tại |
| **Phạm vi sửa code** | Tự refactor tràn lan, dễ vỡ DI & conflict nhánh | Bám sát plan, giữ *Minimal File Footprint* |
| **Bàn giao liên phòng ban** | Chat rời rạc, vị trí sau phải hỏi lại | Nối tiếp 6 Artifact chuẩn `<TICKET-ID>-*`, AI sau đọc thẳng đầu ra AI trước |
| **Kiểm chứng chất lượng** | "Trông có vẻ chạy rồi" → lọt lỗi lên Staging/Prod | Cổng kiểm chứng cứng: Build, Typecheck, Lint, TDD, Review 5 chiều, QA Matrix |
| **Tích lũy tri thức** | Đóng phiên chat là quên sạch | Phản tư bài học `cue → lesson → evidence` vào `.agents/library/` của dự án |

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
> - **Gate 0 (Bắt buộc Phỏng vấn Ngược — `grilling` / `grill-me`)**: Bất kỳ yêu cầu nào còn điểm mở về nghiệp vụ, hợp đồng, edge cases hoặc thiết kế đều bắt buộc mở **popup câu hỏi trực quan** (ưu tiên `ask_question` trên Antigravity / `AskUserQuestion` trên Claude Code, đặt phương án `(Recommended)` ở đầu) để chốt rõ phương án (*Design It Twice*) và kế hoạch triển khai đầy đủ trước khi code.
> - **Không ai (kể cả AI Agent) được phép nhảy cóc qua Gate.** Nếu Spec đầu vào thiếu `AC-xx`, thiếu trạng thái UI, hoặc thiếu phân tích concurrency → trả ngược về bước trước để bổ sung vào Spec, **không tự đoán trong code**.

---

## 3. Cách Làm Việc Chi Tiết Cho Từng Vị Trí & Global Subagent

### Vị trí 1: BA / PO — Khởi tạo Nguồn Sự Thật Nghiệp Vụ
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role ba --clients antigravity,app-bundle --scan`
- **Subagent phụ trách**: `ba-business-analyst` (phối hợp `systems-architect` khi cần đánh giá tác động kỹ thuật).
- **Skills chính**: `workspace-onboarding`, `brainstorm`, `grilling`, `ba-product-discovery`, `ba-user-story-mapping`, `ba-prioritization-frameworks`, `ba-jtbd-requirements`, `ba-process-modeling-bpmn`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-domain-glossary`, `domain-model`.
- **Gate 1 (Definition of Done)**: Đủ `BR-xx`, đủ `AC-xx` dạng `Given-When-Then` đo lường được, rõ In-Scope / Out-of-Scope và bảng phân quyền RBAC trong `docs/specs/<TICKET-ID>/<TICKET-ID>-prd.md`.

### Vị trí 2: UI / UX Designer — Chuẩn hóa Giao diện & Trạng thái
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role uiux --clients antigravity,cursor,app-bundle --scan`
- **Subagent phụ trách**: `uiux-design-specialist`.
- **Skills chính**: `ui-ux-pro-max`, `uiux-design-spec-handoff`, `web-quality-audit`, `frontend-web-engineering`.
- **Gate 2**: Có link Figma/Stitch, map đúng Design System của dự án hiện tại, đủ **5 trạng thái UI** (`Empty`, `Loading`, `Success`, `Error`, `Disabled/Read-only`) và đạt **WCAG 2.1 AA** (tương phản $\ge 4.5:1$, tap target Mobile $\ge 44\text{px}$).

### Vị trí 3: TechLead / Architect — Thiết kế Kiến trúc & Lập Plan Thực Thi
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model hybrid --scan`
- **Subagent phụ trách**: `systems-architect` (thiết kế) & `code-reviewer` (nghiệm thu PR/MR).
- **Skills chính**: `codebase-design-review`, `workspace-onboarding`, `brainstorm`, `grill-me`, `write-plan`, `graphify`, `harness2`.
- **Gate 3**: Rõ hợp đồng chia sẻ (API/DTO/Schema/Queue), đảm bảo *Zero Cross-Domain Write*, đã phân tích *Design It Twice* (2 phương án + Trade-off Matrix) và 4 kịch bản biên (Timeout/Retry, Concurrency/Lock, Consistency, Schema Compatibility).

### Vị trí 4: Developer (Backend / Frontend / Fullstack) — Làm rõ Yêu cầu & Thực thi Kỷ luật Theo Spec
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid --scan`
- **Subagent phụ trách**: `backend-engineer`, `frontend-engineer`, `integration-specialist`, `code-reviewer`.
- **Skills chính**: `brainstorm`, `grill-me`, `grilling`, `write-plan`, `worktree`, `execute-plan`, `tdd`, `webapp-testing`, `playwright-e2e-automation`, `systematic-debugging`, `verify`, `code-review`, `finish-branch`, `backend-api-engineering`, `frontend-web-engineering`, `database-indexing-optimization`.
- **Bước 0 bắt buộc của Developer (Khi nhận Jira Ticket hoặc Message trực tiếp từ BA / PM / PO)**:
  1. Dán nội dung Jira / tin nhắn BA-PM-PO và gọi `grill-me` / `brainstorm` — AI tự khảo sát code trước (không hỏi những gì code đã trả lời).
  2. AI tách rõ **2 đầu ra**: (a) mở popup `ask_question`/`AskUserQuestion` chốt phương án kỹ thuật (*Design It Twice*, phạm vi file, tương thích ngược) với Developer và (b) xuất sẵn **bản nháp câu hỏi nghiệp vụ** (đánh nhãn `[BLOCKING]`/`[NON-BLOCKING]` kèm phương án `(Đề xuất)` A/B) để Developer copy-paste gửi lên Jira/Chat cho BA, PM, PO chốt nhanh.
  3. Cấm tự suy diễn viết code khi còn câu hỏi `[BLOCKING]` chưa chốt; sau khi chốt xong → lập plan (`write-plan`) rồi mới triển khai.
- **Gate 4**: Chạy đúng lệnh `build` / `typecheck` / `lint` / `test` phát hiện trong `workspace-profile.md` (100% PASS), 0 vi phạm Anti-pattern, giữ *Minimal File Footprint*, xuất `<TICKET-ID>-handoff.md` đủ 5 mục.

### Vị trí 5: QC / QA Engineer — Kiểm chứng Theo Ma trận Rủi ro & Hợp đồng
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role qc --clients claude,vscode --scan`
- **Subagent phụ trách**: `qa-debugger`.
- **Skills chính**: `webapp-testing`, `qa-exploratory-testing`, `playwright-e2e-automation`, `qa-bug-triage-report`, `qa-security-owasp-audit`, `qc-test-plan-matrix`, `qc-regression-checklist`, `qc-api-contract-audit`, `systematic-debugging`, `web-quality-audit`.
- **Gate 5**: 100% P0/P1 PASS, có Unhappy Path (double-submit concurrency, RBAC 403, boundary data), không còn Critical/Blocker bug trong `<TICKET-ID>-qa-report.md`.

### Vị trí 6: DevOps / SRE — Triển khai An toàn & Vận hành Chủ động
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role devops --clients all --scan`
- **Subagent phụ trách**: `devops-sre-engineer`.
- **Skills chính**: `devops-release-readiness`, `devops-ci-cd`, `devops-incident-runbook`, plugin `global-engineering-suite` (`workspace-doctor`).
- **Gate 6**: Rõ thứ tự deploy, kiểm tra biến môi trường (không lưu secret trong docs), kế hoạch rollback nhanh, smoke test & monitoring sau go-live trong `<TICKET-ID>-release-runbook.md`.

---

## 4. Ngoại lệ Đường Tắt: Pure Mechanical Edit (Tránh Quan Liêu)

SDD không biến các chỉnh sửa hiển nhiên 100% thành thủ tục rườm rà:
- **Áp dụng cho**: Sửa lỗi chính tả, đổi copy/nhãn cố định do người dùng chỉ định nguyên văn, không có bất kỳ quyết định nghiệp vụ hay thay đổi hợp đồng nào.
- **Quy trình rút gọn**: Trình bày ngắn gọn diff dự kiến → sửa gọn → chạy lệnh xác thực của dự án → bàn giao. Không cần lập 6 file Spec.

---

## 5. Vòng Lặp Học Hỏi Cục Bộ & Nâng Cấp Global Kit

- **Tri thức đặc thù của dự án hiện tại**: Lưu tại `.agents/library/<domain>/` thông qua `/learn` hoặc `/retro` (chỉ phục vụ dự án đó, không rò rỉ sang dự án khác).
- **Kinh nghiệm kỹ thuật phổ quát (Global)**: Nếu muốn đóng góp một nguyên lý tổng quát về bộ Global Kit chung, chạy `npm run audit:global` để bảo đảm **0 rò rỉ dữ liệu dự án** trước khi mở PR bằng `npx github:tungphamit/cnow-ai-kit contribute --push`.
