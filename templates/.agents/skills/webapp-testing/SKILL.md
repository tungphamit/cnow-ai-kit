---
name: webapp-testing
role: qc
upstream_source: "anthropics/skills (webapp-testing)"
description: "Kiểm thử ứng dụng Web local bằng Playwright kèm script quản lý vòng đời server (scripts/with_server.py), mô hình Reconnaissance-then-Action, bắt console/network logs và chụp ảnh giao diện."
---

# Web Application Testing (Playwright + Server Lifecycle)

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `anthropics/skills/webapp-testing`, 100% Project-Agnostic)_

Kỹ năng kiểm thử ứng dụng Web chạy local bằng **Playwright**, tự động quản lý khởi động/tắt server kiểm thử, kiểm chứng hành vi UI, bắt lỗi console/network và chụp ảnh màn hình bằng chứng.

## Helper Script & MCP tích hợp sẵn
- `scripts/with_server.py`: Quản lý vòng đời 1 hoặc nhiều server (VD: backend + frontend), tự chờ cổng sẵn sàng rồi chạy script test và dọn sạch tiến trình trong `finally`.
- MCP trình duyệt đi kèm: `@playwright/mcp@latest` (thao tác E2E) và `chrome-devtools-mcp@latest` (soi Console/Network/Performance) — hướng dẫn kết nối & cài Chromium tại `.agents/docs/MCP-SETUP-GUIDE.md`.
- Luôn chạy `python3 .agents/skills/webapp-testing/scripts/with_server.py --help` trước khi dùng; gọi trực tiếp dạng black-box thay vì đọc tràn source vào context.

## Cây quyết định (Decision Tree)

```text
Tác vụ kiểm thử Web → Là trang HTML tĩnh?
  ├─ Có → Đọc trực tiếp file HTML xác định locator → chạy Playwright qua file://
  │        └─ Nếu DOM sinh động (JS) → chuyển nhánh dưới
  └─ Không (Web app động) → Server đã chạy sẵn chưa?
       ├─ Chưa → Dùng scripts/with_server.py bọc lệnh dev/start (đọc đúng script trong .agents/workspace/workspace-profile.md)
       └─ Rồi  → Áp dụng mô hình Reconnaissance-then-Action:
                  1. Điều hướng tới URL & đợi trạng thái ổn định (networkidle / web-first locator)
                  2. Chụp ảnh toàn trang + thu console/pageerror/failed network requests
                  3. Xác định locator thật từ DOM đã render (ưu tiên getByRole/getByLabel)
                  4. Thực thi kịch bản kiểm thử & đối chiếu kết quả thực tế
```

## Cách dùng `with_server.py`

```bash
# 1 server đơn lẻ:
python3 .agents/skills/webapp-testing/scripts/with_server.py \
  --server "npm run dev" --port 5173 -- python3 test_webapp.py

# Đa server (VD: API Backend + Web Frontend):
python3 .agents/skills/webapp-testing/scripts/with_server.py \
  --server "cd api && npm run start" --port 3000 \
  --server "cd web && npm run dev" --port 5173 \
  -- python3 test_webapp.py
```

## Mô hình Reconnaissance-then-Action (Bắt buộc)

1. **Đợi ứng dụng hydrate xong** trước khi đọc DOM:
   - Với ứng dụng SPA/SSR, đợi `page.wait_for_load_state('networkidle')` hoặc phần tử cột mốc hiển thị rõ ràng; tuyệt đối không kiểm tra DOM khi JS chưa chạy xong.
2. **Bắt toàn bộ tín hiệu lỗi ẩn**:
   - Lắng nghe `page.on('console', ...)` (ghi nhận mọi `error`), `page.on('pageerror', ...)`, và `page.on('response', ...)` (mọi status `>= 400`).
3. **Thu thập bằng chứng khách quan**:
   - Chụp ảnh màn hình (`full_page=True`) lưu vào thư mục tạm (`scratch/` hoặc `/tmp/`), kiểm tra cả Desktop (`1440x900`) và Mobile (`390x844`).
4. **Đóng browser trong `finally`** để không rò rỉ tiến trình nền.

## Cổng kiểm soát chất lượng
- Không tuyên bố "UI chạy tốt" nếu chưa xác minh đồng thời: (a) trạng thái hiển thị mong đợi, (b) `0` uncaught `pageerror`, (c) không có API `5xx` hoặc lỗi `4xx` bất thường.
- Khi cần viết bộ test E2E dài hạn cho dự án, chuyển tiếp sang skill `playwright-e2e-automation`.
