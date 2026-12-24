---
name: tdd
description: "Phát triển hướng kiểm thử TDD (Red-Green-Refactor, Vertical Slicing, Seam Agreement) kết hợp kiểm thử Unhappy Path & Concurrency."
---

# Test-Driven Development (TDD & Unhappy Path)

Kích hoạt khi triển khai logic nghiệp vụ mới, sửa bug hoặc viết/bổ sung bộ test.

## Quy Luật Sắt (The Iron Law)
- **Không viết code sản phẩm trước khi có test đỏ (failing test)** chứng minh hành vi còn thiếu hoặc bug đang tái hiện.
- **Vertical Slicing**: Mỗi chu kỳ `Red → Green → Refactor` đi xuyên 1 hành vi cụ thể thay vì viết hàng loạt test giả cùng lúc.

## Chu Trình Thực Thi
1. **Seam Agreement**: Chọn ranh giới kiểm thử ở public API / service / repository, tránh mock chi tiết nội bộ gây **mock drift** hoặc **tautological test** (xem `references/testing-anti-patterns.md`).
2. **Red**: Viết 1 test ngắn, chạy và xác nhận test **fail đúng lý do mong đợi**.
3. **Green**: Viết code tối thiểu để test pass.
4. **Unhappy Path & Edge Matrix**: Bổ sung test cho các nhánh rủi ro liên quan: input rỗng/biên, quyền `401`/`403`, sai chữ ký HMAC, duplicate webhook / race condition, timeout & release lock trong `finally`.
5. **Refactor**: Làm sạch code & test khi toàn bộ suite đang xanh.

## Red Flags — Chống AI Lách Luật (Anti-Rationalization)
| Lý do AI hay tự viện cớ | Thực tế bắt buộc |
| :--- | :--- |
| *"Viết code xong rồi viết test sau cũng giống nhau"* | Test viết sau dễ khớp theo bug sẵn có (tautological), không chứng minh được lỗi từng xảy ra. |
| *"Quá đơn giản, không cần test"* | Logic đơn giản vẫn vỡ ở biên (`null`, `0`, duplicate call, timezone). Viết 1 test mất 30 giây. |
| *"Mock hết dependency cho nhanh"* | Mock sai chữ ký thật gây **mock drift** — test xanh nhưng production chết. |
| *"Chỉ cần test happy path là đủ"* | 80% sự cố production nằm ở Unhappy Path (retry, concurrency, input lệch kiểu). |
