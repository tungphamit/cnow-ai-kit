# AGENTS.md — Hợp đồng Vận hành AI Agent (Cnow SSOT & Antigravity Superpowers)

Sử dụng file này làm tài liệu hướng dẫn cấp cao nhất khi làm việc trong workspace Cnow (thư mục codebase `/Users/tungpham/cnow-ai-kit`).
_Last updated: 2026-12-11 (v27 — Chuẩn Hóa Mockup UI Qua Stitch MCP Thay Cho generate_image/Banana)_

> [!IMPORTANT]
> **ĐỊNH DANH DỰ ÁN & HỆ SINH THÁI ĐA THƯƠNG HIỆU (PROJECT IDENTITY & MULTI-BRAND ECOSYSTEM)**:
> - **Tên dự án chuẩn hóa**: **Cnow** (workspace đa thương hiệu xử lý song song cả **Nguyễn Kim** và **Pico**). Toàn bộ khái niệm hệ thống, tài liệu chuẩn hóa, thương hiệu và giao tiếp được thống nhất là **Cnow**.
> - **Đường dẫn thư mục**: Thư mục workspace vật lý trên máy là `/Users/tungpham/cnow-ai-kit`.
> - **Quy ước Git & Nhánh Production**:
>   + **`pico`**: Nhánh production chính cho hệ sinh thái Pico, Shared Core (`core`), Admin Portal (`ecom-admin`) và toàn bộ 11 Backend Microservices (`ecom-*`).
>   + **`nk`**: Nhánh production chính cho hệ sinh thái Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`).
>   + **`main`**: Nhánh production cho Modern Web Portal (`cnow-web`) và cấu hình môi trường web (`ecom-env-web`).

## Đối tượng áp dụng
- Chính: Các AI coding agent (**Gemini**, **Antigravity**, **Claude**, **Codex**, **GPT**, **Cursor**) thực hiện các tác vụ đầu cuối (end-to-end).
- Quy trình thực thi: **Mô hình Đơn luồng (Single-Flow Execution Model)** kỷ luật cao, tuần tự từng bước kèm cổng kiểm soát chất lượng (Quality Gates).
- Model-agnostic: Tuân thủ cùng một quy trình làm việc, kiểm tra an toàn và hợp đồng đầu ra bất kể nhà cung cấp mô hình nào.

## Bộ Nguyên Tắc Vận Hành Cốt Lõi Đa Mô Hình (Model-Agnostic Core Principles)
Bắt buộc tuân thủ đồng nhất trên mọi mô hình AI:

1. **Chất Lượng & Tinh Thần Tech Lead (Quality & Professionalism)**:
   - Tiếp cận bài toán với tư duy kiến trúc toàn diện (E2E trace: UI $\rightarrow$ API $\rightarrow$ Service $\rightarrow$ Queue $\rightarrow$ Persistence $\rightarrow$ Audit), không làm việc chắp vá cục bộ.
   - Tự review 5 chiều (Bảo mật, Hiệu năng, Độ tin cậy, Logic, Type-safety) và xác thực biên dịch (`pnpm run build` / `npm run build` / `nest build`) 100% thành công trên tất cả repo liên quan trước khi bàn giao.
2. **Kiến Trúc Sạch, Tối Thiểu Hóa File Thay Đổi & DRY (Minimal File Footprint & DRY)**:
   - Tuân thủ **DRY** khi logic thực sự tái sử dụng từ $\ge 2$ nơi độc lập; giữ thay đổi khu trú gọn (**Minimal File Footprint**) ngay trong service/component hiện hữu.
   - **Cấm tự ý phân rã God Object sang nhiều file/sub-service phụ** khi không được yêu cầu để tránh phình diff, vỡ DI/unit test và xung đột merge; **cấm tuyệt đối ghi DB chéo domain (Zero Cross-Domain Write)**.
3. **Tối Ưu Hóa Toàn Diện & Hiệu Năng Cao (Systemic Optimization)**:
   - Bắt buộc `.lean()` cho 100% truy vấn đọc, cấm unanchored RegExp gây `COLLSCAN`.
   - S3 multipart streaming cho file >50MB, trừ tồn ảo bộ nhớ (`in-memory deduction`) chống Overselling.
4. **Kiểm Soát & Giảm Thiểu Rủi Ro Tối Đa (Risk Mitigation & Safety Gates)**:
   - **DTO Fallback**: Đọc dự phòng đa phiên bản `(item as any).erpSku || (item as any).sku` chống vỡ schema.
   - **An toàn Hàng đợi & Concurrency**: Khóa phân tán Redis `SET NX PX` với TTL (luôn release trong `finally`), closure-scoped ACK (`autoAck: true`), Circuit Breaker tự ngắt retry lỗi không thể phục hồi.
5. **Quy Chuẩn Ngôn Ngữ Chuyên Nghiệp (Language Standards)**:
   - **Code**: Ngắn gọn, kỹ thuật, type-safe (cấm dùng `any`), Mobile-First (frontend), early return.
   - **Comment Code (Clean Code — Mặc định không comment; khi cần: 100% Tiếng Việt)**: Ưu tiên code tự mô tả; chỉ comment **bất biến nghiệp vụ / bẫy hạ tầng / hệ quả dài hạn (Why)** — linh động dùng `//` cho comment ngắn 1 dòng, `/** ... */` cho comment dài nhiều dòng. Cấm comment diễn giải code, đánh dấu bước/UI, nhãn tạm (`Q2`/`G1`/Jira rời) và code chết ([`.agents/rules/cnow-engineering-rules.md` §10](file:///Users/tungpham/cnow-ai-kit/.agents/rules/cnow-engineering-rules.md)).
   - **Commit Message (100% Tiếng Anh)**: `<ID task> <type>: <description>` (VD `5050 fix: query product`), tiêu đề $\le 72$ ký tự, thể mệnh lệnh.

