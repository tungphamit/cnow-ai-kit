# Danh mục Kỹ năng Toàn diện Cnow (Cnow Comprehensive Skill Catalog)

_Last updated: 2026-12-23 (v11 — Nâng Cấp `obra/superpowers@v7.1.0`, Tích Hợp `mattpocock/skills@v1.3.2` (`grill-me`, `grilling`, `retro`) & 10 Benchmark Tasks Harness²)_

Tất cả các kỹ năng đều được kỳ vọng thực thi ở mức chất lượng **Tech Lead + Senior Full Stack**.
Tài liệu tham khảo năng lực: [role-baseline-techlead-senior.md](file://{{WORKSPACE_ROOT}}/.agents/rules/role-baseline-techlead-senior.md).

---

## 1. Bản Đồ 22 Master Skills Tự Chứa Theo 7 Nhóm Trọng Tâm

Nhằm loại bỏ triệt để sự phân tán và trùng lặp mã nguồn giữa các kỹ năng nhỏ lẻ (micro-stubs), toàn bộ hệ sinh thái kỹ năng của Cnow đã được **hợp nhất thành 22 Master Skills toàn diện**, mỗi kỹ năng là một khối tri thức trọn vẹn, tự chứa (self-contained):

```mermaid
flowchart TD
    subgraph Execution["1. Điều Phối, Kiến Trúc & Vận Hành (3)"]
        E1["⭐ single-flow-task-execution (Master)"]
        E2["⭐ codebase-design-review (Master)"]
        E3["brainstorming"]
    end

    subgraph CoreDev["2. Phát Triển Ứng Dụng Đa Nền Tảng (3)"]
        C1["⭐ nestjs-microservice-delivery (Master Backend)"]
        C2["⭐ angular-admin-portal (Master Admin)"]
        C3["⭐ nextjs-web-application (Master Storefront)"]
    end

    subgraph UIUX["3. Trải Nghiệm Giao Diện Người Dùng (1)"]
        U1["⭐ ui-ux-pro-max (Master UI/UX & Tailwind)"]
    end

    subgraph Quality["4. Kiểm Thử & Đảm Bảo Chất Lượng (3)"]
        Q1["⭐ test-driven-development (Master Testing)"]
        Q2["⭐ code-review-assistant (Master Code Review)"]
        Q3["systematic-debugging"]
    end

    subgraph GitEnv["5. Quản Trị Git & Nhánh (1)"]
        G1["⭐ git-branch-squash (Master Git Workflow)"]
    end

    subgraph Domains["6. Nghiệp Vụ Chuyên Ngành Cnow (7)"]
        D1["marketplace-lazada-shopee-tiktok"]
        D2["wms-logistics-engineering"]
        D3["invoice-vat-engineering"]
        D4["payment-gateway-finance"]
        D5["crm-domain-implementation"]
        D6["dashboard-analytics-delivery"]
        D7["cnow-multi-repo"]
    end

    subgraph StorageMeta["7. Hạ Tầng & Siêu Kỹ Năng (4)"]
        S1["mongodb-indexing-optimization"]
        S2["aws-s3-secure-storage"]
        S3["using-superpowers"]
        S4["writing-skills"]
    end
```

---

## 2. Chi Tiết Các Cụm Kỹ Năng & Hợp Nhất (22 Master Skills)

### Cụm 1: Điều Phối Tác Vụ, Kiến Trúc & Vận Hành
| Kỹ năng (Master Skill) | Vai trò & Nội dung hợp nhất cốt lõi |
|---|---|
| ⭐ **`single-flow-task-execution`** | **Master Vòng Đời Tác Vụ**: Hợp nhất toàn bộ chu trình 3 pha: (1) Lập kế hoạch phân rã bite-sized tasks $\rightarrow$ (2) Thực thi đơn luồng Antigravity kèm 2 cổng kiểm duyệt (Spec Compliance $\rightarrow$ Code Quality) $\rightarrow$ (3) Cổng xác thực bằng chứng thực tế (*Iron Law of Verification*) trước khi tuyên bố hoàn thành *(đã tích hợp `writing-plans`, `verification-before-completion`, `executing-plans`, `karpathy-guidelines`)*. |
| ⭐ **`codebase-design-review`** | **Master Đánh Giá & Quản Trị Kiến Trúc**: Hợp nhất phương pháp thiết kế 2 phương án độc lập (*Design It Twice* & Trade-off Matrix), đào sâu 4 kịch bản thất bại rủi ro biên (*Deepening Failure Modes*), xây dựng Ngôn ngữ chung (*Ubiquitous Language `CONTEXT.md`*), lập hồ sơ quyết định kỹ thuật (*ADR* 5 phần), và kiểm soát ranh giới tĩnh qua Dependency Cruiser chống circular dependency & cross-domain DB writes *(đã tích hợp `domain-modeling-adr`, `ts-module-boundary-guard`)*. |
| `brainstorming` | Khám phá yêu cầu, phỏng vấn ngược và định hình phương án ban đầu cho các tính năng mới. |

### Cụm 2: Phát Triển Ứng Dụng Đa Nền Tảng (Backend, Admin, Storefront)
| Kỹ năng (Master Skill) | Vai trò & Nội dung hợp nhất cốt lõi |
|---|---|
| ⭐ **`nestjs-microservice-delivery`** | **Master Backend Microservices**: Hợp nhất toàn diện kiến trúc NestJS 9, Mongoose 7 Repository (.lean(), anchored regex), Zero Cross-Domain Write, Queue Consumer Reliability (Closure-scoped ACK `autoAck: true`, Circuit Breaker), Redis distributed locks, và Security Hardening *(đã tích hợp `nodejs-backend-foundations`, `cross-service-decoupling`, `security-hardening`)*. |
| ⭐ **`angular-admin-portal`** | **Master Admin Portal**: Hợp nhất toàn diện phát triển `ecom-admin` (Angular 19, Ng-Zorro 18, pnpm trên Node v24), Drawer Form 720px, Table Sticky Action, i18n TranslateService, Fallback Master Data (Anti-pattern #35) cùng quy trình thao tác an toàn (Bulk Actions, Confirmation Dialogs, Reactive RBAC, Audit Trail) *(đã tích hợp `admin-portal-workflow`)*. |
| ⭐ **`nextjs-web-application`** | **Master Storefront & WMS Web**: Phát triển Storefront & WMS Web (`ecom-*-web`, `nk-*-web` Next.js 13 Pages Router) và Modern Portal (`cnow-web` Next.js 16 App Router + React 19). |

### Cụm 3: Trải Nghiệm Giao Diện Người Dùng (UI/UX)
| Kỹ năng (Master Skill) | Vai trò & Nội dung hợp nhất cốt lõi |
|---|---|
| ⭐ **`ui-ux-pro-max`** | **Master UI/UX & Frontend Styling**: Hợp nhất kho trí tuệ thiết kế đồ sộ (119 UX guidelines, 79 styles, 192 palettes) cùng toàn bộ chuẩn mực kỹ thuật frontend của Cnow: 4 trụ cột trải nghiệm xuất sắc, Tailwind CSS v3 Mobile-First, Web Vitals (LCP < 2.5s, CLS < 0.1), Design Tokens HSL, chuẩn SEO & WCAG AA, và quy chuẩn bắt buộc tạo Mockup bằng `generate_image` *(đã tích hợp `frontend-design`, `ui-styling`, `design-system`, `web-design-guidelines`)*. |

### Cụm 4: Kiểm Thử & Đảm Bảo Chất Lượng
| Kỹ năng (Master Skill) | Vai trò & Nội dung hợp nhất cốt lõi |
|---|---|
| ⭐ **`test-driven-development`** | **Master Testing**: Hợp nhất chu trình TDD cốt lõi (The Iron Law, Red-Green-Refactor) với Ma trận Giả định Lỗi Biên & Tranh Chấp theo Domain Cnow (Webhook HMAC giả mạo, địa chỉ ẩn `***`, Stockout race condition, Worker OOM poison pill, Version subscriber collapse, Regex injection) và quy trình chạy simulation script (`scratch/test-simulations/`) *(đã tích hợp `unhappy-path-test-simulation`)*. |
| ⭐ **`code-review-assistant`** | **Master Code Review 360°**: Hợp nhất tự rà soát diff theo 5 chiều kỹ thuật bắt buộc của Cnow (Bảo mật, Hiệu năng, Độ tin cậy, TypeScript, Quy chuẩn code), lập báo cáo `walkthrough.md`, quy trình yêu cầu review (Requesting) và quy tắc tiếp nhận phản biện kỹ thuật (Receiving) *(đã tích hợp `requesting-code-review`, `receiving-code-review`)*. |
| `systematic-debugging` | Điều tra nguyên nhân gốc rễ (Root Cause) theo 4 pha nghiêm ngặt trước khi đề xuất bất kỳ bản sửa lỗi nào. |

### Cụm 5: Quản Trị Git & Nhánh
| Kỹ năng (Master Skill) | Vai trò & Nội dung hợp nhất cốt lõi |
|---|---|
| ⭐ **`git-branch-squash`** | **Master Git Workflow Cnow**: Hợp nhất toàn bộ quy trình Git: Thiết lập workspace cô lập bằng Git Worktree, chuẩn hóa tên nhánh theo Jira, bảo vệ các nhánh production (`pico` / `nk` / `main`), quy chuẩn ngôn ngữ (Commit Tiếng Anh 100%, Comment Tiếng Việt 100%), và quy trình gộp commit đơn nhất (Single-Commit Feature Delivery Pattern) kèm cổng phê duyệt an toàn *(đã tích hợp `using-git-worktrees`, `finishing-a-development-branch`)*. |

### Cụm 6: Nghiệp Vụ Chuyên Ngành Cnow
| Kỹ năng (Master Skill) | Vai trò & Khi nào cần sử dụng |
|---|---|
| `cnow-multi-repo` | Điều phối hợp đồng chéo 20 repos (`core` $\rightarrow$ service $\rightarrow$ client), queue DTOs, permission metadata. |
| `marketplace-lazada-shopee-tiktok` | Tích hợp sàn Shopee/Lazada/TikTok/Tiki trong `ecom-market`, webhook HMAC, gán kho, ánh xạ SKU strictly erpSku, to-shipper 2 pha. |
| `wms-logistics-engineering` | Quản lý kho WMS (`ecom-inventory`), quét Barcode/IMEI, luồng STO điều chuyển, tích hợp GHTK, trừ tồn RAM chống Overselling. |
| `invoice-vat-engineering` | Hóa đơn điện tử `ecom-invoice`, tích hợp Odoo/VNPT/MobiFone/Viettel, mã CQT `macqt`, hóa đơn điều chỉnh. |
| `payment-gateway-finance` | Cổng thanh toán ngân hàng (Techcombank Ecom PGW v1.2.5, VA, SFTP), mã hóa lai `RSA_AES256`, chữ ký `SHA256withRSA`, `TcbEcomSettlementService`, `PaymentGatewayLog` trong `core`, `ecom-finance`, `ecom-worker`. |
| `crm-domain-implementation` | Quản lý khách hàng, phân khúc, tài chính và công nợ trong `ecom-iam`, `ecom-finance`. |
| `dashboard-analytics-delivery` | Tách biệt Global Statistic và API phân trang, BSON Number timestamp, KPI metrics. |

### Cụm 7: Hạ Tầng Dữ Liệu & Siêu Kỹ Năng
| Kỹ năng (Master Skill) | Vai trò & Khi nào cần sử dụng |
|---|---|
| `mongodb-indexing-optimization` | Tối ưu hóa chỉ mục MongoDB, loại bỏ unanchored RegExp (COLLSCAN), `.lean()`, BSON Number timestamp. |
| `aws-s3-secure-storage` | S3 multipart streaming upload cho file >50MB, quản trị vòng đời presigned URL ngắn hạn. |
| `using-superpowers` | Khởi động và thiết lập các kỹ năng cốt lõi cho agent. |
| `writing-skills` | Hướng dẫn tạo mới, chỉnh sửa và xác thực các kỹ năng AI Agent. |
| `graphify` | Truy vấn đồ thị tri thức codebase (`graphify-out/`) để khảo sát kiến trúc, quan hệ phụ thuộc và luồng module. |
| `planning-with-files` | Quản lý trạng thái kế hoạch bền vững trên đĩa (`task_plan.md`, `findings.md`, `progress.md`) cho các tác vụ dài hạn. |

---

## 3. Bảng Ánh Xạ Tác Vụ Dành Cho AI Agent (Agent Task Dispatch Matrix)

| Loại Tác Vụ | Master Skill Chính Cần Nạp | Kỹ Năng Bổ Trợ | Quy Trình Thực Thi Bắt Buộc |
| :--- | :--- | :--- | :--- |
| **Lập kế hoạch & Thực thi Tác vụ** | `single-flow-task-execution` | `codebase-design-review` | 1. Phân rã task bite-sized (2-5p)<br>2. Thực thi tuần tự (Single-Flow)<br>3. Review Spec rồi Review Quality<br>4. Xác thực bằng chứng thực tế |
| **Thiết kế Kiến trúc / Refactor Lớn** | `codebase-design-review` | `nestjs-microservice-delivery` | 1. So sánh 2 phương án (Design It Twice)<br>2. Đào sâu 4 kịch bản lỗi (Deepening)<br>3. Cập nhật ADR / CONTEXT.md<br>4. Quét Dependency Cruiser |
| **Phát triển / Sửa đổi API Backend** | `nestjs-microservice-delivery` | `cnow-multi-repo`, `test-driven-development` | 1. Cập nhật `core` contract DTO<br>2. Viết service/controller có `@Restrict`<br>3. `.lean()` + Regex neo `^`<br>4. Test TDD + Unhappy Path |
| **Phát triển Portal Admin Angular** | `angular-admin-portal` | `ui-ux-pro-max` | 1. Tạo UI Preview Mockup (`Stitch MCP`)<br>2. Drawer Form / Table Sticky Action<br>3. Fallback code khi lookup<br>4. `pnpm run build` + `npx eslint` |
| **Phát triển Storefront Web** | `nextjs-web-application` | `ui-ux-pro-max` | 1. Mobile-First Tailwind v3<br>2. Check Email & License Key<br>3. Smart Voucher Override<br>4. Test hydration |
| **Tích hợp Sàn TMĐT** | `marketplace-lazada-shopee-tiktok` | `nestjs-microservice-delivery`, `test-driven-development` | 1. Bật HMAC validation<br>2. Chặn đơn hủy đầu luồng<br>3. Ánh xạ strictly `erpSku`<br>4. To-Shipper 2 pha |
| **Kho Vận, WMS & Logistics** | `wms-logistics-engineering` | `nestjs-microservice-delivery`, `test-driven-development` | 1. Kho cách ly `isHold: true`<br>2. Trừ tồn RAM chống Overselling<br>3. Quét Barcode/IMEI debounce |
| **Cổng Thanh Toán & Tài Chính** | `payment-gateway-finance` | `nestjs-microservice-delivery`, `test-driven-development` | 1. Mã hóa lai `RSA_AES256` & `SHA256withRSA`<br>2. Cổng xác nhận nguyên tử & `LATE_SUCCESS`<br>3. Redact log nhạy cảm vào `PaymentGatewayLog` |
| **Hóa Đơn Điện Tử** | `invoice-vat-engineering` | `nestjs-microservice-delivery` | 1. Kiểm tra `is_success = 1` & `macqt`<br>2. Lưu vết `originInvoiceId`<br>3. Đối soát Odoo payload |
| **Điều Tra Lỗi Phức Tạp (Bug Fix)** | `systematic-debugging` | `test-driven-development` | 1. Tạo script tái hiện lỗi (Red)<br>2. Xác định Root Cause 4 pha<br>3. Sửa mã nguồn (Green)<br>4. Verify không tái phát |
| **Rà Soát Code Trước Commit** | `code-review-assistant` | `single-flow-task-execution` | 1. Lấy git diff<br>2. Rà soát 5 chiều kỹ thuật<br>3. Báo cáo trong `walkthrough.md`<br>4. Sửa hết lỗi trước khi commit |
| **Quản trị Nhánh, Worktree & Squash** | `git-branch-squash` | `single-flow-task-execution` | 1. Tạo worktree cách ly theo Jira<br>2. Reset soft về `origin/pico` (hoặc `nk`/`main`)<br>3. Tạo 1 commit English (#JIRA)<br>4. Hỏi duyệt trước khi push |

---

## 4. Liên Kết Bề Mặt Đệ Quy Harness² (`c1..c8`), 16 Slash-Command & Interview Skills & Thư Viện Kinh Nghiệm (`R`)

Theo kiến trúc **Harness² (`H = {c1..c8}`)** khai báo tại [.agents/harness.yaml](file://{{WORKSPACE_ROOT}}/.agents/harness.yaml), bộ Master Skills phối hợp trực tiếp với **16 Slash-Command & Interview Skills** (`brainstorm`, `grill-me`, `grilling`, `retro`, `code-review`, `debug`, `domain-model`, `execute-plan`, `finish-branch`, `harness2`, `learn`, `squash-branch`, `tdd`, `verify`, `worktree`, `write-plan`) — đồng bộ từ **`obra/superpowers@v7.1.0`** và **`mattpocock/skills@v1.3.2`** — cùng **`R (Persistent Experience Library)`** tại [.agents/library/README.md](file://{{WORKSPACE_ROOT}}/.agents/library/README.md):

| Miền Kinh Nghiệm Harness² (`R`) | Benchmark Task IDs (10) | Master Skills Liên Kết (`c6`) | Slash-Command Skills Tương Tác (`/<name>`) | Luật Bất Biến (`INV` — Level 1) | Kinh Nghiệm Tinh Chỉnh (`DOM` — Level 2) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`finance-payment`** | `tcb-reconcile-1`, `cross-entity-qr-va-1` | `payment-gateway-finance`, `nestjs-microservice-delivery` | `/brainstorm`, `/grill-me`, `/domain-model`, `/execute-plan`, `/harness2`, `/learn`, `/retro` | Cô lập pháp nhân `PICO`/`NK`, QR/VA 3 lớp, mã hóa lai `RSA_AES256`, lock Redis `transaction_id`, ephemeral broadcast queue | Bù lệch múi giờ UTC+7, dual-mode token, chốt chặn `VerifyVA`/`IPN` & audit log `/payment/link` (#54, #62, #65, #97) |
| **`marketplace`** | `market-order-sync-1` | `marketplace-lazada-shopee-tiktok`, `cnow-multi-repo` | `/debug`, `/tdd`, `/execute-plan`, `/harness2`, `/learn` | Xác thực chữ ký HMAC, ánh xạ strictly `erpSku`, chặn đơn hủy đầu luồng | Tách kiện Shopee 2 pha To-Shipper, định tuyến `$or` dual-province (#36, #37, #50) |
| **`inventory-wms`** | `wms-stock-deduct-1` | `wms-logistics-engineering`, `nestjs-microservice-delivery` | `/domain-model`, `/tdd`, `/execute-plan`, `/harness2`, `/learn` | Trừ tồn ảo RAM (`in-memory deduction`), kho cách ly `isHold: true`, bảo vệ gán kho thủ công | Lock `lock:inventory:create-gir:${order.code}`, trễ 3 phút chống cron đẻ lại phiếu hủy (#63) |
| **`cart-checkout`** | `voucher-guard-1`, `flash-sale-counter-1`, `nk-cdn-cache-guard-1` | `nextjs-web-application`, `ui-ux-pro-max` | `/brainstorm`, `/grill-me`, `/tdd`, `/execute-plan`, `/harness2`, `/learn` | Bóc tách combo, Null Guard `targetId`, Pipeline `$max: [0, ...]` Flash Sale, `middleware.ts` không `Set-Cookie` phá CDN | Phòng vệ 3 tầng `activeCoupons`, `committedManualVouchers`, chống CLS/LCP `ModalChooseLocation` (#49..#55, #98) |
| **`admin-portal`** | `master-data-fallback-1`, `lucky-wheel-guard-1` | `angular-admin-portal`, `dashboard-analytics-delivery` | `/write-plan`, `/execute-plan`, `/code-review`, `/harness2`, `/learn` | Guard `@Restrict([Perm.*])` + `@Feature`, 100% i18n `TranslateService`, Node `v24` (`pnpm`), `npx eslint` | Bảo toàn mã gốc `(name \| trans) \|\| code`, khóa vòng đời backfill/draw lock (#35, #59, #96) |
| **`git-governance`** | `safe-squash-precheck-1` | `git-branch-squash`, `single-flow-task-execution`, `code-review-assistant` | `/worktree`, `/code-review`, `/verify`, `/finish-branch`, `/squash-branch`, `/retro`, `/harness2`, `/learn` | Cấm tự ý `git commit`/`push`, bảo vệ nhánh `pico`/`nk`/`main`, safer worktree cleanup, `always_on <= 24,000 chars` | Atomic Multi-Commit, Contamination Audit & Safe Squash khi yêu cầu cho đội >20 devs (#66) |

## Storefront Audit & Multi-Role IT Skills (Bundled by cnow-ai-kit v2)
- `storefront-load-test`: Đo lường và kiểm thử khả năng chịu tải (RPS, p50/p95/p99) cho cnow-web storefront.
- `storefront-seo-audit`: Kiểm tra kỹ thuật SEO, meta tags, canonical, robots.txt, sitemap và JSON-LD cho cnow-web.
- `storefront-uiux-a11y`: Đánh giá responsive Desktop/Mobile, tap targets, WCAG 2.1 AA contrast và a11y cho cnow-web.
- `storefront-visual-cwv`: Phân tích Core Web Vitals (LCP, CLS, INP) và độ mượt cuộn trang 60fps cho cnow-web.
- `ba-prd-spec`: Phân tích yêu cầu, phản biện giả định và viết PRD chuẩn `IO-XXXX-prd.md`.
- `ba-acceptance-criteria`: Viết Acceptance Criteria chuẩn `Given-When-Then` kèm Edge Cases Cnow.
- `ba-cnow-domain-glossary`: Từ điển ngôn ngữ chung (Ubiquitous Language) cho 20 repos Cnow.
- `uiux-design-spec-handoff`: Chuẩn hóa Design Spec, Tokens, 5 trạng thái UI và WCAG 2.1 AA (`IO-XXXX-design-spec.md`).
- `qc-test-plan-matrix`: Lập Test Plan & Ma trận Happy/Unhappy Path theo rủi ro (`IO-XXXX-qa-report.md`).
- `qc-regression-checklist`: Checklist hồi quy đa thương hiệu Pico & Nguyễn Kim trước khi release.
- `qc-api-contract-audit`: Kiểm toán hợp đồng API, DTO, RBAC, BSON timestamp và HMAC webhook.
- `devops-ci-cd-gitlab`: Chẩn đoán lỗi pipeline GitLab CI/CD và thứ tự build đa repo Cnow.
- `devops-incident-runbook`: Sổ tay phản ứng nhanh sự cố production (MongoDB/RabbitMQ/Redis/ErrorLog).
- `devops-release-readiness`: Checklist sẵn sàng phát hành theo nhánh `pico`/`nk`/`main` (`IO-XXXX-release-runbook.md`).
- `diagnosing-superpowers`: Chẩn đoán khi AI bỏ qua skill/hook/rule (adapted từ `obra/superpowers@v7.1.0`).
