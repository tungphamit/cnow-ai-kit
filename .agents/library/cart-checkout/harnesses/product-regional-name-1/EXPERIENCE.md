# product-regional-name-1

- adopted: `seq1`  (run `cnow-oc-seq1/product-regional-name-1/seq1`)
- components: 1 skills, 1 scripts; 304 always-on chars

## Why this was chosen
Resolved multi-layer product name resolution (regional `names[saleRegion]` -> legal entity `entityOverrides[legalEntityCode]` -> base ERP `name`), 4-tier bundle custom name protection, DB-level `viewWeb: false` `$nor` filter, and order ERP snapshot preservation vs `user-api` dynamic display.

## What each edit did
component: core/src/infrastructure/catalog/product/product-name.helper.ts, core/src/modules/price-management/services/price-management.service.ts, core/src/modules/product-bundle/product-bundle.service.ts
candidates: inv1, dom1
change: auto-appended `,names` in `ProductRepository` projection when `name` is requested; ran `ProductEntityOverrideResolver` before `ProductNameHelper.applyResolvedName(..., stripNames=true)` in `PriceManagementService.buildProductData`; enforced 4-tier priority for `ProductBundle` and preserved base ERP name in `OrderModel` DB while resolving regional name in `OrderInfoService`.
observed: fixed 100% regional product name discrepancies across PLP, Search, Flash Sale, Promotion, Cart, and Order History without breaking ERP/Invoice order snapshots.
verdict: helped

## Transferable lesson
- **cue**: Khi truy vấn, hiển thị hoặc đồng bộ tên sản phẩm theo vùng bán hàng (`sale-region`) trên Storefront (PLP, Search, Flash Sale, Khuyến mãi, Mua kèm `ProductBundle`, Giỏ hàng, Lịch sử đơn hàng)
- **lesson**: Tự động nối `,names` trong `ProductRepository` khi `query.fields` có `name`; phân giải `entityOverrides` trước rồi mới gọi `ProductNameHelper.applyResolvedName(product, saleRegion, 'vi', true)` (xóa `names` ở đầu ra); lọc `viewWeb: false` ngay tại MongoDB (`applySaleRegionFilter`); khai báo Standard (non-sparse) B-tree Index (`{ background: true }`) cho `articleCode`, `names.name.vi`, `entityOverrides.name.vi` kèm `ensureNonSparseIndex()` (tự drop index lệch option code 85) và `BaseRepository.buildRegexFallbackQuery` để tìm kiếm `$or + $text` Zero-Downtime; bảo vệ tên tuỳ chỉnh 4 tầng của `ProductBundle` và giữ nguyên tên gốc ERP khi ghi DB `OrderModel` nhưng phân giải động ở `OrderInfoService` (Anti-pattern #67, ADR-0018).
- **evidence**: Trajectory gốc để rơi trường `names` khi client truyền `?fields=id,name,slug`, gọi `ProductEntityOverrideResolver` đè ngược lên tên vùng và dùng `Object.assign(p, productData)` đúng nhưng bị `item.name` ghi đè trong `PromotionService`/`FlashSaleService`; bản chuẩn hóa pass 8/8 unit tests (`product-regional-name.spec.ts`) và trả đúng `"Máy hút bụi cầm tay Deerma DX115C"` thay vì `"MÁY HÚT BỤI DEERMA DX115C"`.
- **confidence**: high
