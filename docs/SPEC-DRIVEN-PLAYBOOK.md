# Playbook Chuyển Đổi: Từ Vibe Coding Sang Spec-Driven Development (SDD) — Cnow IT

_Last updated: 2026-12-21 (v2.0 — Chuẩn vận hành chung cho 6 vị trí IT tại Cnow)_

Tài liệu này là **cẩm nang vận hành chuẩn** hướng dẫn toàn bộ nhân sự IT tại Cnow (`BA/PO`, `UI/UX`, `TechLead`, `Developer`, `QC/QA`, `DevOps/SRE`) bỏ thói quen **Vibe Coding** (prompt cảm tính, sửa đâu vá đó) để làm việc theo **Spec-Driven Development (SDD)** — lấy **Đặc tả (Spec)** làm nguồn sự thật duy nhất để điều phối cả con người lẫn AI Agents trên **Claude Code** và **Gemini Antigravity**.

---

## 1. Vì Sao Phải Bỏ Vibe Coding Sang Spec-Driven Development?

| Tiêu chí | Vibe Coding (Cách cũ — Rủi ro cao) | Spec-Driven Development (Chuẩn Cnow SDD) |
| :--- | :--- | :--- |
| **Đầu vào cho AI** | 1 câu prompt mơ hồ hoặc copy tiêu đề Jira | Spec có cấu trúc (`IO-XXXX-prd.md`, `IO-XXXX-plan.md`) |
| **Cách AI xử lý chỗ thiếu** | Tự suy diễn âm thầm → sai nghiệp vụ Pico/NK | Phản biện ngược (`brainstorming` / `/grill-me`) trước khi làm |
| **Phạm vi sửa code** | AI tự refactor tràn lan, dễ vỡ DI & conflict nhánh | Bám sát plan, giữ *Minimal File Footprint* |
| **Bàn giao liên phòng ban** | Chat rời rạc trên Slack/Zalo, vị trí sau phải hỏi lại | Nối tiếp 6 Artifact chuẩn `IO-XXXX-*`, AI sau đọc thẳng đầu ra AI trước |
| **Kiểm chứng chất lượng** | "Trông có vẻ chạy rồi" → lọt lỗi lên UAT/Prod | Cổng kiểm chứng cứng: Build, ESLint, TDD, Review 5 chiều, QA Matrix |
| **Tích lũy tri thức** | Đóng phiên chat là quên sạch | Phản tư bài học `cue → lesson → evidence` vào `cnow-ai-kit` |

---

## 2. Luồng Vận Hành SDD Đầu-Cuối Qua 6 Cổng Kiểm Duyệt (6 Gates)

```mermaid
flowchart LR
    G1["1. BA / PO\nIO-XXXX-prd.md\n(Gate 1: Chốt BR & AC)"]
    G2["2. UI / UX\nIO-XXXX-design-spec.md\n(Gate 2: Tokens & 5 States)"]
    G3["3. TechLead\nIO-XXXX-plan.md\n(Gate 3: ADR & Contract)"]
    G4["4. Developer\nIO-XXXX-handoff.md\n(Gate 4: Build/Test/Review)"]
    G5["5. QC / QA\nIO-XXXX-qa-report.md\n(Gate 5: Matrix & Sign-off)"]
    G6["6. DevOps / SRE\nIO-XXXX-release-runbook.md\n(Gate 6: Go-Live & Learn)"]

    G1 --> G2 --> G3 --> G4 --> G5 --> G6
    G6 -.->|"cnow-ai-kit contribute"| LIB["Harness² Experience Library\n(tungphamit/cnow-ai-kit)"]
```

> **Nguyên tắc vàng của SDD (Gate 0 → Gate 6)**:
> - **Gate 0 (Bắt buộc Phỏng vấn Ngược — `grill-me` / `grilling`)**: Trước khi chốt bất kỳ thiết kế, Spec hay dòng code nào mà yêu cầu còn thiếu ngữ cảnh, **AI BẮT BUỘC dừng lại hỏi ngược người đưa ra yêu cầu** (ưu tiên trắc nghiệm kèm phương án `(Recommended)`) để chốt rõ phương án (*Design It Twice*) và kế hoạch triển khai đầy đủ. **Cấm tự suy diễn âm thầm.**
> - **Không ai (kể cả AI Agent) được phép nhảy cóc qua Gate.** Nếu Spec đầu vào thiếu `AC-xx`, thiếu trạng thái UI, hoặc thiếu phân tích concurrency → trả ngược về bước trước để bổ sung vào Spec, **không tự đoán trong code**.

