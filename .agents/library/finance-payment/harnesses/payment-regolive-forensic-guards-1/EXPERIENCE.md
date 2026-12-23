# Experience — payment-regolive-forensic-guards-1

## Metadata
- domain: finance-payment
- task: Hậu kiểm Đa Repo Sau Go-Live (`IO-4931-re-golive` & `CYBER-ADMIN-FORM-1`), Vá Lỗi Fail-Fast Cryptography, Bảo Vệ RabbitMQ autoAck Consumers & Chặn Hồi Quy Baseline `pico`
- repos: core, ecom-worker, ecom-catalog, ecom-iam, ecom-ecommerce, ecom-finance, ecom-admin, cnow-web
- date: 2026-11-14

## Summary
- **cue**: Khi triển khai, tái cấu trúc hoặc gộp nhánh (`unify`/`re-golive`) trên phân hệ Thanh toán đa cổng (`TCB Ecom`, `TCB VA`, `MSB VA`, `Payoo`, `OnePay`, `CyberSource`) và mở rộng cấu hình động (`paymentConfiguration` thêm `rules`/`channels`), gặp lỗi mất message RabbitMQ gạch nợ/hoàn tiền, lỗi `Mongoose CastError` / rò rỉ `rules`, lộ khóa mã hóa tĩnh khi `encrypt()` thiếu env, hoặc vô tình làm rơi hành vi baseline `pico` (`tranSeq`, `OnePay` SFTP, `paymentUrlVisa` POS, cron `autoAssignCenterWarehouse`, Sentry `5xx`).
- **lesson**: (1) Bắt buộc fail-fast (`throw Error`) trong `MasterCryptoHelper.resolveMasterKey()` chiều `encrypt()` và giới hạn `.env` trong phạm vi repo (`cwd/.env`, `../../.env` — cấm leo `../../../.env`), chỉ giữ `LEGACY_DECRYPT_ONLY_KEY` ở cuối `resolveCandidateKeys()` chiều `decrypt()`; (2) Cấm tuyệt đối `logger.error(...); return;` trong RabbitMQ consumer `autoAck: true` — mọi lỗi dữ liệu/cấu hình cần retry/DLQ phải `throw new Error(...)`; (3) Quét toàn cục `Object.keys`/`Object.entries` trên 18 repos để lọc `!['channels', 'rules'].includes(k)` và đối chiếu từng hunk `git diff origin/<prod>...HEAD` trước khi amend/squash; (4) Chuẩn hóa đầy đủ Form/Bảng CyberSource Admin khớp schema thực tế và lọc kép `'info.serviceType': { $ne: ECOM_GATEWAY }` + `status: { $ne: INACTIVE }` trên TCB VA IPN.
- **evidence**: Toàn bộ bản sửa lỗi của `Claude Sonnet 5`, `Claude Opus 5` và `Antigravity` trên 7 repos (`core` `e8513d5d`, `ecom-worker` `c43da48`, `ecom-catalog` `115473c`, `ecom-ecommerce` `f0baa85b`, `ecom-finance` `1c297d56`, `ecom-admin` `e9f64bfef`, `cnow-web` `30606d5`) đạt sạch baseline `pico` & UAT; `bash .agents/scripts/check-governance.sh` & `python3 .agents/scripts/check-harness2-surface.py` PASS 100% với `0 chars` tăng thêm trong Always-On (`15,900/24,000 chars`).

