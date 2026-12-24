---
name: webapp-testing
description: "Kiểm thử ứng dụng web thực tế với Playwright MCP/CLI, Accessibility Tree locators, quản lý dev server (scripts/with_server.py) và chụp bằng chứng lỗi."
---

# Webapp & Playwright E2E Testing

Kích hoạt khi cần kiểm thử luồng người dùng trên trình duyệt thật (login, form, checkout, responsive, console/network errors) hoặc viết bộ E2E Playwright.

## Quy Trình Thực Thi
1. **Quản lý Server (nếu test local)**: Dùng `scripts/with_server.py` (chạy `--help` trước khi dùng) để tự khởi động dev server, đợi port sẵn sàng, chạy test rồi tắt server sạch sẽ.
2. **Ưu tiên Locator Bền Vững**: Dùng `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId` — tránh selector CSS mong manh phụ thuộc class styling.
3. **Chờ Theo Điều Kiện (Condition-Based Waiting)**: Chờ `networkidle` hoặc trạng thái phần tử hiển thị/ẩn rõ ràng; **cấm `waitForTimeout` cố định** gây flaky test.
4. **Phủ 4 Nhóm Kịch Bản**:
   - Happy path đầu-cuối (kèm xác minh state sau reload)
   - Unhappy path (validate form, API 4xx/5xx, mất mạng, double-submit)
   - Kiểm tra lỗi ngầm: zero `console.error`, zero `pageerror`, zero failed network request không mong muốn
   - Responsive Desktop (`1440px`) + Mobile (`390px`), không tràn ngang
5. **Bằng chứng**: Chụp screenshot/trace khi phát hiện lỗi và đính kèm đường dẫn trong báo cáo QA.
