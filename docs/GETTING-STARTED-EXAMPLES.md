# Hướng Dẫn Sử Dụng & Ví Dụ Minh Họa Thực Chiến (`cnow-ai-kit v2.1.0`)

_Last updated: 2026-12-23_

Tài liệu này hướng dẫn từng bước cách cài đặt, nâng cấp và áp dụng `cnow-ai-kit v2.1.0` qua **1 ví dụ thực tế xuyên suốt 6 vị trí IT** (`IO-5900: Voucher Flash Sale đa thương hiệu Pico & Nguyễn Kim`) trên cả **Claude Code**, **Gemini Antigravity**, **VS Code** và **Claude Cowork**.

---

## 1. Cài Đặt & Nâng Cấp Nhanh (3 Phút)

### 1.1. Cài lần đầu theo vị trí công việc
Đứng tại thư mục workspace dự án của bạn (VD: `~/cnow`):

```bash
# Cách dễ nhất (khuyến nghị cho BA / QC / UI-UX): mở giao diện Web cục bộ bấm chọn
npx github:tungphamit/cnow-ai-kit ui

# Hoặc chạy Wizard hỏi từng bước trên terminal
npx github:tungphamit/cnow-ai-kit init --interactive

# Hoặc cài thẳng 1 dòng theo vai trò:
npx github:tungphamit/cnow-ai-kit init --role ba --clients antigravity,app-bundle
npx github:tungphamit/cnow-ai-kit init --role uiux --clients antigravity,cursor,app-bundle
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model hybrid
npx github:tungphamit/cnow-ai-kit init --role techlead --clients all --model hybrid
npx github:tungphamit/cnow-ai-kit init --role qc --clients claude,vscode
npx github:tungphamit/cnow-ai-kit init --role devops --clients all
```

### 1.2. Nâng cấp lên phiên bản mới (VD: `v2.1.0`) an toàn
```bash
# 1. Kiểm tra bản mới nhất trên GitHub
npx github:tungphamit/cnow-ai-kit check-update

# 2. Xem trước những file bạn đã sửa tay (nếu có)
npx github:tungphamit/cnow-ai-kit diff

# 3. Nâng cấp (tự giữ đúng role/client/model cũ & tự backup file sửa tay vào .cnow-ai-kit-backups/)
npx github:tungphamit/cnow-ai-kit#v2.1.0 upgrade

# 4. Kiểm tra sức khỏe toàn diện sau nâng cấp
npx github:tungphamit/cnow-ai-kit doctor
```

---

## 2. Ví Dụ Minh Họa Đầu-Cuối: Ticket `IO-5900` Qua 6 Vị Trí IT

Giả sử công ty cần làm tính năng: **`IO-5900` — Áp mã Voucher Flash Sale theo khung giờ cho cả Pico và Nguyễn Kim**.

### Bước 0: Khởi tạo khung Spec 6 Gates theo mã Jira
```bash
npx github:tungphamit/cnow-ai-kit spec init IO-5900
```
Kết quả tự động tạo sẵn thư mục `docs/specs/IO-5900/` gồm 6 file chuẩn nối tiếp nhau:
- `IO-5900-prd.md` (Gate 1 — BA)
- `IO-5900-design-spec.md` (Gate 2 — UI/UX)
- `IO-5900-plan.md` (Gate 3 — TechLead)
- `IO-5900-handoff.md` (Gate 4 — Developer)
- `IO-5900-qa-report.md` (Gate 5 — QC)
- `IO-5900-release-runbook.md` (Gate 6 — DevOps)

---

### Bước 1 — Gate 0 (Phỏng vấn ngược) & BA / PO xuất PRD
**Nguyên tắc Gate 0 (áp dụng cho mọi vị trí, không chỉ BA)**: Khi yêu cầu còn thiếu thông tin, AI **không tự đoán** mà sẽ hỏi ngược theo cây quyết định kèm phương án khuyến nghị trước khi chốt giải pháp & lập kế hoạch:

> **Ví dụ AI phỏng vấn ngược khi nhận yêu cầu *"Làm Voucher Flash Sale giới hạn 100 lượt"*:**
> - *Câu 1 (Phạm vi thương hiệu)*: Áp dụng cho (A — Recommended) Cả Pico & Nguyễn Kim với hạn mức tách biệt theo thương hiệu, hay (B) Dùng chung 100 lượt toàn hệ thống?
> - *Câu 2 (Xung đột khuyến mãi)*: Có được cộng dồn với Voucher tầng sản phẩm hiện tại không? *(Recommended: Không cộng dồn, ưu tiên mức giảm lớn hơn theo luật Smart Voucher Override)*.
> - *Câu 3 (Hủy đơn hoàn lượt)*: Khi đơn hủy sau khi đặt, có hoàn lại lượt voucher không? *(Recommended: Chỉ hoàn nếu hủy trước bước xuất kho trong khung giờ Flash Sale)*.
> - *Câu 4 (Chốt phương án kỹ thuật)*: Chọn Phương án A (Redis atomic `DECR` + Lock `SET NX PX` — chịu tải cao) hay Phương án B (Check DB trực tiếp — rủi ro vượt lượt khi 2 người bấm cùng lúc)? *(Recommended: Phương án A)*.

Chỉ sau khi người yêu cầu xác nhận các phương án trên, AI mới lập kế hoạch đầy đủ và điền vào `docs/specs/IO-5900/IO-5900-prd.md`!

**Prompt nhập vào Antigravity / Claude Cowork:**
> *"Dùng agent `ba-business-analyst`, skill `grill-me` và `ba-prd-spec`. Yêu cầu: làm Voucher Flash Sale giới hạn 100 lượt/khung giờ cho Pico và Nguyễn Kim. Hãy phỏng vấn ngược tôi để làm rõ các điểm biên (xung đột voucher tầng khác, hủy đơn hoàn lượt, quyền Admin) trước khi điền vào `docs/specs/IO-5900/IO-5900-prd.md`."*

**Ví dụ đầu ra chuẩn trong `IO-5900-prd.md`:**
```markdown
## 4. Quy tắc nghiệp vụ (Business Rules)
- **BR-01**: Voucher Flash Sale có giới hạn tổng lượt dùng (`maxUsage = 100`) theo khung giờ, đếm tách biệt theo thương hiệu (`Pico` vs `Nguyễn Kim`).
- **BR-02**: Khi đơn hàng hủy trước bước xuất kho, lượt sử dụng voucher tự động hoàn lại trong vòng 60 giây.

## 6. Acceptance Criteria (Given – When – Then)
- **AC-01**: Given voucher `FLASH100` còn 1 lượt trên Pico, When 2 khách bấm đặt hàng cùng lúc, Then chỉ 1 đơn áp dụng thành công, đơn còn lại nhận thông báo tiếng Việt: "Mã giảm giá đã hết lượt sử dụng".
```

---

### Bước 2 — UI / UX Designer: Chuẩn hóa 5 trạng thái UI & Tokens
**Prompt nhập vào Antigravity / Cursor:**
> *"Đọc `docs/specs/IO-5900/IO-5900-prd.md`. Dùng agent `uiux-design-specialist` và skill `uiux-design-spec-handoff` để hoàn thiện `docs/specs/IO-5900/IO-5900-design-spec.md` (Admin dùng Ng-Zorro 18 Drawer 720px; Storefront dùng Mobile-First cho Pico & Nguyễn Kim, đủ 5 trạng thái UI và WCAG 2.1 AA)."*

**Ví dụ đầu ra chuẩn trong `IO-5900-design-spec.md`:**
- **Default**: Badge đếm ngược khung giờ + thanh tiến độ lượt còn lại (`Còn 12/100 lượt`).
- **Empty**: Ẩn khối Flash Sale khi ngoài khung giờ, không để khoảng trắng gây CLS.
- **Loading**: Skeleton cố định chiều cao `72px` chống nhảy layout.
- **Error**: Toast/inline tiếng Việt rõ lý do (`"Mã giảm giá đã hết lượt sử dụng"`), giữ nguyên giỏ hàng.
- **Permission Denied**: Ẩn nút "Tạo Flash Sale" trên `ecom-admin` khi thiếu quyền `Perm.MARKETING_VOUCHER_CREATE`.