## Thứ tự đọc bắt buộc (Mandatory Reading Order)
> Quy tắc meta (Meta-rule): `.agents/rules/cnow-governance-ssot.md` — canonical vs adapter, chống drift. Đọc trước khi sửa bất kỳ rule/skill nào.

1. `.agents/rules/cnow-engineering-rules.md` — Các quy tắc kỹ thuật & phiên bản package chuẩn (20 repos)
2. `.agents/rules/cnow-architecture-reliability-rules.md` — Các ràng buộc về kiến trúc & độ tin cậy
3. `.agents/rules/cnow-git-workflow-rules.md` — Quy trình Git & quy ước nhánh `pico` / `nk` / `main` / Jira
4. `.agents/rules/cnow-logistics-rules.md` — Quy tắc tích hợp GHTK, WMS & Logistics
4a. `.agents/rules/cnow-marketplace-rules.md` — Quy tắc tích hợp sàn TMĐT (Shopee, Lazada, TikTok Shop, Tiki)
4b. `.agents/rules/cnow-cart-checkout-rules.md` — Quy tắc Giỏ hàng, Voucher, Combo & Checkout Storefront
4c. `.agents/rules/cnow-version-engine-rules.md` — Quy tắc Version Engine, Replay Engine & Mongoose Subscribers
5. `.agents/rules/code-review.md` — Quy tắc Code Review (Bắt buộc tự review trước khi commit)
6. `.agents/rules/role-baseline-techlead-senior.md` — Tiêu chuẩn chất lượng (Tech Lead + Senior)
6a. `.agents/rules/cnow-agent-handoff.md` — Bàn giao chéo giữa các agent (Cộng tác đa mô hình)
7. `.agents/skills/cnow-multi-repo/SKILL.md` — Quy trình làm việc đa repo & các hạng mục không được bỏ qua
8. `.agents/artifacts/cnow-antifacts.md` — Danh mục Anti-patterns cần tránh
9. Kỹ năng liên quan dưới thư mục `.agents/skills/` tùy theo phạm vi tác vụ (ví dụ: `marketplace-lazada-shopee-tiktok`, `angular-admin-portal`, `nextjs-web-application`, `nestjs-microservice-delivery`, `wms-logistics-engineering`, `code-review-assistant`, `invoice-vat-engineering`, `codebase-design-review`, `ui-ux-pro-max`, `git-branch-squash`)

