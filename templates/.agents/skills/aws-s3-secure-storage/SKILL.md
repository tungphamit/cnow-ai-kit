---
name: aws-s3-secure-storage
description: "Sử dụng cho luồng tải lên/tải xuống tệp an toàn với AWS S3, vòng đời của signed/presigned URL, multipart streaming upload cho file lớn (>50MB), và các abstraction lưu trữ trên các dịch vụ của Cnow (core, ecom-worker, ecom-finance, ecom-ecommerce)."
---

# Lưu trữ An toàn AWS S3 (AWS S3 Secure Storage)
_Last updated: 2026-08-27 (v2 — Tiêu chuẩn AWS S3 Pico)_

## Khi nào cần sử dụng
- Triển khai luồng upload/download cho các báo cáo, tài liệu đính kèm, dữ liệu export Excel/CSV.
- Thắt chặt bảo mật liên kết tải báo cáo (áp dụng mô hình presigned URL có thời hạn).
- Làm việc với tính năng xuất báo cáo của `ecom-worker`, `ecom-finance` hoặc bất kỳ tính năng lưu trữ tệp nào dùng S3.

## Vị trí Abstraction Cốt lõi (Core Abstraction Location)
Dịch vụ S3 Streaming Upload và Storage dùng chung nằm trong thư mục `core` (`src/shared/services/s3.service.ts` hoặc tương đương) — không triển khai lại ở từng service riêng lẻ.
Import dịch vụ này thông qua `core` trong từng consumer `ecom-*` có nhu cầu sử dụng.

## Quy trình làm việc (Workflow)
1. **Tải lên (Upload)**: Sử dụng multipart streaming upload cho các tệp có dung lượng >50MB — không bao giờ ghi đè toàn bộ dữ liệu (buffer) vào bộ nhớ RAM.
2. **Lưu trữ (Store)**: Chỉ lưu trữ S3 object key và metadata — không bao giờ để lộ URL thô của bucket trong API.
3. **Tải xuống (Download)**: Tạo presigned URL có thời gian hết hạn ngắn khi có yêu cầu (thời gian hết hạn từ 5–15 phút).
4. **Kiểm tra Quyền (Auth check)**: Xác thực quyền sở hữu của người dùng hoặc đặc quyền admin (`@Restrict`) **trước khi** tạo presigned URL.
5. **Làm mới (Refresh)**: Tự động tạo lại presigned URL theo yêu cầu nếu liên kết cũ đã hết hạn — kiểm tra thời gian hết hạn trước khi trả về.
6. **Phương án dự phòng (Fallback)**: Xử lý nhẹ nhàng khi không cấu hình storage (ví dụ: môi trường local dev không cấu hình S3).

## Các Biến Môi trường Bắt buộc (Required Environment Variables)
```
AWS_BUCKET=<tên-bucket>
AWS_REGION=<vùng-s3>
AWS_ACCESS_KEY_ID=<key-truy-cap>
AWS_SECRET_ACCESS_KEY=<secret-key>
```

## Quy tắc Bảo mật (Security Rules)
- **Không bao giờ**: Trả về URL S3 công khai tĩnh hoặc đường dẫn thô `s3://` trong phản hồi API.
- **Không bao giờ**: Cho phép client upload trực tiếp lên S3 mà không có signed upload URL.
- **Luôn luôn**: Kiểm tra quyền sở hữu/admin trước khi trả về URL tải xuống.
- **Luôn luôn**: Giữ thời gian sống (TTL) của signed URL ở mức ngắn (tối đa 15 phút cho các báo cáo nhạy cảm).

## Các lệnh nhanh (Quick Commands)
```bash
rg -n "S3|StorageService|presigned|signed|upload|download|bucket" src
pnpm run build
```