---

### Bước 3 — TechLead: Thiết kế 2 phương án & lập Plan có Global Constraints
**Prompt nhập vào Claude Code / Antigravity:**
> *"Đọc `IO-5900-prd.md` và `IO-5900-design-spec.md`. Dùng agent `cnow-architect`, tra `.agents/library/cart-checkout/INDEX.md` và dùng skill `write-plan` để lập `docs/specs/IO-5900/IO-5900-plan.md` (Design It Twice + Trade-off Matrix + Deepening 4 lỗi biên + Bite-Sized Tasks theo đường dẫn file)."*

**Ví dụ điểm nhấn trong `IO-5900-plan.md`:**
- **Kế thừa Experience Library**: Áp dụng ngay bài học `flash-sale-counter-1` — dùng Redis atomic `DECR` / Lua script + Redis Lock `SET NX PX` (release trong `finally`) chống overselling lượt voucher khi 2 khách đặt đồng thời (`AC-01`).
- **Phân rã theo lớp**: `core` (DTO) → `ecom-marketing` (Consumer/Service) → `ecom-ecommerce` (Checkout) → `ecom-admin` & `cnow-web`.
- **Closing Checks**: `nest build`, `tsc --noUnusedLocals`, `npx eslint <changed-ts>` (`ecom-admin`), `pnpm run test` (`cnow-web`).

---

### Bước 4 — Developer: Worktree cô lập → TDD → Review 5 chiều → Finish Branch
**Prompt nhập vào Claude Code / Antigravity:**
> *"Dùng skill `worktree` tạo worktree `feat/IO-5900-flash-sale-voucher` từ nhánh gốc `pico` (backend/admin) và `main` (`cnow-web`). Sau đó đọc `docs/specs/IO-5900/IO-5900-plan.md`, dùng `execute-plan` và `tdd` triển khai từng task, tự rà soát bằng `code-review`, chạy closing checks và điền `docs/specs/IO-5900/IO-5900-handoff.md`."*

**Ví dụ đầu ra khi hoàn tất (`finish-branch` v7.1.0):**
- Toàn bộ build/test/eslint PASS (`exit 0`).
- Các *deferred findings* (nếu có) được ghi rõ vào mục `Open risks` trong `IO-5900-handoff.md`.
- Nếu trong worktree còn file nháp chưa commit (`scratch/`), AI liệt kê rõ và **hỏi xác nhận** trước khi dọn worktree.

---

### Bước 5 — QC / QA: Ma trận Test Case Happy/Unhappy Path & Audit API
**Prompt nhập vào Claude Code / Antigravity:**
> *"Đọc `IO-5900-prd.md` và `IO-5900-handoff.md`. Dùng agent `qc-quality-engineer`, skill `qc-test-plan-matrix` và `qc-api-contract-audit` để tạo ma trận test case ánh xạ 1-1 `AC-01..N` + Unhappy Path (2 request song song, RBAC 403, hết hạn khung giờ) vào `docs/specs/IO-5900/IO-5900-qa-report.md`."*

**Ví dụ kiểm tra tiến độ 6 Gates bất kỳ lúc nào:**
```bash
npx github:tungphamit/cnow-ai-kit spec status IO-5900
# Output:
# SDD 6-Gate Status — IO-5900 (5/6 READY, 1 DRAFT)
#   Gate 1 [READY]   BA / PO       → docs/specs/IO-5900/IO-5900-prd.md
#   Gate 2 [READY]   UI / UX       → docs/specs/IO-5900/IO-5900-design-spec.md
#   Gate 3 [READY]   TechLead      → docs/specs/IO-5900/IO-5900-plan.md
#   Gate 4 [READY]   Developer     → docs/specs/IO-5900/IO-5900-handoff.md
#   Gate 5 [READY]   QC / QA       → docs/specs/IO-5900/IO-5900-qa-report.md
#   Gate 6 [DRAFT]   DevOps / SRE  → docs/specs/IO-5900/IO-5900-release-runbook.md
```

