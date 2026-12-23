---
name: cnow-workspace-doctor
description: "Chẩn đoán toàn diện sức khỏe Workspace Cnow (20 repositories), trạng thái nhánh Git (pico/nk/main), cấu hình Antigravity Plugins/MCP/Hooks và kiểm toán bề mặt Harness² (c1..c8)."
---

# Cnow Workspace Doctor (`cnow-workspace-doctor`)

_Last updated: 2026-11-14 (v3 — Đồng Bộ Bản Đồ 20 Repositories Cnow, Bổ Sung ecom-marketing, ecom-statistic & cnow-web)_

Sử dụng kỹ năng này khi người dùng yêu cầu kiểm tra sức khỏe môi trường phát triển Cnow, kiểm toán các plugin/extension/MCP của Antigravity, hoặc xác minh tính toàn vẹn của 20 repositories trước/sau đợt triển khai lớn.

## Quy trình Chẩn đoán 4 Bước (4-Step Diagnostic Runbook)

### Bước 1: Kiểm toán Governance & Bề mặt Harness² (`c1..c8`)
Chạy script kiểm toán chính thức của dự án tại thư mục gốc `/Users/tungpham/cnow-ai-kit`:

```bash
bash /Users/tungpham/cnow-ai-kit/.agents/scripts/check-governance.sh
```

- Đảm bảo toàn bộ 8 mục kiểm tra đều `✓` và trả về `GOVERNANCE OK` + `HARNESS² SURFACE CHECK OK`.
- Kiểm tra dung lượng Always-On (`AGENTS.md` + `.agents/AGENTS.md`) nằm dưới ngưỡng `24,000 chars`.

### Bước 2: Kiểm tra Trạng thái Git & Nhánh Chuẩn trên 20 Repositories
Quét nhanh nhánh hiện tại và working tree của các repo trong `/Users/tungpham/cnow-ai-kit`:

```bash
for d in core ecom-admin ecom-auth ecom-iam ecom-catalog ecom-ecommerce ecom-finance ecom-inventory ecom-invoice ecom-market ecom-marketing ecom-statistic ecom-worker ecom-desktop-web ecom-mobile-web ecom-warehouse-desktop-web ecom-warehouse-mobile-web nk-desktop-web nk-mobile-web cnow-web ecom-env-web; do
  if [ -d "/Users/tungpham/cnow-ai-kit/$d/.git" ] || [ -f "/Users/tungpham/cnow-ai-kit/$d/.git" ]; then
    branch=$(git -C "/Users/tungpham/cnow-ai-kit/$d" rev-parse --abbrev-ref HEAD 2>/dev/null)
    dirty=$(git -C "/Users/tungpham/cnow-ai-kit/$d" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
    printf "%-28s | branch: %-25s | dirty files: %s\n" "$d" "$branch" "$dirty"
  fi
done
```

- Đối chiếu quy ước nhánh gốc:
  - Hệ sinh thái Pico, `core`, `ecom-admin`, 11 `ecom-*`: xuất phát từ `pico`.
  - Hệ sinh thái Nguyễn Kim (`nk-desktop-web`, `nk-mobile-web`): xuất phát từ `nk`.
  - Cổng `cnow-web` & `ecom-env-web`: xuất phát từ `main`.

### Bước 3: Kiểm tra Antigravity Native Hooks & Guardrails
Chạy bộ kiểm thử tự động cho script `.agents/scripts/agy-hook-guard.py` (bao gồm chặn force-push `pico/nk/main`, chặn kéo `dev`/`uat` vào nhánh sạch `feat/*/fix/*`, và chặn tách `feat/*` từ `dev`/`uat`):

```bash
python3 /Users/tungpham/cnow-ai-kit/.agents/tests/test-agy-hook-guard.py
```

- Kết quả bắt buộc phải pass 100% (`OK`, exit code `0`).

### Bước 4: Tổng hợp Báo cáo Sức khỏe (Health Summary)
Trình bày bảng tóm tắt ngắn gọn gồm 4 phần:
1. **Harness² & Governance Status** (`PASS` / `FAIL`, ngân sách ngữ cảnh).
2. **Multi-Repo Git Status** (các repo đang có thay đổi chưa commit hoặc lệch nhánh chuẩn).
3. **Antigravity Plugins & MCP Status** (các plugin/MCP đang hoạt động).
4. **Khuyến nghị hành động** (nếu phát hiện drift hoặc repo bẩn).
