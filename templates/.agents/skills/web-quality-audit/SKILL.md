---
name: web-quality-audit
description: "Quy trình kiểm định chất lượng Web toàn diện 4 trụ cột: SEO kỹ thuật & JSON-LD, Core Web Vitals (LCP/CLS/INP), UI/UX Responsive & WCAG 2.1 AA, và Load/Throughput/p95 Latency (Project-Agnostic)."
---

# Web Quality & Performance Audit (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic 4-Pillar Web Quality Audit)_

Áp dụng để kiểm tra định lượng bất kỳ ứng dụng web nào (sử dụng Chrome DevTools MCP, Lighthouse, Playwright, k6 hoặc công cụ đo sẵn có trong `.agents/workspace/workspace-profile.md`):

## 1. Core Web Vitals (LCP, CLS, INP)
- Đo trên cả Desktop (`1440px`) và Mobile (`390px`/`375px`): mục tiêu LCP `< 2.5s`, CLS `< 0.1`, INP `< 200ms`.
- Bóc tách 4 pha LCP (TTFB, Resource Load Delay, Resource Load Duration, Element Render Delay) để tìm đúng nút thắt (CDN/origin, ảnh hero thiếu `priority`, popup cướp LCP, render-blocking CSS/JS).
- Kiểm tra kích thước hydration payload, unused JS/CSS và kiểm chứng tốc độ khung hình khi cuộn trang.

## 2. Technical SEO & Structured Data
- Kiểm tra hợp lệ `title`, `meta description`, `canonical URL`, Open Graph (`og:image`), `robots.txt`, `sitemap.xml`.
- Kiểm tra cấu trúc heading (`Single H1`, cây `H1–H4` hợp lý), phát hiện Soft-404, chuỗi `//` kép trong URL, và xác thực JSON-LD Schema.org (WebSite, Organization, BreadcrumbList, Product/Article...).

## 3. UI/UX Responsive & Accessibility (WCAG 2.1 AA)
- Phát hiện lỗi tràn ngang (horizontal overflow) ở Desktop & Mobile.
- Kiểm tra kích thước vùng cảm ứng (tap targets $\ge 44\times44\text{px}$), tỷ lệ tương phản màu $\ge 4.5:1$, đầy đủ `alt` cho ảnh, trạng thái focus/bàn phím và ổn định các trạng thái Empty/Loading/Error.

## 4. Load Test & CDN Cache Verification
- Đo RPS, p50/p95/p99 latency và tỷ lệ lỗi dưới tải đồng thời.
- Xác minh CDN cache HIT cho khách vãng lai (không bị `Set-Cookie` phá cache), tách cache theo vùng/ngôn ngữ nếu có, và đảm bảo **100% BYPASS** cho request đã đăng nhập (không bao giờ rò rỉ session giữa người dùng).
