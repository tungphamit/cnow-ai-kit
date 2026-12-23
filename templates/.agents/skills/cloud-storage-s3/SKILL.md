---
name: cloud-storage-s3
description: "Kỹ thuật tải lên/tải xuống tệp an toàn trên Object Storage (AWS S3, GCS, MinIO): Presigned URL ngắn hạn, Multipart Streaming cho file lớn (>50MB), cô lập bucket và kiểm tra bảo mật tệp."
---

# Cloud Object Storage & S3 Engineering (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Secure Object Storage Patterns)_

## 1. Bảo Mật & Cô Lập Lưu Trữ
- Tách riêng bucket/prefix cho tệp công khai (ảnh sản phẩm, tài nguyên web) và tệp nhạy cảm (hóa đơn, chứng từ, báo cáo xuất Excel, tài liệu cá nhân).
- Tệp nhạy cảm không bao giờ cấp quyền `public-read`; sử dụng **Presigned URL** có TTL ngắn (5–15 phút) sinh sau khi đã xác thực quyền RBAC của người yêu cầu.
- Kiểm tra nghiêm ngặt MIME type thực tế (magic bytes khi cần), phần mở rộng cho phép và giới hạn dung lượng trước khi lưu; chuẩn hóa tên tệp (UUID/timestamp + sanitize) để chống path traversal.

## 2. Xử Lý Tệp Dung Lượng Lớn (>50MB)
- Tuyệt đối không đọc toàn bộ tệp lớn vào RAM (`Buffer.concat` dễ gây OOM pod).
- Dùng **Multipart Streaming Upload** (tạo stream từ DB cursor/Excel writer đẩy trực tiếp lên S3/GCS theo từng part 5–10MB) và hỗ trợ hủy multipart upload trong khối `catch` để tránh rác storage.
- Với luồng xuất báo cáo lớn, chạy ở worker nền, lưu tệp lên storage rồi trả link tải hoặc gửi thông báo khi hoàn tất.
