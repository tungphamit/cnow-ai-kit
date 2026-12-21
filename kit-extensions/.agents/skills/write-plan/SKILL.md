---
name: write-plan
description: "Lập kế hoạch triển khai chi tiết từng bước nhỏ (Bite-Sized Planning) tham chiếu theo đường dẫn file, gắn kết Harness² Experience Library và cổng kiểm chứng trước khi code."
upstream_source: "obra/superpowers@v7.1.0 (writing-plans)"
version: "7.1.0-cnow"
---

# Write Implementation Plan (Cnow Edition — v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Quy chuẩn Lập Kế hoạch (Cải tiến v7.1.0)
- **Tham chiếu file bằng đường dẫn tuyệt đối/tương đối, KHÔNG phụ thuộc số dòng cứng** (số dòng dễ bị lệch sau các bước sửa trước đó).
- **Để mở chế độ thực thi**: Không ép cứng subagent khi thực thi inline (Single-Flow) gọn và ít rủi ro hơn.
- **Định dạng Commit chuẩn Cnow**: Tuân thủ `<ID task> <type>: <description>` 100% Tiếng Anh (VD: `5818 fix: validate lucky wheel ticket expiry`), không copy cứng mẫu commit của dự án khác.

## 2. Cấu trúc Bắt buộc của `docs/plans/YYYY-MM-DD-<feature>.md` (hoặc `IO-XXXX-plan.md`)
1. **Mục tiêu & Ràng buộc Toàn cục (Global Constraints)**:
   - Repos bị ảnh hưởng theo lớp: `core` → Producer/Consumer `ecom-*` → `ecom-admin` / Storefronts.
   - Ràng buộc cứng: *Zero Cross-Domain Write*, `.lean()`, BSON `Number`, Redis Lock `finally`, Minimal File Footprint, không dùng `any`.
   - Bài học kế thừa từ `.agents/library/<domain>/INDEX.md`.
2. **Danh sách Bite-Sized Tasks (2–5 phút/task)**:
   - Mỗi task ghi rõ: *File chạm tới*, *Thay đổi cụ thể*, *Lệnh kiểm chứng (build/test)* và *Tiêu chí xong*.
3. **Closing Checks (Kiểm toán kết thúc trước Final Review)**:
   - Danh sách lệnh xác thực cuối cùng trên toàn bộ repos thay đổi + kiểm tra `code-review` 5 chiều.