---

## 3. Cách Làm Việc Chi Tiết Cho Từng Vị Trí & Agent

### Vị trí 1: BA / PO — Khởi tạo Nguồn Sự Thật Nghiệp Vụ
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role ba --clients antigravity,app-bundle` (hoặc dùng `npx ... ui`).
- **Agent phụ trách**: `ba-business-analyst` (phối hợp `cnow-architect` khi cần tra cứu tác động kỹ thuật).
- **Skills chính**: `brainstorming`, `ba-prd-spec`, `ba-acceptance-criteria`, `ba-cnow-domain-glossary`, `domain-model`.
- **Quy trình SDD**:
  1. Đưa yêu cầu kinh doanh thô vào Agent và yêu cầu chạy **phản biện giả định** (làm rõ Pico vs Nguyễn Kim, tồn kho, tài chính/kế toán, dữ liệu cũ, phân quyền RBAC).
  2. Chốt thuật ngữ theo `ba-cnow-domain-glossary` (tránh nhầm `Order` vs `DeliveryOrder`, `quantity` vs `canSaleQuantity`).
  3. Xuất file đặc tả chuẩn **`IO-XXXX-prd.md`** theo `.agents/artifacts/io-prd-template.md` có đánh số `BR-01..N` và `AC-01..N` dạng `Given-When-Then`.
- **Prompt mẫu chuẩn SDD**:
  > *"Dùng agent `ba-business-analyst` và skill `ba-prd-spec`. Yêu cầu kinh doanh: [mô tả]. Hãy hỏi ngược tôi tối đa 5 câu để chốt các điểm mơ hồ về thương hiệu (Pico/NK), quyền hạn và edge cases trước khi xuất `IO-XXXX-prd.md`."*
- **Gate 1 (Definition of Done)**: Đủ `BR-xx`, đủ `AC-xx` đo lường được, rõ In-Scope / Out-of-Scope và bảng RBAC.
- **Lỗi Vibe cần tránh**: Viết mô tả chung chung (*"cho phép lọc nâng cao"*, *"xử lý mượt"*) mà không định nghĩa điều kiện biên.

---

### Vị trí 2: UI / UX Designer — Chuẩn hóa Giao diện & Trạng thái
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role uiux --clients antigravity,cursor,app-bundle`.
- **Agent phụ trách**: `uiux-design-specialist`.
- **Skills chính**: `ui-ux-pro-max`, `uiux-design-spec-handoff`, `storefront-uiux-a11y`, `storefront-visual-cwv`.
- **Quy trình SDD**:
  1. Nạp **`IO-XXXX-prd.md`** làm đầu vào cho Agent.
  2. Ánh xạ thành phần giao diện theo đúng Design System: **Ng-Zorro 18** (`ecom-admin`: Drawer 720px, Table Sticky Action) hoặc **Tailwind Theme** (Storefront Pico / Nguyễn Kim).
  3. Đặc tả đủ **5 trạng thái UI** (`Default`, `Empty`, `Loading`, `Error`, `Permission Denied`) và kiểm tra **WCAG 2.1 AA** (tương phản $\ge 4.5:1$, tap target Mobile $\ge 44\text{px}$).
  4. Xuất **`IO-XXXX-design-spec.md`** theo `.agents/artifacts/io-design-spec-template.md`.
- **Prompt mẫu chuẩn SDD**:
  > *"Đọc `IO-XXXX-prd.md`. Dùng agent `uiux-design-specialist` và skill `uiux-design-spec-handoff` để lập `IO-XXXX-design-spec.md` map sang Ng-Zorro 18 / Tailwind, ghi rõ 5 trạng thái UI và checklist Mobile-First."*
- **Gate 2**: Có link Figma/Stitch, đủ 5 trạng thái UI, không thiếu màn hình lỗi/rỗng và đạt chuẩn a11y.

---

