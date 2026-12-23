---
name: playwright-e2e-automation
role: qc
upstream_source: "lackeyjb/playwright-skill & petrkindlmann/qa-skills (playwright-automation)"
description: "Thiết kế, viết và gỡ lỗi bộ kiểm thử tự động Playwright E2E bền vững: Page Object Model (POM), locator hướng hành vi người dùng, web-first assertions, network mocking, chống flaky và Trace Viewer."
---

# Playwright E2E Automation (Bền vững & Chống Flaky)

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `lackeyjb/playwright-skill` & `petrkindlmann/qa-skills`, 100% Project-Agnostic)_

Kỹ năng xây dựng và bảo trì bộ kiểm thử **Playwright E2E** tin cậy trong CI/CD, kiểm thử hành vi người dùng nhìn thấy thay vì chi tiết cài đặt nội bộ.

## 1. Kiểm tra ngữ cảnh dự án & MCP trước khi viết test
- Đọc `.agents/workspace/workspace-profile.md` để biết đúng phiên bản Playwright, lệnh test (`pnpm test:e2e`, `npx playwright test`), cấu trúc thư mục và cổng dev server của dự án hiện tại.
- Nếu cần thao tác trình duyệt trực tiếp qua AI Agent, dùng **Playwright MCP** (`@playwright/mcp@latest`) kết hợp **Chrome DevTools MCP** (`chrome-devtools-mcp@latest`) để soi Console/Network/CWV — cấu hình & cài Chromium theo `.agents/docs/MCP-SETUP-GUIDE.md` hoặc chạy `npx github:tungphamit/cnow-ai-kit mcp-setup --install-chromium`.
- Nếu dự án chưa có cấu hình Playwright hoặc chưa rõ URL/tài khoản test synthetic, dùng popup `ask_question` / `AskUserQuestion` để chốt trước.

## 2. Thứ tự Ưu tiên Locator (User-Facing First)
Chọn locator mô tả đúng những gì người dùng nhìn thấy theo thứ tự giảm dần:
1. **`page.getByRole('button', { name: '...' })`** (kèm accessible name — vừa bền vừa kiểm chứng luôn accessibility).
2. **`page.getByLabel('...')`** cho các trường nhập liệu form.
3. **`page.getByPlaceholder('...')`** hoặc **`page.getByText('...')`** cho nội dung hiển thị ổn định.
4. **`page.getByTestId('...')`** khi phần tử không có vai trò/nhãn ngữ nghĩa rõ ràng.
- **Cấm**: CSS selector dễ vỡ dựa trên class Tailwind/utility (`div > span.mt-4`), XPath tuyệt đối, hoặc vị trí `:nth-child()` không có hợp đồng.

## 3. Kiến trúc Test Bền Vững & Chống Flaky (Anti-Flaky Rules)
- **Web-First Assertions bắt buộc**: Dùng `await expect(locator).toBeVisible()`, `toHaveText()`, `toHaveURL()` (có auto-retry) thay vì đọc `.textContent()` rồi `expect(val).toBe(...)`.
- **Cấm tuyệt đối `page.waitForTimeout(ms)`** làm cơ chế đồng bộ — thay bằng chờ phần tử, chờ URL hoặc chờ response API cụ thể (`page.waitForResponse(...)`).
- **Cô lập trạng thái (Test Isolation)**:
  - Mỗi test chạy độc lập trong `BrowserContext` sạch, tự chuẩn bị dữ liệu fixture/API setup riêng, không phụ thuộc thứ tự chạy test trước đó.
  - Dùng `storageState` cho luồng cần đăng nhập để tránh lặp lại UI login ở mọi test (vẫn giữ 1 spec riêng kiểm thử chính luồng login/logout).
- **Page Object Model (POM) gọn nhẹ**: Gom thao tác lặp lại (≥ 2 spec) vào lớp Page Object; đặt assertions ngay trong file `.spec.ts` để test đọc rõ ý định nghiệp vụ.
- **Network Mocking có chọn lọc**: Chỉ dùng `page.route()` giả lập dịch vụ bên thứ 3 hoặc mô phỏng kịch bản lỗi biên (`500`, `429`, timeout, payload chậm) — không mock toàn bộ backend trong bài E2E cốt lõi.

## 4. Gỡ lỗi Flaky & Bằng chứng CI
- Cấu hình `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'` trong `playwright.config`.
- Khi test fail: kiểm tra Playwright Trace (DOM snapshot + Network + Console tại đúng mốc fail) để truy nguyên nhân gốc rễ (race condition, hydration chậm, dữ liệu rò rỉ giữa test) — **cấm tăng timeout bừa bãi hoặc thêm `sleep` để che giấu lỗi**.
- Luôn chạy lại file spec vừa viết/sửa ít nhất 2 lần (`--repeat-each=2`) để xác nhận tính tất định trước khi bàn giao.
