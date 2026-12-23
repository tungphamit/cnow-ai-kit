# lucky-wheel-sms-and-reminder-lifecycle-1

- adopted: `agg1` (run `cnow-oc-agg1/lucky-wheel-sms-and-reminder-lifecycle-1/agg1`)
- components: 2 skills, 1 guardrails; 0 always-on chars added

## Why this was chosen
domain & invariant refinement across Lucky Wheel & Notification (`core`, `ecom-ecommerce`, `ecom-marketing`, `ecom-notification`, `ecom-admin`) for Jira `IO-5818`: standardized VietGuys SMS `type=0`/`'auto'` diacritic stripping and `pid` fallback, eliminated duplicate `HttpService` error alerts and raw SMS ObjectIds in `delivery-log`, enforced animation-gated reveal and TV stage scaling, fixed missing/pre-commit order event emissions with strict `COMPLETED` activation and `totalRevenue` partial-return checks, and replaced one-shot `remindedAt` cron blocking with schedule-versioned atomic `sentTriggers` dedup.

## What each edit did
component: .agents/skills/nestjs-microservice-delivery/SKILL.md, .agents/skills/angular-admin-portal/SKILL.md, .agents/artifacts/cnow-antifacts.md
candidates: dom1, dom2
change: added VietGuys SMS & order-event/cron-reminder standards (Mục 7–8 of nestjs-microservice-delivery), duplicate-alert guard + delivery-log SMS `_id` resolution + TV stage reveal rules (Mục 2.3a & 2.8 of angular-admin-portal), and Anti-patterns #94–#95
observed: resolved live Beta bugs (`6b20a9df9bf458eab7c52ed5` stuck on stale `remindedAt`, raw SMS ObjectId on `/page/access/delivery-log`, VietGuys `type=8` upgrade on ASCII template, duplicate error alert), with 62/62 Jest tests + strict `tsc` + `ecom-admin` `ng build`/`ng lint` passing
verdict: helped

## Transferable lesson
- **cue**: Khi tích hợp gửi SMS VietGuys (`type=0`/`'auto'`), xây dựng màn hình `delivery-log` / form gọi `HttpService` / màn hình TV stage trên `ecom-admin`, đồng bộ sự kiện trạng thái đơn hàng `ecom-ecommerce` -> `ecom-marketing` (kích hoạt/thu hồi mã), hoặc thiết kế cronjob nhắc lịch định kỳ có thể thay đổi giờ quay/thời gian nhắc
- **lesson**: (1) VietGuys `type=0` bắt buộc bỏ dấu bằng `stripVietnameseDiacritics` (giữ hoa/thường & URL, cấm dùng `LanguageHelper.nonAccentVietnamese`), chế độ `'auto'` xét dấu trên văn bản tĩnh mẫu (đã bỏ `{{...}}`), và `pid` fallback `partnerTemplateId -> template.type -> dto.type`; (2) `HttpService` trên `ecom-admin` đã tự bắn `nzNotification.error`, cấm gọi thêm `modalService.error` khi có `res?.statusCode`; màn `delivery-log` tải mẫu SMS bằng `listSmsTemplateOptions({})`, index `smsTemplateById` và hiển thị `name` + subtext `type` đồng nhất Zalo; màn TV stage chỉ công bố kết quả tại `onSpinComplete`; (3) Mọi `sendToTopic` từ `ecom-ecommerce` phải chạy sau `await updateOne`, tuyệt đối không phát nhầm `SaleOrderRefund`/`SaleOrderCompleted` gây tác dụng phụ sang `ecom-finance`/`ecom-iam` (dùng `Returned`/`Undo`/`UpdatedOrderInfo`), ưu tiên `totalRevenue` cho trả/hoàn thành một phần và chỉ kích hoạt mã tại `OrderStatus.COMPLETED`; (4) Cron nhắc lịch không dùng cờ one-shot `remindedAt: { $exists: false }` ở cấp chương trình — thay bằng kiểm tra kênh/template + Redis lock theo `programId` + tăng `remindRevision` khi đổi lịch (giữ `remindedDrawAt`) + atomic `sentTriggers` dedup key theo phiên bản lịch (`remindKey` / `rescheduleKey`) kèm guard `$nin` cho chương trình legacy.
- **evidence**: Kiểm chứng trên `IO-5818` (`core`, `ecom-ecommerce`, `ecom-marketing`, `ecom-notification`, `ecom-admin`): `ecom-marketing` Jest `62/62` PASS + `nest build` + strict `tsc --noUnusedLocals --noUnusedParameters` `0` lỗi; `ecom-ecommerce` `nest build` `exit 0`; `ecom-admin` `npx eslint` `0` errors + `pnpm run build` + `ng lint --cache` `All files pass linting.`.
- **confidence**: high
