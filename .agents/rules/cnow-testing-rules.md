---
trigger: always_on
---

# Quy tắc Kiểm thử Pico (Pico Testing Rules)

_Last updated: 2026-08-19 (v1 — Pico Testing Standards)_

## 1. Bắt buộc Test cho Code mới chạm Phân đoạn Quan trọng (Critical Path)

Mọi thay đổi chạm các vùng sau PHẢI kèm ít nhất **1 happy-path test + 1 failure-path test**:
- **Đơn hàng & Thanh toán** (`ecom-ecommerce`, `ecom-market`): quy trình tạo đơn, voucher balancing, tính COD, thanh toán, vòng đời trạng thái đơn hàng.
- **Kho & Tồn kho** (`ecom-inventory`, `ecom-warehouse-*`): cộng/trừ tồn kho, điều chuyển, nhập xuất, đối soát IMEI.
- **Permission / Auth Guards** (`ecom-admin`, `core`): `AdminAuthGuard`, `@Restrict`, `@Feature`.
- **Queue Consumer** `execute()` (`ecom-worker`, `ecom-market`): nhánh xử lý thành công và nhánh lỗi đưa vào DLQ/retry queue.

## 2. Trọng tâm Kiểm thử theo Loại (Test Focus by Type)

- **Consumer**: kiểm thử tính idempotency, cơ chế acquire/release lock trên Redis (`setIfNotExists`), lỗi -> DLQ (không nuốt lỗi).
- **Transaction**: kiểm thử compensation logic hoặc rollback khi có 1 document ghi lỗi.
- **Permission**: kiểm thử endpoint bị từ chối truy cập 403 khi thiếu quyền.
- **Diff/Version Subscriber**: kiểm thử `isDuplicateOfLastVersion` hoạt động đúng để bỏ qua cập nhật trùng lặp (Tránh Anti-pattern #31).

## 3. Khung Kiểm thử theo Từng Repo (Test Tooling by Repo)

- **Backend (`core`, `ecom-*`)**: Sử dụng **Jest** (`pnpm test` / `npm test`).
- **Admin Portal (`ecom-admin`)**: Sử dụng Jasmine/Karma hoặc Jest cho Angular 19 (`pnpm test`).
- **Storefront & WMS Web (`ecom-*-web`)**: Sử dụng **Jest** (`npm test` / `yarn test`).
- **Modern Web (`cnow-web`)**: Sử dụng **Vitest** (`pnpm run test`).

## 4. Bàn giao (Handoff)

- Bằng chứng xác thực trong bàn giao phải nêu rõ test nào đã chạy. Nếu thuộc phân đoạn quan trọng mà bỏ qua test, **phải nêu lý do rõ ràng**.
