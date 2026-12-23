---
name: database-indexing-optimization
description: "Hướng dẫn thiết kế schema, tối ưu hóa chỉ mục (Indexing), truy vấn đọc nhẹ, phân trang keyset và migration an toàn không downtime cho cả NoSQL (MongoDB) lẫn SQL (PostgreSQL/MySQL)."
---

# Database & Indexing Optimization (Global Technical Skill)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Database Performance & Safe Migration)_

## 1. Nguyên Tắc Truy Vấn & Chỉ Mục
- **Đọc nhẹ (Read-Only Lean & Projection)**: Mọi truy vấn chỉ đọc chỉ chọn đúng các trường cần dùng (`select` / projection), dùng chế độ trả plain object (`.lean()` với Mongoose/ODM) để giảm tiêu thụ RAM và CPU.
- **Diệt N+1 Query**: Tuyệt đối không truy vấn DB bên trong vòng lặp; gom danh sách khóa và lấy một lần bằng `$in` / `WHERE id IN (...)` rồi ánh xạ bằng `Map`.
- **Chống Full Scan (`COLLSCAN` / `Seq Scan`)**:
  - Cấm dùng regex không neo đầu (`.*keyword.*`) trên collection/bảng lớn; dùng prefix regex `^keyword`, trigram index, full-text index hoặc search engine.
  - Tạo compound index theo quy tắc ESR (**Equality $\rightarrow$ Sort $\rightarrow$ Range**), luôn tạo chỉ mục không chặn ghi (`{ background: true }` / `CREATE INDEX CONCURRENTLY`).
  - Lọc ở bước đầu tiên (`$match` / `WHERE`) trước khi `$unwind`, `JOIN` hoặc `$sort`.

## 2. Phân Trang, Kiểu Dữ Liệu & Migration Zero-Downtime
- **Keyset Pagination cho tập dữ liệu lớn**: Thay `skip/OFFSET` sâu bằng cursor `(createdAt, id)` với `.sort({ createdAt: 1, id: 1 })` để duy trì tốc độ $O(1)$ ổn định qua hàng trăm nghìn bản ghi.
- **Nhất quán kiểu dữ liệu**: Kiểm tra schema thực tế để lọc đúng kiểu (Unix timestamp `Number` vs `Date`, `ObjectId`/`UUID` vs `string`); dùng `$and` rõ ràng khi ghép nhiều nhánh `$or` để không ghi đè key query.
- **Migration Tương Thích Ngược (Expand-Contract)**:
  - Khi đổi hoặc mở rộng trường dữ liệu (ví dụ từ 1 trường đơn sang mảng), áp dụng **Dual-Field Compatible Contract**: ghi đồng thời trường mới và mirror trường cũ, đọc ưu tiên trường mới kèm fallback trường cũ, chỉ gỡ trường cũ sau khi 100% consumer đã nâng cấp.
  - Luôn kiểm tra execution plan (`explain()`) trước và sau khi tối ưu truy vấn chậm.
