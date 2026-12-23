---
name: harness2
description: "Quy trình điều phối trung tâm Harness² (Propose-Probe-Compose & Experience Library 6 Domains) kết nối toàn bộ Skills, Rules và Governance của Cnow."
---

# Quy Trình Tinh Chỉnh Đệ Quy Harness² (Cnow Recursive Agent Harnessing Skill)

_Last updated: 2026-12-23 (v2 — Đồng Bộ Upstream Harness² `6868817`, 10 Cnow Benchmark Tasks & Merge-Safe Library Sync)_

Quy trình này vận hành framework **Google Research Harness²** (`{{WORKSPACE_ROOT}}/harness2`, commit `6868817`) gắn kết trực tiếp với toàn bộ hệ thống `.agents/` (`rules`, `skills`, `agents`, `hooks`, `library`) của workspace Cnow theo 2 cấp độ đệ quy:

```mermaid
flowchart LR
    A["1. Nhận Task / Ticket"] --> B["2. Tra cứu .agents/library/<domain>/INDEX.md"]
    B --> C["3. Thực thi & Tách nhánh Propose (INV vs DOM)"]
    C --> D["4. Chạy Probe (Test / Script / Build)"]
    D --> E["5. Compose & Kiểm toán check-harness2-surface.py"]
    E --> F["6. Reflect bài học mới vào .agents/library/<domain>/"]
```

## 1. Bảng Ánh Xạ Từ Bài Toán Cnow Sang Tủ Kinh Nghiệm Domain (`Library R`)
Trước khi bắt đầu bất kỳ quy trình nào (`/brainstorm`, `/write-plan`, `/execute-plan`, `/debug`, `/tdd`, `/code-review`), xác định ngay domain và đọc file `INDEX.md` tương ứng:
- **`finance-payment`** (`.agents/library/finance-payment/INDEX.md`): `ecom-finance`, `core` (Techcombank Ecom PGW v1.2.5, Payoo, OnePay, CyberSource, QR/VA đa pháp nhân `NK` vs `MSB PICO`, đối soát, hoàn tiền, công nợ, broadcast invalidation).
- **`marketplace`** (`.agents/library/marketplace/INDEX.md`): `ecom-market`, `ecom-worker` (Shopee, Lazada, TikTok Shop, Tiki, Webhook HMAC, `erpSku`).
- **`inventory-wms`** (`.agents/library/inventory-wms/INDEX.md`): `ecom-inventory`, `ecom-warehouse-*-web` (WMS, Kho cách ly `isHold`, Trừ tồn RAM, GHTK).
- **`cart-checkout`** (`.agents/library/cart-checkout/INDEX.md`): `ecom-ecommerce`, `ecom-marketing`, `ecom-*-web`, `nk-*-web` (Giỏ hàng, Combo, Voucher 3 tầng, Flash Sale atomic counter, CDN Edge Cache & CWV Next.js 13).
- **`admin-portal`** (`.agents/library/admin-portal/INDEX.md`): `ecom-admin` (Angular 19, Ng-Zorro 18, Drawer 720px, Sticky Action, i18n, Master Data Fallback, Lucky Wheel backfill/draw locks).
- **`git-governance`** (`.agents/library/git-governance/INDEX.md`): Quản trị Git >20 devs (nhánh sạch `pico`/`nk`, Contamination Audit, Atomic Multi-Commit & Safe Squash khi yêu cầu), Canonical SSOT & bề mặt `c1..c8`.

## 2. Đệ Quy Cấp Tác Vụ (Task-Level Recursion: `Propose – Probe – Compose`)
Khi gặp lỗi hoặc cần nâng cấp khả năng của Agent trong lúc thực thi:
1. **Phân tách chiều cải tiến (`INV` vs `DOM`)**:
   - **Chiều `INV` (Invariant / Procedure)**: Cải tiến quy trình làm việc, tạo script tất định trong `.agents/scripts/` (`c7`), cấu hình subagent cô lập ngữ cảnh (`.agents/agents/`, `c5`), hoặc thêm lifecycle hook trong `.agents/hooks/hooks.json` (`c8`).
   - **Chiều `DOM` (Domain Knowledge)**: Bổ sung quy tắc nghiệp vụ bền vững vào `.agents/rules/*.md` (`c3`) hoặc cập nhật quy trình chuyên ngành trong `.agents/skills/*/SKILL.md` (`c6`) kèm dòng kích hoạt (Trigger Line) trong `AGENTS.md`.
2. **Bảo vệ Rollout & Tái sử dụng theo Harness² `6868817`**:
   - Mọi subprocess rollout trong `CnowAdapter` tự động scrub credentials host (`config.scrub_env()`), cô lập `TMPDIR`, định danh tái sử dụng theo cả harness lẫn task inputs (`runmark.inputs_fingerprint`), và ghi nhận `[ERROR]` khi exit non-zero/timeout vào `trajectory.md`.
3. **Thứ tự ưu tiên tiết kiệm Ngân sách Ngữ cảnh (Context Cost Hierarchy)**:
   - `Skill (On-Demand, c6)` $\succ$ `Script tất định (c7)` $\succ$ `Subagent cô lập (c5)` $\succ$ `Tool-Loop Hook (c8)` $\succ$ `Always-On Prose (c1/c3 — đắt nhất, giữ tổng Always-On <= 24,000 chars)`.

## 3. Đệ Quy Cấp Hệ Thống (Harnessing-Level Recursion: `Experience Library R`)
Sau khi hoàn thành tác vụ hoặc chạy thực nghiệm, ghi nhận bài học vào `.agents/library/<domain>/` với 3 trường bắt buộc:
- **`cue`**: Tình huống/dấu hiệu nhận biết khi nào bài học này cần được kích hoạt.
- **`lesson`**: Quy tắc hoặc cơ chế kỹ thuật cụ thể cần áp dụng.
- **`evidence`**: Bằng chứng thực nghiệm đối sánh giữa trạng thái trước và sau khi áp dụng.
- Hàm `sync_cnow_library_to_agents()` vận hành theo cơ chế **Merge-Safe**: chỉ cập nhật đúng các entry benchmark (`10` tác vụ chuẩn) và bảo toàn 100% bài học `/learn` thủ công đang có trong `.agents/library/` và `INDEX.md`.

## 4. Các Lệnh Thực Thi & Kiểm Toán Chuẩn
```bash
# 1. Chạy bộ kiểm chuẩn đệ quy 6 domains (10 tác vụ) của Cnow & đồng bộ merge-safe về .agents/library/
{{WORKSPACE_ROOT}}/harness2/.venv/bin/harness2-cnow \
  --output {{WORKSPACE_ROOT}}/harness2/runs/cnow \
  --k 1 --mode both --seed 42 \
  --sync-cnow-library {{WORKSPACE_ROOT}}/.agents/library

# 2. Kiểm toán toàn diện bề mặt c1..c8 & Governance SSOT của Cnow
python3 {{WORKSPACE_ROOT}}/.agents/scripts/check-harness2-surface.py
bash {{WORKSPACE_ROOT}}/.agents/scripts/check-governance.sh
```
