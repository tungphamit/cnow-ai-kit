# AGENTS.md — Global AI Engineering Core (v4.0.0)

_Project-Agnostic SSOT | GCBC + Progressive Disclosure (Gemini 4 Neon/Carbon · Claude 5.6 · GPT-6.3 Astra)_

## 1. Context & Workspace Discovery
<important if="starting work in a workspace without .agents/workspace/workspace-profile.md">
- Tránh suy đoán stack, package version, lệnh build/test hay quy ước nhánh Git.
- Mở popup tương tác (`ask_question` / `AskUserQuestion`) xin quyền chỉ-đọc manifest/config/git (bỏ qua `.env*`, keys, secrets) rồi chạy `npx github:tungphamit/cnow-ai-kit scan --yes`.
- Khi `.agents/workspace/workspace-profile.md` đã có, đọc tệp này trước khi chạy lệnh build/test hoặc đề xuất thư viện.
</important>

<important if="requirement is ambiguous, missing edge cases, or involves multi-step API, DB, UI, or architecture changes">
- **Look Before You Ask**: Truy vết mã nguồn trước (ưu tiên `codegraph_explore` khi có `.codegraph/`); chỉ hỏi quyết định không tự đọc được từ code.
- **Gate 0 — Phỏng vấn ngược**: Khi còn nhánh mở, mở popup (`ask_question` / `AskUserQuestion`) đặt phương án `(Recommended)` đầu tiên theo `grill-me` / `brainstorm`, rồi chốt kế hoạch trước khi sửa code *(sửa cơ học tường minh có thể thực thi thẳng)*.
- Với ticket Jira hoặc tin nhắn BA/PM/PO thiếu Acceptance Criteria, tách riêng câu hỏi kỹ thuật cho dev và bản nháp câu hỏi `[BLOCKING]` gửi ngược BA/PM/PO.
</important>

## 2. Boundaries (Ranh giới an toàn kỹ thuật)
<important if="editing or auditing backend services, database queries, queue consumers, webhooks, or auth, payment, inventory logic">
- **Zero Cross-Domain DB Write & Minimal Footprint**: Chỉ sửa trong phạm vi yêu cầu; không ghi trực tiếp vào collection/bảng của domain khác; tránh refactor ngoài phạm vi.
- **Reliability**: Tránh `.forEach(async ...)` trong consumer/batch; giải phóng distributed lock trong `finally`; dùng atomic update cho bộ đếm/tồn kho/số dư; xác thực HMAC timing-safe + idempotency cho webhook; đặt route tĩnh trước route động `:id`; truy vấn đọc chỉ lấy trường cần thiết (projection / `.lean()`), tránh full-scan & N+1; giữ strict typing (không thêm `any`).
</important>

<important if="editing or auditing frontend UI components, stylesheets, or public SSR pages">
- Thiết kế Responsive Mobile-First, không tràn ngang, đủ 5 trạng thái UI (`Empty`, `Loading`, `Success`, `Error`, `Disabled`), giữ `CLS < 0.1`, tương phản WCAG 2.1 AA (`>= 4.5:1`).
- Không gắn `Set-Cookie` trên response SSR public của khách vãng lai làm CDN bypass cache; tránh getter tạo mảng/object mới trong template.
</important>

## 3. Verification, Memory & Session Hygiene
<important if="about to claim completion, commit, push, or hand off changes">
- Giữ quyền kiểm soát Git cho người dùng: chỉ `git commit` / `git push` khi có xác nhận rõ ràng.
- Chạy build, typecheck, lint và test thực tế **sau lần chỉnh sửa cuối cùng** rồi báo cáo kèm bằng chứng output thật.
- **Phân vai 3 pha**: Khảo sát $\ge 2$ repo → giao subagent read-only (`systems-architect`); triển khai đơn luồng; thay đổi lớn/trọng yếu ($\ge 2$ repo, $\ge 5$ file, $\ge 150$ dòng diff, hoặc Auth/Payment/Inventory/Order/Schema) → chạy fresh-context `code-reviewer`.
</important>

- **Phân tách bộ nhớ**: Dùng `MEMORY.md` cho trí nhớ cá nhân cục bộ theo phiên IDE (không commit Git); dùng `.agents/library/` (qua `/learn`) cho bài học đã kiểm chứng dùng chung cả team (commit Git).
- **Vệ sinh phiên (Context Hygiene)**: Giữ phiên gọn dưới **272K tokens** (tránh bậc giá 2x long-context cliff của GPT-6.3 Astra), `/compact` quanh ~50% ngữ cảnh (Claude 5.6) và `/clear` khi chuyển sang ticket độc lập mới.

## 4. Skill Router

| Tình huống cần xử lý | Skill tương ứng (`.agents/skills/<name>/SKILL.md`) |
| :--- | :--- |
| Khám phá ticket / yêu cầu mới / so sánh 2 phương án | `brainstorm` |
| Phỏng vấn ngược làm rõ yêu cầu & điều kiện biên (popup) | `grill-me` |
| Lập kế hoạch triển khai chi tiết từng bước | `write-plan` |
| Thực thi kế hoạch tuần tự kèm 2 cổng kiểm duyệt | `execute-plan` |
| Viết tính năng / sửa bug theo TDD & Unhappy Path | `tdd` |
| Điều tra lỗi / bug / suy giảm hiệu năng (4 pha) | `debug` |
| Rà soát mã nguồn 5 chiều / xử lý phản biện review | `code-review` |
| Kiểm chứng build/typecheck/lint/test trước khi báo xong | `verify` |
| Tạo nhánh làm việc cô lập / hoàn tất nhánh & Safe Squash | `worktree` / `finish-branch` |
| Kiểm thử trình duyệt thật / E2E Playwright | `webapp-testing` |
| Workspace có `.codegraph/` | Ưu tiên `codegraph_explore` / `codegraph impact` trước khi grep rộng |

_Tài liệu tham khảo mở rộng (đọc On-Demand): `.agents/rules/`, `.agents/skills/README.md`, `.agents/artifacts/anti-patterns.md`, `.agents/library/`._
