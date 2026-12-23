---
name: mongodb-indexing-optimization
description: "Hướng dẫn tối ưu hóa chỉ mục MongoDB, loại bỏ RegExp không neo (COLLSCAN) và áp dụng .lean() an toàn với Mongoose 7 trong các dự án Cnow."
---

# Tối ưu hóa Chỉ mục & Truy vấn MongoDB (MongoDB Indexing & Mongoose 7 - Pico)

_Last updated: 2026-11-10 (v3 — Bổ Sung Quy Chuẩn Tìm Kiếm Đa Mã Chứng Từ `{ $in: RegExp[] }` Không Chạm `query.$or` & Cô Lập Khỏi `remakeQuery`)_

## 1. Khi nào cần sử dụng
- Khi viết hoặc sửa đổi các truy vấn Mongoose 7 trong `core` và `ecom-*`.
- Khi xử lý các API chậm hoặc tối ưu hóa hiệu năng cơ sở dữ liệu.
- Khi định nghĩa schema index hoặc compound index.

## 2. Loại bỏ RegExp không neo (COLLSCAN Trap)
- **Vấn đề**: `new RegExp(value, 'gi')` làm Mongoose/MongoDB quét toàn bộ collection (`COLLSCAN`), gây nghẽn CPU/RAM.
- **Giải pháp 1 (Khớp tiền tố)**:
  ```typescript
  import { escapeRegex } from '@internal/core';
  // ✅ An toàn, sử dụng được Index
  const query = { name: { $regex: '^' + escapeRegex(value), $options: 'i' } };
  ```
- **Giải pháp 2 (Text Index)**: Dùng cho tìm kiếm toàn văn:
  ```typescript
  schema.index({ name: 'text', description: 'text' });
  const query = { $text: { $search: value } };
  ```

## 3. Sử dụng `.lean()` An toàn trong Mongoose 7
- **Bắt buộc `.lean()`**: Thêm `.lean()` vào mọi truy vấn chỉ đọc.
  ```typescript
  const orders = await this.orderModel.find({ status: 'ACTIVE' }).lean();
  ```
- **Lưu ý Virtual Getters**: `.lean()` trả về plain JS object, không có virtual getter. Nếu client cần `id` dạng string, ánh xạ `id: item._id.toString()`.

## 4. Thiết lập Compound Index
- Thứ tự chuẩn: **Equality fields -> Sort fields -> Range fields**.
  ```typescript
  schema.index({ storeId: 1, status: 1, createdAt: -1 });
  ```

## 5. Cấm Đẩy `$or` Phụ Vào `BaseRepository.remakeQuery` Khi Có `textSearchFields` (`$text` — Anti-pattern #73)
- **Vấn đề**: `BaseRepository.remakeQuery` (`core/src/base.repository.ts`) tự sinh `{ $or: [{ $text: { $search } }, { name: /^.../ }] }` trong `query.$and`, đồng thời `BaseRepository.paginate` bọc `find()` trong `try/catch` trả về `PagingModel([], 0)`. Nếu repository con đẩy thêm bất kỳ `$or` nào khác vào `query.$and`, MongoDB chuẩn hóa DNF làm nhân đôi biểu thức `$text` qua nhiều nhánh và ném `MongoServerError 17007: Too many text expressions` (bị nuốt im lặng thành `0` kết quả).
- **Giải pháp (Luật De Morgan — Zero Extra `$or`)**:
  - Thay `$or: [{ mode: 'manual' }, { mode: null }]` bằng phủ định đơn: `{ mode: { $ne: 'auto' }, catId: null }`.
  - Thay `$or` kiểm tra tập hợp hợp lệ bằng `$nor`: `{ $nor: [{ mode: 'auto', catId: { $nin: catObjectIds } }] }` (luôn ép kiểu `MongoHelper.toObjectId` cho trường `SchemaTypes.ObjectId`).

## 6. Tìm Kiếm Đa Mã Chứng Từ Bằng `{ $in: RegExp[] }` Cấp Trường (Zero `$or` Collision — `ADR-0023`)
- **Vấn đề**:
  1. Gán danh sách mã vào `query.$or = codes.map(...)` sẽ ghi đè điều kiện lọc SĐT (`query.phone`) hoặc xung đột với `$text` của `fullTextSearch`.
  2. Gán `query.code = new RegExp(query.code, 'gi')` trước `super.paginate()` biến `"ORD1,ORD2"` thành 1 `RegExp` đơn (làm hỏng `multiValueFields`) và biến `{ $in: [...] }` thành `/[object Object]/gi`.
  3. Đặt biến đổi RegExp tiền tố vào `BaseRepository.remakeQuery()` sẽ làm `find({ code })` / `findOneAndUpdate({ code })` khớp nhầm bản ghi khác có cùng tiền tố.
- **Giải pháp chuẩn (`order-multi-code-filter.helper.ts`)**:
  - Gán trực tiếp lên từng trường: `{ $regex: RegExp }` (khi 1 mã) hoặc `{ $in: RegExp[] }` (khi $\ge 2$ mã, MongoDB hỗ trợ native index scan cho `RegExp` neo `^` bên trong `$in`).
  - Dùng `^${escapeRegexLiteral(code)}` (cờ `'i'`) cho mã tiền tố (`code`, `erpCode`, `parentCode`) và `^${escapeRegexLiteral(code)}([-_].*)?$` cho `refCode` có hậu tố tách đơn `-1`, `_CANCELLED`.
  - Khóa trần `MAX_MULTI_CODE_ITEMS = 200` và `MAX_SINGLE_CODE_LENGTH = 128`; chỉ gọi tại `paginate`, `getStatistic`, `getFinanceStatistic` và `ReportFilterService`.
  - Đảm bảo mọi trường lọc đa mã hoặc `$exists: true` (như `parentCode`) đều được khai báo `@Prop({ index: true, sparse: true })`.
