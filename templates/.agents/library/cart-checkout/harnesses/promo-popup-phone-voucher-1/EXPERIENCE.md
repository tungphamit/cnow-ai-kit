# promo-popup-phone-voucher-1

- adopted: `io5510` (run `cnow-io5510/promo-popup-phone-voucher-1`)
- components: 1 guardrails; 0 always-on chars added

## Why this was chosen
Xác thực đầu cuối 10 repositories cho hệ thống Promo Popup đa chế độ (Voucher/Subscriber/Banner), voucher phát hành động gắn SĐT (`autoIssueByCustomer`), gửi Zalo ZNS 16:9 kèm SMS fallback và Live Preview trên Admin Portal.

## What each edit did
component: harness/guardrails.md
candidates: inv1, dom1
change: khóa cứng strictPhoneMatch khi tạo/sửa đơn, compensation xóa CouponItem mồ côi khi rollback, tách znsImage khỏi ảnh Storefront + masking API public, và tương thích ES2019/TS2742 cho NestJS microservices
observed: vá triệt để lỗ hổng bypass SĐT rỗng khi đặt đơn, tránh CouponItem mồ côi và build xanh 10/10 worktrees
verdict: helped

## Transferable lesson
- **cue**: Khi triển khai Promo Popup đa chế độ (Voucher/Subscriber/Banner), phát hành mã voucher động gắn SĐT khách hàng (`autoIssueByCustomer`), gửi tin Zalo ZNS 16:9 kèm SMS fallback, hoặc kiểm tra khớp SĐT nhận hàng khi đặt đơn.
- **lesson**: Tách cờ `strictPhoneMatch = true` tại 100% điểm tạo/cập nhật đơn (không fallback `loggedInUser.phone`); không lưu mảng `codes[]` vào `CouponModel` mà dùng atomic `issuedQuantity` dưới Redis lock và xóa `CouponItem` mồ côi nếu rollback; tách riêng `znsImage` khỏi ảnh Storefront và ẩn `couponId`/`znsImage`/bộ đếm nội bộ ở API public (Anti-pattern #88); gộp route dùng chung quyền (`PUT coupon-item/:id/status`) về Controller gốc tránh sinh đôi `@Feature`; giữ open template key (không `@IsEnum`), chặn `coupon.endTime <= 0` cho `<expire>`, lưu `refreshToken` xoay vòng Vietguys v2 & lọc HTTP `2xx` lỗi, và modal SMS Template trên Admin chỉ hiển thị trường đăng ký thay cho `<textarea>` tự do (Anti-pattern #90).
- **evidence**: Đợt `/code-review` IO-5510 phát hiện bypass SĐT khi `shippingAddress.phone` rỗng, `CouponItem` mồ côi khi ghi Submission lỗi và rò rỉ `couponId`/metrics ra public API; đợt hoàn thiện IO-5510 + IO-5723 + IO-4634 (2026-12-01) khắc phục tiếp lỗi trùng quyền `@Feature` trên `CouponItemController`, tích hợp `ZaloOaAdapter`/`MobileBrandingAdapter` + Vietguys v2 + `sendRegistrationOTP` đa pháp nhân, chuyển modal SMS Template sang hiển thị field đăng ký, đạt `66/66` Jest tests PASS + `tsc`/`nest build`/`ng build --configuration=uat` Exit 0 và kiểm tra 0 va chạm trên DB `dev`.
- **confidence**: high
