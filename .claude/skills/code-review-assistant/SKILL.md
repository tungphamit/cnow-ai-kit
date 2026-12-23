---
name: code-review-assistant
description: Cẩm nang toàn diện về quy trình Code Review 360 độ trong Cnow, bao gồm tự rà soát diff theo 5 chiều kỹ thuật (Bảo mật, Hiệu năng, Độ tin cậy, TypeScript, Quy chuẩn code), xuất báo cáo walkthrough.md, quy trình yêu cầu review (Requesting) và quy tắc tiếp nhận phản biện kỹ thuật (Receiving) trước khi commit.
---

# Trợ Lý Rà Soát Mã Nguồn Toàn Diện (360° Code Review Assistant)

_Last updated: 2026-11-14 (v6 — Chuẩn Hóa Cổng Clean Code Comment Hygiene Chống Comment Rác & Nhãn Tạm Thời)_

Kỹ năng này hướng dẫn AI Agent thực hiện một quy trình review code tự động, có hệ thống và nghiêm ngặt cho bất kỳ thay đổi nào trước khi tạo commit hoặc đề xuất bàn giao.

---

## 1. Quy Trình 3 Bước Rà Soát Mã Nguồn (Self-Review Flow)

### Bước 1: Trích xuất Git Diff & Đối chiếu Experience Library (`.agents/library/`)
```bash
git diff --cached   # Nếu đã git add
git diff            # Nếu chưa add
```
- Tra cứu `.agents/library/<domain>/INDEX.md` của miền nghiệp vụ liên quan để đảm bảo code thay đổi không vi phạm các bài học thực nghiệm (`cue` / `lesson`) đã được ghi nhận.

### Bước 2: Rà Soát 5 Chiều Kỹ Thuật Bắt Buộc
Đối chiếu từng dòng code thay đổi với 5 khía cạnh cốt lõi:
1. **Bảo mật (Security)**:
   - Các endpoint admin đã có `@Feature`, `AdminAuthGuard`, và `@Restrict([Perm.*])` chưa?
   - Input DTO đã có đầy đủ class-validator decorators chưa?
   - Webhook sàn có HMAC verification không? URL download có dùng S3 Presigned URL không?
2. **Hiệu năng (Performance)**:
   - Truy vấn đọc Mongoose 7 đã có `.lean()` 100% chưa?
   - Tìm kiếm Regex có neo `^` đầu chuỗi không? (Cấm `new RegExp(val, 'i')` gây `COLLSCAN`).
   - Có vòng lặp N² hoặc gọi DB trong vòng lặp `for` không? (Bắt buộc dùng Map/Key-map hoặc `$in`).
3. **Độ tin cậy (Reliability)**:
   - Consumer `execute()` có bọc trong `try/catch` không? Có bị nuốt lỗi (swallow) âm thầm không?
   - Thao tác đột biến nhiều document có compensation logic hoặc thứ tự ghi an toàn không?
   - Khóa Redis `SET NX PX` có luôn release trong `finally` không?
   - Có dùng `Promise.allSettled` cho các tác vụ độc lập không?
4. **Kiểu dữ liệu & TypeScript (Type Safety)**:
   - Có đưa kiểu `any` mới vào không? (Hạn mức: code mới cấm `any`).
   - Thuộc tính lồng nhau có dùng optional chaining `?.` an toàn không?
   - Có kết hợp thừa thãi `'literal' | string` không?
5. **Tiêu chuẩn Code (Standards & DRY)**:
   - Đặt tên file/thư mục chuẩn `kebab-case`.
   - **Minimal File Footprint**: Sửa gọn trong file/service hiện hữu, không tự ý đẻ thêm file hay tách sub-service không cần thiết.
   - **Clean Code Comment Hygiene**: Mặc định không comment khi code đã tự mô tả; kiểm toán diff xóa ngay comment diễn giải lại `if/else`, JSDoc lặp nhánh lệnh, nhãn tạm (`Q2`, `G1`, `như trước golive`, mã Jira rời), comment đánh dấu bước/UI/test và code chết; comment giữ lại 100% Tiếng Việt nêu bất biến/bẫy dài hạn (linh động `//` cho 1 dòng ngắn, `/** ... */` cho comment dài nhiều dòng). Commit message 100% Tiếng Anh.

