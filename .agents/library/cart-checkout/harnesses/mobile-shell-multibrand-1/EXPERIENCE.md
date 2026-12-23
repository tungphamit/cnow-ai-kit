# mobile-shell-multibrand-1

- adopted: `seq1` (run `cnow-web/mobile-shell-multibrand-1`)
- components: 1 rules; 304 always-on chars

## Why this was chosen
Khắc phục triệt để lỗi Header Mobile bị ép 1 hàng gây đè chữ và icon (`Mi... am 👤 🛒`), loại bỏ mã màu hardcode `#BC0000`/`#F00000`, loại bỏ việc ép fallback 10 ô danh mục QuickMenu thừa làm ô nhiễm trang chủ, bám sát mép đáy `bottom-0` cho thanh Sticky Action Bar trên PDP, và cô lập nút chat tròn nổi theo pháp nhân (`legalEntity !== 'NK'`).

## What each edit did
component: packages/views-mobile/src/layouts/MobileShellLayout.tsx, packages/views-mobile/src/layouts/MobileShellFooterAndChat.tsx, packages/views-mobile/src/views/home/home-view.tsx, packages/views-mobile/src/views/product-detail/product-detail-island.tsx, packages/shared/src/config/build-env-hosts.ts, packages/shared/src/lib/api/storefront-headers.ts
candidates: dom1, inv1
change: tách Header Mobile thành 2 hàng độc lập cố định 1:1 với `m.nguyenkim.com` (Hàng 1: Menu 3 vạch, Logo căn giữa, cụm User + Giỏ hàng; Hàng 2: Search bar 80% + Chọn khu vực 20%); thay thế `bg-[#BC0000]` bằng `bg-[var(--brand-primary-hover)]` và `stroke="#F00000"` bằng `stroke="var(--brand-primary)"`; chỉ render QuickMenu khi API Marketing có dữ liệu thực tế; neo thanh Mua ngay PDP tại `bottom-0`; ẩn nút chat tròn trên NK Mobile; hỗ trợ `USE_LIVE_API=true` để view dữ liệu live an toàn.
observed: vượt qua 100% check-types (9/9 packages), vitest (68/68 tests), toàn bộ file modified $\le 325$ dòng, giao diện mobile hiển thị chuẩn 1:1 không lỗi đè icon.
verdict: helped

## Transferable lesson
- **cue**: Khi phát triển, sửa lỗi giao diện hoặc tối ưu trải nghiệm Mobile Web Storefront (`@cnow/views-mobile`, `apps/nk-mobile`, `apps/pico-mobile`), cấu trúc Header, Chân trang, QuickMenu trang chủ hoặc thanh Mua ngay bám đáy (Sticky Action Bar PDP) trong hệ sinh thái đa pháp nhân (Multi-Brand Pico & Nguyễn Kim).
- **lesson**: CẤM dồn Search bar, Nút khu vực, User và Cart vào 1 hàng trên mobile header (bắt buộc chuẩn hóa 2 hàng cố định `sticky top-0`); CẤM hardcode mã màu hex tĩnh như `bg-[#BC0000]` hay `stroke="#F00000"` (bắt buộc dùng Semantic CSS Tokens `var(--brand-primary-hover)`, `var(--brand-primary)`); CẤM ép fallback QuickMenu từ MegaMenu khi API marketing trả về rỗng; cố định thanh Sticky Action Bar trên PDP tại `bottom-0` (`fixed right-0 bottom-0 left-0 z-40`); ẩn nút chat tròn nổi trên Nguyễn Kim Mobile (`legalEntity === 'NK'`); và luôn bọc phòng vệ `typeof val === 'string' ? val.trim() : (val != null ? String(val).trim() : '')` trước khi gọi `.trim()` trên BFF payload.
- **evidence**: Sau khi chuẩn hóa 2 hàng Header, thay thế tokens `var(--brand-*)`, đưa Sticky Bar về `bottom-0` và bỏ fallback QuickMenu, giao diện `nk-mobile` khớp 1:1 với `m.nguyenkim.com`, xóa bỏ hiện tượng tràn text `"Mi... am"` đè avatar, loại bỏ khoảng hở đáy 48px, đồng bộ màu sắc mượt mà giữa `NK` và `PICO`, và toàn bộ 68/68 unit tests + 9/9 packages typecheck pass 100%.
- **confidence**: high

