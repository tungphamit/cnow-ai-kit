# Code Review Rule — Quy Tắc Tự Động Đánh Giá Mã Nguồn 5 Chiều

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic 5-Dimension Code Review & Mechanical vs Judgement Classification)_

Bắt buộc mọi AI coding agent tự rà soát diff theo 5 chiều trước khi đề xuất `git commit` hoặc bàn giao.

## 1. Danh Sách Kiểm Tra 5 Chiều Bắt Buộc
- **A. Bảo mật (Security)**: Guard xác thực & phân quyền trên endpoint quản trị; xác thực đầu vào/ID; redact mật khẩu/token/PII khỏi log; verify HMAC/chữ ký webhook trên raw body; không hardcode secret.
- **B. Hiệu năng (Performance)**: Không N+1 query; đọc nhẹ (`.lean()` / projection); không unanchored RegExp gây full scan; batching & rate-limit khi gọi API ngoài; không phình hydration payload hoặc render loop ở Frontend.
- **C. Độ tin cậy (Reliability)**: Consumer/async job bọc `try/catch` + DLQ/retry có kiểm soát; cấm `.forEach(async ...)`; atomic DB update / transaction / compensation cho tác vụ tài chính & bộ đếm; `Promise.allSettled` cho batch độc lập; distributed lock release trong `finally`; không dùng chung durable queue cho broadcast cache invalidation.
- **D. Type Safety & Logic**: Cấm `any` mới; optional chaining an toàn; xử lý đúng kiểu dữ liệu thời gian/ID/boolean query; route tĩnh khai báo trước route `:id`.
- **E. Clean Code & Comment Hygiene**: Minimal File Footprint (không tự ý tách file ngoài yêu cầu); mặc định không comment code hiển nhiên; chỉ comment ngắn gọn nêu *Tại sao* (bất biến/bẫy hạ tầng dài hạn); xóa sạch comment rác, nhãn phiên chat tạm và code chết.

## 2. Phân Loại Phát Hiện & Quy Trình
1. Lấy `git diff` + full commit messages; nếu gọi subagent `code-reviewer`, khởi chạy trong **fresh context window** kèm trực tiếp các file chuẩn của repo.
2. Phân loại lỗi: **lỗi cơ học (mechanical)** ưu tiên chuyển thành kiểm tra tự động (`lint`/`typecheck`/`test`/script `c7`) thay vì nhồi thêm chữ vào rule; **phán đoán (judgement)** đưa vào review checklist.
3. Sửa mọi lỗi phát hiện được, chạy lại toàn bộ lệnh `build` + `typecheck` + `lint` + `test` của dự án (xem `.agents/workspace/workspace-profile.md`) đạt Exit 0 rồi mới đề xuất bàn giao/commit.