### Vị trí 3: TechLead / Architect — Thiết kế Kiến trúc & Lập Plan Thực Thi
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model hybrid`.
- **Agent phụ trách**: `cnow-architect` (thiết kế) & `code-reviewer` (nghiệm thu MR).
- **Skills chính**: `cnow-multi-repo`, `codebase-design-review`, `brainstorming`, `write-plan`, `graphify`, `harness2`.
- **Quy trình SDD**:
  1. Đọc `IO-XXXX-prd.md` + `IO-XXXX-design-spec.md` + tra `.agents/library/<domain>/INDEX.md` để kế thừa bài học cũ.
  2. Truy vết E2E trên 20 repos (`UI → API → Service → RabbitMQ → Consumer → MongoDB/Audit`).
  3. Áp dụng **Design It Twice** (2 phương án + Trade-off Matrix) và **Deepening 4 kịch bản biên** (Timeout/Retry, Redis Lock Concurrency, MongoDB Standalone Consistency, DTO Fallback).
  4. Xuất **`IO-XXXX-plan.md`** (và `ADR-XXXX.md` nếu đổi kiến trúc) theo `.agents/artifacts/io-plan-adr-template.md` với danh sách Bite-Sized Tasks theo đường dẫn file.
- **Prompt mẫu chuẩn SDD**:
  > *"Đọc `IO-XXXX-prd.md` và `IO-XXXX-design-spec.md`. Dùng agent `cnow-architect` truy vết E2E các repo bị ảnh hưởng, đề xuất 2 phương án kèm Trade-off Matrix và lập kế hoạch triển khai chi tiết `IO-XXXX-plan.md`."*
- **Gate 3**: Rõ hợp đồng `core` DTO/Queue, đảm bảo *Zero Cross-Domain Write*, đã khóa Redis Lock/Index/Fallback và chốt thứ tự triển khai.

---

### Vị trí 4: Developer (Backend / Frontend / Fullstack) — Thực thi Kỷ luật Theo Spec
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid`.
- **Agent phụ trách** (gọi đúng chuyên môn từng lớp):
  - `backend-microservice-engineer` (`core` & 11 `ecom-*` NestJS 9)
  - `admin-portal-engineer` (`ecom-admin` Angular 19 + Ng-Zorro 18)
  - `storefront-web-engineer` (`cnow-web`, `ecom-*-web`, `nk-*-web`)
  - `domain-integration-specialist` (Shopee/Lazada/TikTok, Techcombank PGW, E-Invoice, WMS/GHTK)
  - `code-reviewer` (tự kiểm toán 5 chiều trước khi bàn giao)
- **Skills chính**: `worktree`, `execute-plan`, `tdd`, `systematic-debugging`, `verify`, `code-review`, `finish-branch`.
- **Quy trình SDD (Single-Flow)**:
  1. Tạo worktree cô lập từ nhánh chuẩn (`pico` / `nk` / `main`) bằng skill `worktree` — **cấm tách từ `dev`/`uat`**.
  2. Thực thi tuần tự từng task trong **`IO-XXXX-plan.md`** theo lớp: `core` → Producer/Consumer → Client. Giữ *Minimal File Footprint*.
  3. Bắt buộc viết test (TDD Red→Green) cho phân đoạn quan trọng (Đơn hàng, Thanh toán, Tồn kho, RBAC, Consumer).
  4. Chạy xác thực cứng: `pnpm run build` / `npm run build`, `npx eslint` (cho `ecom-admin`), unit test, và gọi agent `code-reviewer` rà soát 5 chiều.
  5. Xuất **`IO-XXXX-handoff.md`** theo `.agents/artifacts/io-handoff-template.md` (đủ 5 mục: What, Why, Contract, Evidence, Open Risks) để chuyển sang QC.
- **Prompt mẫu chuẩn SDD**:
  > *"Đọc `IO-XXXX-plan.md`. Dùng skill `execute-plan` và agent `backend-microservice-engineer` triển khai lần lượt Task 1 và Task 2 trong worktree hiện tại, viết unit test cho happy/unhappy path, chạy build + test xác thực, sau đó gọi `code-reviewer` rà soát diff."*
- **Gate 4**: Build & Test 100% PASS, 0 lỗi ESLint/TypeScript `any`, 0 vi phạm Anti-pattern, có `IO-XXXX-handoff.md` đầy đủ bằng chứng.

---

