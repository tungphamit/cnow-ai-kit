---
name: execute-plan
description: "Thực thi kế hoạch tuần tự (Single-Flow), bảo vệ nhánh production pico/nk/main, kèm 2 cổng kiểm duyệt (Spec Compliance & Code Quality) và chạy Closing Checks trước khi bàn giao."
upstream_source: "obra/superpowers@v7.1.0 (executing-plans + subagent-driven-development)"
version: "7.1.0-cnow"
---

# Execute Implementation Plan (Cnow Edition — v7.1.0)

_Last updated: 2026-12-21 (v7.1.0-cnow — Adapted from obra/superpowers@v7.1.0)_

## 1. Hàng rào Bảo vệ Nhánh Production (Cải tiến v7.1.0)
- Trước khi sửa file đầu tiên, kiểm tra nhánh hiện tại (`git rev-parse --abbrev-ref HEAD`).
- Nếu đang đứng trực tiếp trên **`pico`**, **`nk`**, hoặc **`main`**, **DỪNG LẠI** và đề nghị tách nhánh/worktree mới (`feat/IO-XXXX-...`) trừ khi người dùng cho phép tường minh.

## 2. Quy trình Thực thi Tuần tự Kỷ luật (Single-Flow)
1. **Nạp đủ Mục tiêu & Ràng buộc Toàn cục**: Mỗi task đều kế thừa Global Constraints ở đầu plan (không chỉ đọc riêng đoạn task đó).
2. **Thực thi từng task một**: Giữ *Minimal File Footprint*, không tự ý tách nhỏ service/component hiện hữu.
3. **2 Cổng kiểm duyệt sau mỗi cột mốc**:
   - *Spec Compliance*: Khớp 100% `AC-xx` và thiết kế đã duyệt, không thừa không thiếu.
   - *Code Quality*: Đối chiếu 5 chiều `code-review.md` (Bảo mật, Hiệu năng, Độ tin cậy, TypeScript, Clean Code).
4. **Chạy Closing Checks trước Final Review**: Chạy đầy đủ build/lint/test ở cuối plan; ghi rõ exit status và mọi rủi ro tồn dư (*deferred findings*) vào báo cáo bàn giao để chuyển sang `finish-branch`.
