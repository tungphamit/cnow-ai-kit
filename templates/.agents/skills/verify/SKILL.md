---
name: verify
description: "Xác thực bằng chứng biên dịch, typecheck, lint và test thực tế sau lần sửa cuối cùng (Iron Law of Verification) trước khi báo hoàn thành."
---

# Verification Before Completion (The Iron Law)

Kích hoạt **trước mọi tuyên bố** rằng tính năng đã xong, bug đã sửa hoặc test đã pass.

## Quy Trình 3 Bước Bắt Buộc
1. **Xác định đúng lệnh kiểm chứng**: Đọc `.agents/workspace/workspace-profile.md` hoặc manifest (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`) để lấy đúng lệnh `build`, `typecheck`, `lint`, `test` của từng repo bị ảnh hưởng.
2. **Chạy thật sau lần chỉnh sửa cuối cùng**: Thực thi lệnh trực tiếp, xác nhận exit code `0` và đọc đầy đủ output (không đoán từ lần chạy cũ trước khi sửa).
3. **Báo cáo kèm bằng chứng**: Nêu rõ lệnh đã chạy, số test pass/fail, các cảnh báo còn lại (nếu có) và trạng thái `git status` — **không tự ý commit/push**.

## Red Flags — Chống AI Lách Luật (Anti-Rationalization)
| Lý do AI hay tự viện cớ | Thực tế bắt buộc |
| :--- | :--- |
| *"Mình chỉ sửa 1 dòng nhỏ, chắc chắn build vẫn pass"* | Lỗi typo/type/import xảy ra nhiều nhất ở sửa nhỏ phút chót. **Bắt buộc chạy lại.** |
| *"Lần chạy trước đã xanh rồi"* | Bằng chứng cũ mất hiệu lực ngay khi có thêm bất kỳ edit nào sau đó. |
| *"Nên hoạt động / có vẻ đã sửa xong"* | Cấm tuyên bố phỏng đoán; chỉ báo hoàn thành khi có output thực tế exit `0`. |
