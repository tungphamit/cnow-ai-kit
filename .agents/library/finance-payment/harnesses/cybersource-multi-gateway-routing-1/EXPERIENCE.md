# Experience — cybersource-multi-gateway-routing-1

## Metadata
- domain: finance-payment
- task: Định tuyến Thẻ Quốc Tế Đa Cổng (CyberSource vs TCB_ECOM), Bảo Toàn Mongoose Metadata và Điều Hướng POST Form An Toàn
- repos: core, ecom-iam, ecom-ecommerce, ecom-finance, ecom-desktop-web, ecom-mobile-web, nk-desktop-web, nk-mobile-web, cnow-web
- date: 2026-11-13

## Summary
- **cue**: Khi cấu hình hoặc gỡ lỗi thanh toán Thẻ Quốc Tế (`creditCard` — Visa/Mastercard/JCB) đa pháp nhân dùng chung `provider = 'techcombank'` nhưng khác cổng thực thi (`PICO` dùng `CYBERSOURCE` Hosted Checkout POST form vs `NK` dùng `TCB_ECOM` redirect URL), gặp lỗi `Không tìm thấy cấu hình Techcombank Ecom Gateway kích hoạt cho pháp nhân: PICO`, bị mất trường `gateways`/`activeGateway` trong `order.paymentMethods`, hoặc bị hủy chuyển hướng form `POST` sang CyberSource trên 5 Storefronts.
- **lesson**: Bảo toàn trọn vẹn đường ống 4 tầng (`ecom-iam` `resolveBasePaymentMethodsFromConfig` không hậu xử lý đè `installment = []` -> `core` `@Prop()` trên `OrderPaymentMethodModel` -> `ecom-ecommerce` `activeGateway || gateways?.[0]` -> 5 Storefronts `resolveCreditCardGateway()` + hidden `<form method="POST">` sạch chữ ký HMAC + early `return` trước `router.push`).
- **evidence**: 9/9 repositories (`core`, `ecom-iam`, `ecom-ecommerce`, `ecom-finance`, `ecom-desktop-web`, `ecom-mobile-web`, `nk-desktop-web`, `nk-mobile-web`, `cnow-web`) pass `58/58` test suites và `100%` production builds (`tsc`, `nest build`, `next build`, `pnpm run build` 4/4 apps).