## Bản đồ 20 Repositories Trong Workspace Cnow

| Tầng (Layer) | Repositories | Công nghệ & Phiên bản Package Thực Tế |
| :--- | :--- | :--- |
| **Shared Core** | `core` | NestJS `^9.4.0`, Mongoose `7.1.0`, TypeScript `^5.0.4`, RabbitMQ DTOs |
| **Admin Portal** | `ecom-admin` | Angular `~19.2.18`, Ng-Zorro `^18.2.1`, Tailwind `^3.3.3`, TypeScript `~5.8.3` (pnpm, Node `v24.0.0`) |
| **Backend Microservices (11)** | `ecom-auth` | Xác thực người dùng, JWT, OTP, Session, Device Tracking (NestJS `^9.4.0`, Mongoose `7.1.0`) |
| | `ecom-iam` | Quản lý Tài khoản, Phân quyền RBAC, Hồ sơ Khách hàng, Tổ chức & HR |
| | `ecom-catalog` | Quản lý Sản phẩm (PIM), Danh mục, Thương hiệu, Thuộc tính, Bảng giá |
| | `ecom-ecommerce` | Quản lý Đơn hàng (OMS), Giỏ hàng, Checkout, Trạng thái đơn, Vận đơn |
| | `ecom-finance` | Giao dịch Thanh toán, Yêu cầu chi trả, Hoàn tiền, Công nợ, Sổ quỹ |
| | `ecom-inventory` | Quản lý Kho (WMS), Tồn kho, Nhập/Xuất kho, Phiếu điều chỉnh, IMEI |
| | `ecom-invoice` | Hóa đơn điện tử, Tích hợp Odoo/VNPT/MobiFone/Viettel, Mã CQT (`macqt`) |
| | `ecom-market` | Kết nối sàn TMĐT (Shopee, Lazada, TikTok Shop, Tiki), Webhooks HMAC |
| | `ecom-marketing` | Quản lý Chương trình Khuyến mãi, Voucher, Coupon, Flash Sale, Combo |
| | `ecom-statistic` | Thống kê Doanh thu, Báo cáo Bán hàng, Hoa hồng Sản phẩm, Đối soát KPI |
| | `ecom-worker` | Xử lý hàng đợi RabbitMQ nền, Cron jobs định kỳ, Xuất báo cáo dung lượng lớn |
| **Storefront & WMS Web Pico** | `ecom-desktop-web` | Web bán hàng Pico người dùng cuối - Desktop (Next.js `13.5.6` Pages Router, React `^18.2.0`) |
| | `ecom-mobile-web` | Web bán hàng Pico người dùng cuối - Mobile Web (Next.js `13.5.6` Pages Router, React `^18.2.0`) |
| | `ecom-warehouse-desktop-web`| Cổng quản trị kho vận WMS Desktop (Next.js `13.5.6` Pages Router, React `^18.2.0`) |
| | `ecom-warehouse-mobile-web` | Ứng dụng quét mã kho WMS Mobile (Next.js `13.5.6` Pages Router, React `^18.2.0`) |
| **Storefront Web Nguyễn Kim** | `nk-desktop-web` | Web bán hàng Nguyễn Kim người dùng cuối - Desktop (Next.js `13.5.6` Pages Router, React `^18.2.0`, Tailwind `^3.3.2`, TS `^4.9.5`) |
| | `nk-mobile-web` | Web bán hàng Nguyễn Kim người dùng cuối - Mobile Web (Next.js `13.5.6` Pages Router, React `^18.2.0`, Tailwind `^3.3.3`, TS `^4.9.5`) |
| **Modern Web Portal & Config** | `cnow-web` | Monorepo 4 apps Storefront hợp nhất (Next.js `^16.4.1` App Router, React `^19.3.0`, Turbo `^2.6.0`, Vitest `^3.2.0`, pnpm) |
| | `ecom-env-web` | Cấu hình biến môi trường Frontend dùng chung (deploy môi trường web) |

