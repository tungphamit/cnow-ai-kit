---
name: storefront-seo-audit
description:
  Kiểm tra và đánh giá toàn diện kỹ thuật SEO, tính hợp lệ của thẻ meta,
  canonical URL, tệp robots.txt, sitemap.xml, cấu trúc phân cấp tiêu đề (Single
  H1, H1-H4 tree), và dữ liệu có cấu trúc JSON-LD Schema.org (WebSite,
  Organization, Product, BreadcrumbList) cho storefront cnow-web (Pico và Nguyễn
  Kim).
user-invocable: true
---

# Storefront SEO & Structured Data Auditing Skill

Kỹ năng kiểm tra và thẩm định toàn diện các yếu tố kỹ thuật SEO, khả năng thu
thập dữ liệu (crawlability), lập chỉ mục (indexability), và dữ liệu có cấu trúc
Schema.org cho hệ thống storefront `cnow-web`.

## 1. Khi Nào Kích Hoạt Kỹ Năng Này

- Khi người dùng yêu cầu: "kiểm tra SEO", "audit SEO", "soát thẻ meta", "kiểm
  tra canonical", "check structured data", "check JSON-LD", "soát robots.txt và
  sitemap.xml".
- Khi triển khai route mới hoặc sửa đổi route factories
  (`@cnow/modules/seo/route-factories`).
- Khi phát hiện nghi vấn tụt thứ hạng SEO hoặc lỗi Rich Results trên Google
  Search Console.

## 2. Tham Số Đầu Vào

- `targetUrl` (bắt buộc): URL cần kiểm tra (ví dụ:
  `https://desktop-pico.uat.ionah.com/`).
- `device` (mặc định: `'desktop'`): `'desktop'` hoặc `'mobile'`.
- `checkSchema` (mặc định: `true`): Kiểm tra Schema.org JSON-LD.
- `checkHeadings` (mặc định: `true`): Kiểm tra phân cấp H1..H6 (đảm bảo đúng 1
  thẻ H1).
- `checkSitemap` (mặc định: `true`): Kiểm tra `/robots.txt` và `/sitemap.xml`.
- `checkCanonical` (mặc định: `true`): Kiểm tra tính tuyệt đối và không lỗi gạch
  chéo kép của canonical URL.
- `checkSocial` (mặc định: `true`): Kiểm tra Open Graph và Twitter Card tags.

## 3. Quy Trình Thực Thi Dành Cho Agent

1. **Lấy mã nguồn SSR HTML bằng Googlebot User-Agent**: Sử dụng Node.js hoặc
   `curl` gửi request giả lập bot tìm kiếm:
   ```bash
   curl -s -H "User-Agent: Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" -H "Accept-Language: vi-VN" "${targetUrl}" > /tmp/storefront-ssr.html
   ```
   Hoặc chạy qua CLI công cụ:
   ```bash
   node tools/storefront-audit/bin/audit-cli.mjs seo --url "${targetUrl}"
   ```
2. **Kiểm tra Title & Meta Description**:
   - `<title>`: 30–65 ký tự, chứa tên thương hiệu (`Pico` hoặc `Nguyễn Kim`).
   - `<meta name="description">`: 120–160 ký tự, có nội dung mô tả sản phẩm/dịch
     vụ thực tế và **bắt buộc nằm trong `<head>`**
     (`document.querySelector('head meta[name="description"]') !== null`, đảm
     bảo `htmlLimitedBots: /.*/` được bật trong `next-config-factory.mjs` để
     Next.js 16 không stream thẻ meta xuống `<body>`).
3. **Kiểm tra Canonical & Open Graph**:
   - `<link rel="canonical">`: Bắt buộc là URL tuyệt đối (`https://...`), nằm
     trong `<head>`, không chứa `//` ở đường dẫn.
   - Open Graph: Đủ `og:title`, `og:description`, `og:image`, `og:url`.
4. **Kiểm tra Cấu Trúc Heading & Landmarks**:
   - Đếm số thẻ `<h1>`: Phải **bằng 1**. Nếu bằng 0 hoặc > 1 -> Báo lỗi nghiêm
     trọng.
   - Kiểm tra nhảy bậc heading: Cấm `H1 -> H3` hoặc `H2 -> H4`.
   - Cột mốc semantic: Bắt buộc có `<main>`, `<header>`, `<nav>`, `<footer>`.
5. **Kiểm tra Schema.org JSON-LD**:
   - Trích xuất script `application/ld+json`.
   - Validate cú pháp JSON.
   - Xác nhận sự hiện diện của Schema `WebSite`, `Organization`, `Product`,
     `BreadcrumbList`.
6. **Kiểm tra Robots.txt, Sitemap.xml & Agentic Browsing (`llms.txt` /
   `.well-known`)**:
   - `curl -s "${targetUrl}/robots.txt"` -> HTTP 200, có `Allow: /` và chỉ thị
     `Sitemap:` (tránh `Disallow: /` làm mất 31 điểm SEO `is-crawlable`).
   - `curl -s "${targetUrl}/sitemap.xml"` -> HTTP 200, XML hợp lệ, không có URL
     dị tật.
   - `curl -s "${targetUrl}/llms.txt"` -> HTTP 200, có tiêu đề `# Brand`,
     `> Tóm tắt` và danh sách liên kết chuẩn Markdown `- [Tên](URL): Mô tả`.
   - `curl -sI "${targetUrl}/.well-known/ard.json"` -> Bắt buộc trả về HTTP
     `404` (không được rơi vào catch-all route trả về HTML `200`).

## 4. Bảng Chấm Điểm & Khắc Phục Lỗi Phổ Biến

- **Thiếu thẻ H1 trên Mobile (`h1Count = 0`)**: Thêm thẻ
  `<h1 className="sr-only">` trong Mobile Header Layout chứa tên pháp nhân và
  định vị ngành hàng.
- **Lỗi Canonical kép (`https://...//store`)**: Sửa lại logic nối chuỗi URL
  trong route factory `@cnow/modules/seo/route-factories.ts`.
- **Thiếu thẻ `<nav>` trên Mobile**: Bọc thanh bottom bar hoặc menu danh mục
  bằng thẻ `<nav aria-label="Thanh điều hướng chính">`.
