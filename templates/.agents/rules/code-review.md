---
trigger: model_decision
description: "Quy trình Code Review 5 chiều, cổng Fresh-Context Reviewer bắt buộc và Regression Guard."
---

# Code Review Rule — Quy Tắc Tự Động Đánh Giá Mã Nguồn 5 Chiều

_Last updated: 2026-12-24 (v3.3 — Pre-Push Code Review Gate, Zero Cross-Repository Injection & User-Reported Regression Guard)_

Bắt buộc mọi AI coding agent tự rà soát diff theo 5 chiều + User-Reported Regression Guard trước khi đề xuất `git commit`, `git push` hoặc bàn giao.

## 1. Danh Sách Kiểm Tra 5 Chiều Bắt Buộc
- **A. Bảo mật (Security)**: Guard xác thực & phân quyền trên endpoint quản trị; xác thực đầu vào/ID; redact mật khẩu/token/PII khỏi log; verify HMAC/chữ ký webhook trên raw body; không hardcode secret.
- **B. Hiệu năng (Performance)**: Không N+1 query; đọc nhẹ (`.lean()` / projection); không unanchored RegExp gây full scan; batching & rate-limit khi gọi API ngoài; không phình hydration payload hoặc render loop ở Frontend.
- **C. Độ tin cậy (Reliability)**: Consumer/async job bọc `try/catch` + DLQ/retry có kiểm soát; cấm `.forEach(async ...)`; **cấm Repository inject Repository khác** (mọi điều phối đa repository đặt ở tầng Service hoặc qua event); ưu tiên repository wrapper lọc soft-delete thay vì raw `.model.find()` và cập nhật `updatedAt` khi `bulkWrite`; atomic DB update / transaction / compensation cho tác vụ tài chính & bộ đếm; `Promise.allSettled` cho batch độc lập; distributed lock release trong `finally`; không dùng chung durable queue cho broadcast cache invalidation.
- **D. Type Safety & Logic**: Cấm `any` mới; optional chaining an toàn; xử lý đúng kiểu dữ liệu thời gian/ID/boolean query; route tĩnh khai báo trước route `:id`.
- **E. Clean Code & Comment Hygiene**: Minimal File Footprint (không tự ý tách file ngoài yêu cầu); mặc định không comment code hiển nhiên; chỉ comment ngắn gọn nêu *Tại sao* (bất biến/bẫy hạ tầng dài hạn); xóa sạch comment rác, nhãn phiên chat tạm và code chết.
- **F. Cổng Chống Tái Diễn Lỗi Đã Được Người Dùng Báo (`User-Reported Regression Guard` — BẮT BUỘC)**: Trước mọi `git push`, kiểm tra cứng và đánh **Critical** nếu tái diễn: (1) Repository inject Repository khác; (2) gọi thẳng `.model.find()` bỏ qua bộ lọc soft-delete hoặc thiếu `updatedAt` trong `bulkWrite`; (3) thêm key i18n JSON nối cuối file hoặc re-sort đụng key cũ thay vì chèn đúng vị trí A–Z; (4) khởi tạo mặc định `= 0` cho input số cần người dùng tự nhập hoặc lệch quy tắc validate giữa UI Form và luồng Import; (5) bỏ sót lệnh lint/strict typecheck bắt buộc trên file thay đổi; (6) tạo MR/PR golive 0-diff chưa kiểm tra 3-dot diff.

## 2. Phân Loại Phát Hiện & Quy Trình
1. **Cổng Fresh-Context `code-reviewer` Bắt Buộc**: Lấy `git diff` + full commit messages. Khi thay đổi chạm **$\ge 2$ repo/package**, **$\ge 5$ file**, **$\ge 150$ dòng diff**, hoặc chạm **đường găng** (Thanh toán/Tài chính, Tồn kho, Đơn hàng, Auth/RBAC, Queue Consumer, Shared Schema/DTO, Migration), **BẮT BUỘC khởi chạy subagent `code-reviewer` trong fresh context window** kèm trực tiếp `git diff`, plan/spec và các file chuẩn của repo (chỉ miễn cho sửa nhỏ $\le 3$ file, $< 50$ dòng không chạm đường găng).
2. Phân loại lỗi: **lỗi cơ học (mechanical)** ưu tiên chuyển thành kiểm tra tự động (`lint`/`typecheck`/`test`/script `c7`) thay vì nhồi thêm chữ vào rule; **phán đoán (judgement)** đưa vào review checklist.
3. Sửa mọi lỗi phát hiện được, chạy lại toàn bộ lệnh `build` + `typecheck` + `lint` + `test` của dự án (xem `.agents/workspace/workspace-profile.md`) đạt Exit 0 rồi mới đề xuất bàn giao/commit.
