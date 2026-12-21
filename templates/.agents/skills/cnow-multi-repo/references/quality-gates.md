# Cổng Kiểm soát Chất lượng Cnow (Cnow Quality Gates)

_Last updated: 2026-11-14 (v3 — Cổng Kiểm Soát Chất Lượng Toàn Diện 20 Repositories Cnow)_

Trước khi yêu cầu review hoặc merge code, mọi thay đổi phải vượt qua 5 cổng kiểm soát chất lượng sau:

## Cổng 1: Kiểm soát Hợp đồng & Type Safety
- [ ] Không có lỗi TypeScript khi build (`tsc --noEmit` hoặc `nest build`).
- [ ] Không giới thiệu kiểu `any` mới (tối đa 10 `any` trên toàn repo).
- [ ] Shared DTO trong `core` đồng bộ 100% với các producer và consumer.
- [ ] Các DTO API có đầy đủ decorators xác thực từ `class-validator`.

## Cổng 2: Kiểm soát Hiệu năng & Cơ sở dữ liệu (Mongoose 7)
- [ ] 100% các truy vấn đọc sử dụng `.lean()`.
- [ ] Không có RegExp không neo (`new RegExp(x, 'i')`); phải dùng `^` hoặc Text Index.
- [ ] Phân trang đầy đủ (mặc định limit <= 200).
- [ ] Bọc try/catch đầy đủ cho consumer và giải phóng Redis lock trong `finally`.
- [ ] Không có vòng lặp N+1 queries; gom nhóm bằng `$in` hoặc Map lookups.

## Cổng 3: Kiểm soát Bảo mật, Phân quyền & Tài chính
- [ ] Mọi endpoint admin có đủ `@Feature` và `@Restrict([Perm.*])`.
- [ ] CORS không dùng `origin: true`; luôn dùng whitelist qua `ALLOWED_ORIGINS`.
- [ ] Webhook sàn TMĐT có kiểm tra chữ ký HMAC (không bao giờ comment out).
- [ ] Không log thông tin nhạy cảm (token, mật khẩu, thẻ ngân hàng) qua `console.log`.
- [ ] Hoạt động thanh toán/hoàn tiền và xuất hóa đơn bắt buộc có `idempotencyKey`.
- [ ] Hóa đơn điện tử chỉ coi là thành công khi `is_success = 1` và có `macqt`.

## Cổng 4: Kiểm soát UI & Trải nghiệm Người dùng
- [ ] Không hardcode chuỗi text tĩnh (100% qua `TranslateService` trên cả `vi.json` và `en.json`).
- [ ] Responsive theo chuẩn Mobile-First (Tailwind CSS v3).
- [ ] Có ảnh preview mockup được nhúng trong plan đối với các task revamp giao diện.
- [ ] Form Drawer: Sử dụng lưới Ant Design (`<div nz-row [nzGutter]="[10, 10]">`) và Footer qua `<ng-template #drawerFooter>`.

## Cổng 5: Kiểm soát Build & Bàn giao
- [ ] Chạy lệnh build thành công trên tất cả các repo bị ảnh hưởng (`pnpm run build`, `npm run build`, hoặc `nest build`).
- [ ] Không tự ý commit/push nếu người dùng chưa đồng ý rõ ràng.
- [ ] Tuân thủ quy tắc tạo nhánh: checkout từ `pico` và kèm mã ticket Jira (`feat/tungpt/<jira>` / `fix/tungpt/<jira>`).