---

### Bước 6 — DevOps / SRE: Go-Live Runbook & Đóng góp Bài học (`/retro` + `contribute`)
**Prompt nhập vào Antigravity / Claude Code:**
> *"Đọc `IO-5900-handoff.md` và `IO-5900-qa-report.md`. Dùng agent `devops-sre-engineer` và skill `devops-release-readiness` hoàn thiện `docs/specs/IO-5900/IO-5900-release-runbook.md` (thứ tự deploy `core` → index background → `ecom-*` → Frontend, rollback < 10 phút)."*

Sau khi Go-Live, cả team rút kinh nghiệm và đóng góp ngược vào kho chung:
```bash
# Chạy /retro hoặc mở Web UI tab "4. Đóng góp Bài học", sau đó tạo PR về GitHub:
npx github:tungphamit/cnow-ai-kit contribute --push --title "docs(library): add flash sale voucher race-condition guard"
```

---

## 3. Ví Dụ Dùng Cnow MCP Server Trên Claude Code & Antigravity

### Kết nối 1 lần duy nhất
- **Claude Code**:
  ```bash
  claude mcp add cnow -- npx -y github:tungphamit/cnow-ai-kit mcp
  ```
- **Gemini Antigravity** (thêm vào `~/.gemini/config/mcp_config.json`):
  ```json
  {
    "mcpServers": {
      "cnow": {
        "command": "npx",
        "args": ["-y", "github:tungphamit/cnow-ai-kit", "mcp"]
      }
    }
  }
  ```

### Ví dụ hội thoại thực tế khi đã cắm MCP
- *"Kiểm tra repo `nk-desktop-web` dùng nhánh production nào và tech stack gì?"* → AI tự gọi `cnow_get_repo_info` → trả lời chính xác nhánh `nk`, Next.js 13 Pages Router.
- *"Tìm giúp tôi các rule và bài học cũ liên quan đến thanh toán Payoo hoặc Redis lock"* → AI tự gọi `cnow_search_knowledge` → trả đúng đường dẫn trong `.agents/library/finance-payment/`.
- *"Ticket `IO-5900` hiện đã qua được những Gate nào rồi?"* → AI tự gọi `cnow_check_spec_gates` → báo ngay `5/6 READY`, thiếu Gate 6 DevOps.

---

## 4. Mẹo Dùng Nhanh 4 Tình Huống Hằng Ngày

1. **Sửa lỗi nhỏ 1–5 dòng (không cần viết 6 file Spec)**:
   - Nhắn rõ: *"Sửa nhanh lỗi chính tả nút thanh toán ở `cart-summary.component.html`, dùng Small Fix Fast-Path: hiện diff trước để tôi duyệt rồi sửa luôn."*
2. **Đổi Model AI tối ưu chi phí mà không phải sửa tay từng file Agent**:
   ```bash
   npx github:tungphamit/cnow-ai-kit model set hybrid         # Opus/Pro cho Architect & Reviewer, Sonnet/Flash cho coding/QA
   npx github:tungphamit/cnow-ai-kit model set claude-sonnet  # Toàn bộ dùng Claude Sonnet
   npx github:tungphamit/cnow-ai-kit model set gemini-pro     # Toàn bộ dùng Gemini Pro
   ```
3. **Chẩn đoán khi AI bỏ qua skill hoặc hook không chạy**:
   - Gọi skill `diagnosing-superpowers` hoặc chạy `npx github:tungphamit/cnow-ai-kit doctor`.
4. **Phản tư cuối tuần / sau khi xử lý sự cố lớn**:
   - Gọi `/retro` để AI phân loại điểm cần khóa bằng **cơ chế tự động (hook/script/lint)** vs **quy tắc đánh giá (rule/skill)**, rồi đẩy PR cập nhật chuẩn chung cho toàn công ty.