### Bước 3: Lập Báo Cáo Code Review (Đưa vào `walkthrough.md`)
```markdown
### 🔍 Code Review Report (5 Chiều)
* **Bảo mật**: [Đạt / Cảnh báo và cách xử lý]
* **Hiệu năng**: [Đạt / Cảnh báo và cách xử lý]
* **Độ tin cậy**: [Đạt / Cảnh báo và cách xử lý]
* **TypeScript & Type Safety**: [Đạt / Cảnh báo và cách xử lý]
* **Tiêu chuẩn Code**: [Đạt / Cảnh báo và cách xử lý]
```

---

## 2. Các Anti-patterns Bắt Buộc Dừng Lại & Sửa Ngay

1. **Nuốt lỗi trong Consumer**:
   ```typescript
   // ❌ SAI: Nuốt lỗi, message mất âm thầm
   try { await process(msg); } catch (e) { this.logger.error(e); }

   // ✅ ĐÚNG: Ném lỗi để RabbitMQ retry hoặc đưa vào DLQ
   try { await process(msg); } catch (e) {
     this.logger.error(`Error: ${e.message}`);
     throw e;
   }
   ```
2. **Thiếu Neo trong RegExp**:
   ```typescript
   // ❌ SAI: COLLSCAN trên MongoDB
   const regex = new RegExp(query, 'i');

   // ✅ ĐÚNG: Prefix index
   const regex = new RegExp('^' + escapeRegex(query), 'i');
   ```
3. **Duplicate Dependencies & Unnecessary File Sprawl**:
   - Cấm inject trùng một repository dưới hai tên alias khác nhau; tránh tự ý tách nhiều file/sub-service thừa làm phình PR khi sửa tính năng hoặc fix bug.
4. **Comment Rác & Ghi Chú Ngắn Hạn (Clean Code Violation)**:
   ```typescript
   // ❌ SAI: Nhãn phiên chat tạm thời (Q2, G1), nhắc lại code hoặc đánh dấu bước
   // 2b. Nếu không có cấu hình thì giữ nguyên như trước golive (G1)
   if (!hasProgram) return baseConfig;

   // ✅ ĐÚNG (ngắn 1 dòng dùng //): Nêu đúng bẫy/điểm đồng bộ chéo repo
   // Giữ đồng bộ với INSTALLMENT_PACKAGE_DEFAULT_MIN_AMOUNT bên Backend
   const MIN_AMOUNT = 3000000;

   /**
    * ✅ ĐÚNG (dài nhiều dòng dùng /** ... */): Nêu bất biến & hệ quả dài hạn bằng thì hiện tại vĩnh cửu.
    * Chương trình chỉ ghi đè đúng phương thức nó khai báo; giữ fallback toàn phần sẽ vô tình khóa QR/thẻ.
    */
   if (!hasProgram) return baseConfig;
   ```

---

## 3. Quy Tắc Tiếp Nhận Phản Hồi Code Review (Receiving Review Protocol)

Khi nhận phản hồi code review từ người dùng hoặc hệ thống:
1. **Xác thực trước khi sửa (Verify before implementing)**: Đọc kỹ phản hồi, đối chiếu với code thực tế, không đồng ý mù quáng.
2. **Cấm đồng ý hình thức (No performative agreement)**:
   - ❌ Tuyệt đối KHÔNG nói: "You're absolutely right!", "Great point!", "Let me implement that now".
   - ✅ THAY VÀO ĐÓ: Diễn giải lại yêu cầu kỹ thuật, hỏi làm rõ nếu có điểm mơ hồ, hoặc phản biện có cơ sở kỹ thuật vững chắc nếu phát hiện mâu thuẫn kiến trúc.
3. **Thực thi tuần tự**: Sửa từng hạng mục một, chạy lệnh build/test kiểm chứng trước khi chuyển sang mục tiếp theo.
