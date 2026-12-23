---
trigger: always_on
---

# Code Review Rule — Quy tắc Tự động Đánh giá Mã nguồn Trước khi Commit

_Last updated: 2026-12-15 (v4 — Bổ Sung Cổng ESLint Cho File Thay Đổi Trên ecom-admin Trong Bước Xác Thực)_

Quy tắc này bắt buộc tất cả các AI coding agents (Gemini, Claude, Antigravity, v.v.) hoạt động trong không gian làm việc Cnow phải thực hiện quy trình tự đánh giá và review mã nguồn trước khi tạo commit hoặc đẩy code lên remote repository.

---

## 1. Nguyên Tắc Cốt Lõi
*   **Không commit mù quáng**: AI tuyệt đối không được thực hiện lệnh `git commit` hoặc đề xuất commit khi chưa tự rà soát và đánh giá các thay đổi mã nguồn.
*   **Kiểm soát chất lượng đa chiều**: Quá trình tự review phải đảm bảo ít nhất 5 khía cạnh: Bảo mật, Hiệu năng, Độ tin cậy, Logic nghiệp vụ và Kiểu dữ liệu.
*   **Phản hồi rõ ràng**: Phát hiện lỗi trong code phải được nêu rõ và sửa đổi trước khi hỏi ý kiến người dùng về việc commit.

---

## 2. Danh Sách Kiểm Tra Khi Review (Mandatory Checklist)

Trước khi commit, AI Agent phải đối chiếu code thay đổi với các tiêu chuẩn sau:

### 🔒 A. Bảo mật (Security)
*   **Authentication & Authorization**: Các endpoint admin mới/sửa đổi đã được bảo vệ bằng `@Restrict([Perm.*])`, `@Feature` và `AdminAuthGuard` chưa?
*   **IP parsing & Validation**: Việc phân tích địa chỉ IP hoặc dữ liệu đầu vào đã an toàn chưa? Có nguy cơ crash do thiếu kiểm tra kiểu dữ liệu hoặc regex lỗi không?
*   **Data Masking**: Có ghi log dữ liệu nhạy cảm (mật khẩu, token, thông tin thẻ ngân hàng) ra console hoặc file log không?
*   **HMAC Validation**: Các webhook nhận từ bên thứ ba (Shopee, Lazada, TikTok, Tiki, GHTK, v.v.) có thực hiện xác thực chữ ký HMAC đầy đủ không?

### ⚡ B. Hiệu năng (Performance)
*   **Mongoose read-only queries**: Các câu lệnh đọc dữ liệu đã sử dụng `.lean()` chưa?
*   **MongoDB Queries**: Các tìm kiếm có sử dụng unanchored RegExp (`/pattern/gi`) gây sập hiệu năng không? (Bắt buộc dùng prefix `/^pattern/` hoặc Text Index).
*   **Batching & Rate Limit**: Các xử lý gọi API bên thứ ba hàng loạt hoặc đồng bộ dữ liệu lớn đã được chia nhóm nhỏ (batching) và thêm delay chưa?
*   **N+1 Queries**: Các vòng lặp có gọi DB liên tục không? Có thể tối ưu bằng Map/Reduce hoặc `$in` query không?

### 🛡️ C. Độ tin cậy (Reliability)
*   **Error Handling**: Các consumer `execute()` hoặc xử lý background job đã được bọc trong block `try/catch` chưa? Có bị nuốt lỗi (swallow) một cách âm thầm không?
*   **Transactions**: Các nghiệp vụ tài chính, kho bãi (trừ/cộng tồn kho, ví tiền, thanh toán) thay đổi nhiều collection đã được bọc trong MongoDB Transaction hoặc compensation logic chưa?
*   **Asynchronous Handling**: Đã dùng `Promise.allSettled` thay thế cho `Promise.all` đối với các tác vụ song song độc lập chưa?
*   **Distributed Lock**: Các luồng tạo đơn hàng, tạo thanh toán, xuất báo cáo đã áp dụng khóa phân tán (Distributed Lock) qua Redis để tránh race condition chưa?

### 📐 D. Kiểu dữ liệu & TypeScript (Type Safety)
*   **No `any`**: Code mới có đưa biến `any` nào vào không? Hãy sử dụng interface/type rõ ràng.
*   **Optional Chaining**: Việc truy cập các thuộc tính lồng nhau (như địa chỉ, thông tin chi tiết đơn) đã dùng optional chaining `?.` an toàn chưa?
*   **DTO Validation**: Các API DTO đã được định nghĩa đầy đủ decorators validation (`class-validator`) chưa?

### 📝 E. Clean Code & Chất lượng Comment (Comment Hygiene)
*   **Silence by Default**: Không thêm comment diễn giải lại code (`if/else`, JSDoc lặp lại các bước bên dưới), nhắc lại tên hàm/hằng số/DTO, đánh dấu bước/khối UI (`// Bước 1`, `{/* ... */}`), copy-paste nhiều chỗ hoặc thuyết minh từng bước hiển nhiên trong unit test `it(...)`.
*   **Giá trị Dài hạn (Timeless Value) & Cú pháp Linh động**: Xóa sạch ký hiệu phiên chat/ticket tạm thời (`(Q2)`, `(G1)`, `// IO-XXXX` rời rạc, `như trước khi golive`). Comment giữ lại phải viết 100% Tiếng Việt (thì hiện tại) nêu rõ bất biến nghiệp vụ, dị biệt đối tác/hạ tầng hoặc điểm đồng bộ liên repo — dùng `//` khi ngắn 1 dòng và `/** ... */` khi giải thích dài nhiều dòng (`.agents/rules/cnow-engineering-rules.md` §10).
*   **Zero Dead/Stale Comments**: Không để code chết dạng comment hay comment lệch với logic vừa sửa.

---

## 3. Quy Trình Thực Hiện
1.  **Bước 1 - Lấy mã nguồn thay đổi**: Sử dụng `git diff` đối với các file đã chỉnh sửa.
2.  **Bước 2 - Phân tích**: Đối chiếu chi tiết diff với Checklist ở mục 2.
3.  **Bước 3 - Báo cáo**: Ghi nhận kết quả review vào file `walkthrough.md` hoặc báo cáo trực tiếp trong câu trả lời cho người dùng.
4.  **Bước 4 - Khắc phục**: Tự động sửa các lỗi phát hiện được.
5.  **Bước 5 - Biên dịch & Lint**: Chạy `pnpm run build` / `npm run build` để kiểm tra TypeScript type check; riêng `ecom-admin` bắt buộc chạy thêm `npx eslint <các-file-ts-thay-đổi>` (0 errors) vì `ng build` không chạy ESLint.
6.  **Bước 6 - Xin ý kiến**: Chỉ khi build thành công và không còn lỗi nghiêm trọng, mới xin ý kiến người dùng để commit.