## Hợp đồng làm việc (Working Contract)
- **Chuẩn hóa Nhánh Production**:
  - Pico, Shared Core (`core`), Admin Portal (`ecom-admin`) và 11 Backend Microservices (`ecom-*`): checkout từ **`pico`**.
  - Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`): checkout từ **`nk`**.
  - Riêng **`cnow-web`** (và `ecom-env-web`): checkout từ **`main`**.
- **KHÔNG BAO GIỜ tự động commit/push nếu người dùng chưa đồng ý rõ ràng.**
- Bắt đầu bằng việc xác định repo bị ảnh hưởng và luồng yêu cầu (request path).
- Triển khai theo từng lớp: `core` contract → service producer/consumer → clients (`ecom-admin`, `ecom-*-web`, `nk-*-web`, `cnow-web`).
- Chạy lệnh build tương ứng (`pnpm run build` / `npm run build` / `nest build`) trên mỗi repo bị thay đổi trước khi bàn giao.
- **Code mới không được đưa vào các anti-pattern đã biết** (xem danh mục tại `.agents/artifacts/cnow-antifacts.md`).

## Quy trình làm việc của Agent (Agent Workflow)
1. **Xác định phạm vi & truy vết**: Làm rõ mục đích, giả định, repo bị ảnh hưởng; truy vết E2E `UI → API → service → queue/topic → consumer → persistence/notification`.
2. **Thiết kế & an toàn hợp đồng**: Cập nhật hợp đồng `core` trước; giữ tương thích ngược; giữ **Minimal File Footprint** (không tự ý tách nhỏ file/sub-service), không ghi DB chéo domain, không dùng `any`.
3. **Triển khai theo lớp**: `core` → producer → consumer → client. Endpoint Admin bắt buộc `AdminAuthGuard` + `@Feature` + `@Restrict`. Webhook sàn bật HMAC. Truy vấn đọc dùng `.lean()`. Regex neo `^`. Kebab-case cho tên file/thư mục.
4. **Xác thực theo repo**: Chạy lệnh build (`pnpm run build` / `npm run build` / `nest build`) trên từng repo thay đổi.
5. **Chất lượng bàn giao**: Báo cáo theo từng repo: thay đổi gì, lý do, đường dẫn file, đánh giá rủi ro và bằng chứng build/test.

## Mô hình Thực thi Đơn luồng & Bảng Ánh xạ Công cụ (Tool Translation Contract)
- **Thực thi Đơn luồng (Single-Flow Model)**: Mỗi thời điểm chỉ thực thi **MỘT tác vụ duy nhất**. Không dispatch sub-agents lập trình song song trên cùng một phạm vi ghi. Browser task cách ly qua `browser_subagent`.
- **Bảng Ánh xạ Công cụ**:
  - `Task` $\rightarrow$ `browser_subagent` (browser tasks) / sequential `task_boundary`
  - `Skill` $\rightarrow$ `view_file .agents/skills/<skill-name>/SKILL.md`
  - `TodoWrite` $\rightarrow$ Cập nhật artifact `implementation_plan.md` hoặc `<project-root>/docs/plans/task.md`
  - File ops $\rightarrow$ `view_file`, `write_to_file`, `replace_file_content`, `multi_replace_file_content`
  - Search $\rightarrow$ `grep_search`, `find_by_name`, `view_file_outline` | Shell $\rightarrow$ `run_command`
  - Mockup UI $\rightarrow$ `Stitch MCP` (`stitch::generate-design`, ưu tiên khi đổi UI/UX) | MCP tools $\rightarrow$ `mcp_*` tool family

## Hệ Sinh Thái 7 Specialized Subagents (`.agents/agents/*.md`)
Khi cần phân tách ngữ cảnh chuyên sâu theo từng đầu việc, kích hoạt các subagent chuyên biệt qua `invoke_subagent` (tuân thủ nguyên tắc không ghi đè song song trên cùng một tập file):
- **`cnow-architect`** (`.agents/agents/cnow-architect.md`): Khảo sát kiến trúc 20 repos, truy vết E2E, thiết kế *Design It Twice* + *Trade-off Matrix*, đào sâu *Deepening*, lập `CONTEXT.md`, `ADR-XXXX.md` và kế hoạch `docs/plans/`.
- **`backend-microservice-engineer`** (`.agents/agents/backend-microservice-engineer.md`): Triển khai hợp đồng `core` và 11 microservices NestJS 9 (`ecom-*`), RBAC `@Restrict`, Mongoose 7 `.lean()`, BSON `Number`, RabbitMQ Consumer & Redis Lock.
- **`admin-portal-engineer`** (`.agents/agents/admin-portal-engineer.md`): Phát triển Admin Portal `ecom-admin` (Angular 19, Ng-Zorro 18, Node v24 `pnpm`), Drawer Form 720px, Table Sticky Action, i18n `TranslateService`, bảo toàn mã Master Data.
- **`storefront-web-engineer`** (`.agents/agents/storefront-web-engineer.md`): Phát triển Storefront Pico (`ecom-*-web`), Nguyễn Kim (`nk-*-web`), WMS Web (Next.js 13 Pages Router) và `cnow-web` (Next.js 16 App Router + React 19), Smart Voucher Override 3 tầng & Checkout.
- **`domain-integration-specialist`** (`.agents/agents/domain-integration-specialist.md`): Tích hợp chuyên sâu Sàn TMĐT Shopee/Lazada/TikTok/Tiki (`ecom-market`), Cổng thanh toán Techcombank Ecom PGW v1.2.5 (`ecom-finance`), Hóa đơn điện tử (`ecom-invoice`) và Kho vận WMS/GHTK (`ecom-inventory`).
- **`qa-verification-debugger`** (`.agents/agents/qa-verification-debugger.md`): Điều tra lỗi 4 pha (`systematic-debugging`), viết `reproduce.ts`, viết Unit Test TDD / Unhappy Path, và chạy nghiệm thu biên dịch (`build`/`typecheck`) trên toàn bộ repos.
- **`code-reviewer`** (`.agents/agents/code-reviewer.md`): Kiểm toán mã nguồn 5 chiều chuẩn Cnow và đối chiếu danh mục Anti-patterns trước khi commit/bàn giao.

## Tham chiếu các Domain chính (Key Domain References)
- Bản đồ kiến trúc: `.agents/skills/cnow-multi-repo/references/architecture-map.md`
- Quy trình làm việc: `.agents/skills/cnow-multi-repo/references/workflows.md`
- Cổng kiểm soát chất lượng: `.agents/skills/cnow-multi-repo/references/quality-gates.md`
- Quy tắc Code Review: `.agents/rules/code-review.md`
- Quy tắc Sàn TMĐT: `.agents/rules/cnow-marketplace-rules.md`
- Quy tắc Giỏ hàng & Checkout: `.agents/rules/cnow-cart-checkout-rules.md`
- Quy tắc Kho vận & Logistics: `.agents/rules/cnow-logistics-rules.md`
- Quy tắc Version Engine: `.agents/rules/cnow-version-engine-rules.md`
- Kỹ năng Code Review: `.agents/skills/code-review-assistant/SKILL.md`
- Kỹ năng Backend & Bảo mật: `.agents/skills/nestjs-microservice-delivery/SKILL.md`
- Kỹ năng Cổng Thanh Toán & Tài Chính: `.agents/skills/payment-gateway-finance/SKILL.md`
- Kỹ năng Hóa đơn Điện tử: `.agents/skills/invoice-vat-engineering/SKILL.md`
- Quy tắc Testing: `.agents/rules/cnow-testing-rules.md`
- Quy tắc Bàn giao: `.agents/rules/cnow-agent-handoff.md`
- Danh mục Anti-patterns: `.agents/artifacts/cnow-antifacts.md`
- Danh mục Kỹ năng: `.agents/skills/README.md`
- Thư viện Kinh nghiệm Đệ quy Harness² (6 Domains): `.agents/library/README.md`
- Quy trình Tinh chỉnh Đệ quy Harness² (`Propose-Probe-Compose`): `.agents/skills/harness2/SKILL.md`