### Vị trí 5: QC / QA Engineer — Kiểm chứng Theo Ma trận Rủi ro & Hợp đồng
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role qc --clients claude,vscode` (hoặc `antigravity`).
- **Agent phụ trách**: `qc-quality-engineer` & `qa-verification-debugger`.
- **Skills chính**: `qc-test-plan-matrix`, `qc-regression-checklist`, `qc-api-contract-audit`, `systematic-debugging`, 4 `storefront-*` audit skills.
- **Quy trình SDD**:
  1. Đọc `IO-XXXX-prd.md` (để ánh xạ 1-1 mọi `AC-xx`) + `IO-XXXX-handoff.md` (để biết đúng vùng rủi ro Dev vừa sửa).
  2. Sinh Ma trận Test Case (P0/P1/P2) bao gồm bắt buộc **Unhappy Path** (double-submit concurrency, RBAC 403, dữ liệu biên, đa thương hiệu Pico & Nguyễn Kim).
  3. Chạy kiểm toán API (`qc-api-contract-audit`) và kiểm thử giao diện/CWV/a11y qua Chrome DevTools MCP (`storefront-*`).
  4. Nếu có bug → xuất Bug Report có bước tái hiện tối giản + Payload/Console trả về Dev. Khi đạt → xuất **`IO-XXXX-qa-report.md`** sign-off.
- **Prompt mẫu chuẩn SDD**:
  > *"Đọc `IO-XXXX-prd.md` và `IO-XXXX-handoff.md`. Dùng agent `qc-quality-engineer` và skill `qc-test-plan-matrix` lập ma trận test case ánh xạ 1-1 từng AC-xx kèm kịch bản Unhappy Path cho cả Pico và Nguyễn Kim."*
- **Gate 5**: 100% P0/P1 PASS, không còn Critical/Blocker bug, đã kiểm tra đa thương hiệu & RBAC 403.

---

### Vị trí 6: DevOps / SRE — Triển khai An toàn & Vận hành Chủ động
- **Cài đặt profile**: `npx github:tungphamit/cnow-ai-kit init --role devops --clients all`.
- **Agent phụ trách**: `devops-sre-engineer`.
- **Skills chính**: `devops-release-readiness`, `devops-ci-cd-gitlab`, `devops-incident-runbook`, `cnow-workspace-doctor`.
- **Quy trình SDD**:
  1. Đọc `IO-XXXX-handoff.md` + `IO-XXXX-qa-report.md` để lập **`IO-XXXX-release-runbook.md`** (thứ tự deploy `core` → DB Index background → `ecom-*` → Frontend, danh sách env key mới, kế hoạch rollback < 10 phút).
  2. Khi có sự cố production: áp dụng **Gated Autonomy** — dùng Agent gom nhanh ngữ cảnh 4 điểm nóng (`errorLog`, RabbitMQ DLQ, Redis lock, MongoDB slow query) thành **Incident Brief** trong 30 giây, kỹ sư duyệt rồi mới thực thi xử lý/rollback.
  3. Sau sự cố hoặc release lớn: tổng kết bài học thực chiến vào `.agents/library/` và chạy `cnow-ai-kit contribute` để cả team cùng nâng cấp.
- **Prompt mẫu chuẩn SDD**:
  > *"Đọc `IO-XXXX-handoff.md` và `IO-XXXX-qa-report.md`. Dùng agent `devops-sre-engineer` và skill `devops-release-readiness` tạo `IO-XXXX-release-runbook.md` ghi rõ thứ tự deploy đa repo (pico/nk/main), checklist giám sát 30 phút sau go-live và kế hoạch rollback."*
- **Gate 6**: Đủ thứ tự deploy, đã kiểm tra env vars, có rollback plan, giám sát ổn định sau release.

---

## 4. Ngoại lệ Đường Tắt: Small Fix Fast-Path (Tránh Quan Liêu)

SDD **không có nghĩa là sửa 1 dòng cũng phải viết 6 file tài liệu**. Theo chuẩn `obra/superpowers v7.1.0` đã tích hợp:
- **Áp dụng cho**: Sửa lỗi chính tả, đổi style UI nhỏ, fix bug logic cục bộ gọn trong 1–2 file không đổi hợp đồng DTO/DB/RBAC.
- **Quy trình rút gọn**:
  1. AI đọc code, trình bày thẳng đoạn diff dự kiến + lý do trong **1 tin nhắn**.
  2. Người dùng duyệt → AI sửa + chạy build/test xác thực → bàn giao.
  3. Không cần lập `IO-XXXX-prd.md` hay `IO-XXXX-plan.md`.

---

## 5. Vòng Lặp Nâng Cấp Chuẩn Chung Sau Mỗi Sprint

Mỗi cuối tuần / cuối sprint, bất kỳ vị trí nào phát hiện điểm AI làm chưa tốt hoặc kinh nghiệm nghiệp vụ mới đều đóng góp ngược lại kho chung:
1. Mở `npx github:tungphamit/cnow-ai-kit ui` (tab **4. Đóng góp Bài học**) hoặc ghi vào `.agents/library/<domain>/`.
2. Chạy `npx github:tungphamit/cnow-ai-kit contribute --push --title "docs(library): <mô tả ngắn>"`.
3. GitHub Actions CI tự động kiểm toán → TechLead review & tag version mới → cả công ty chạy `npx github:tungphamit/cnow-ai-kit upgrade` là nhận ngay tri thức mới.
