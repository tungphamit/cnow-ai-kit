---
name: debug
description: "Điều tra và xử lý lỗi/bug/suy giảm hiệu năng theo 4 pha Root Cause Tracing, giả thuyết kiểm chứng được và bằng chứng tái hiện."
---

# Systematic Debugging (4-Phase Root Cause Tracing)

Kích hoạt khi gặp bất kỳ bug, test failure, lỗi production hoặc suy giảm hiệu năng nào — **trước khi đề xuất sửa code**.

## 4 Pha Bắt Buộc
1. **Pha 1 — Tái hiện & Khoanh vùng (Reproduce & Redact)**:
   - Đọc nguyên văn stack trace/log và tái hiện tối giản bằng script hoặc test fail.
   - **Redact First**: Che toàn bộ token, password, PII trước khi ghi log/báo cáo.
   - Truy vết ngược theo call chain (`codegraph_explore` / `codegraph callers`) tới điểm phát sinh gốc (xem `references/root-cause-tracing.md`).
2. **Pha 2 — Giả thuyết kiểm chứng được (3–5 Falsifiable Hypotheses)**:
   - Liệt kê nguyên nhân gốc khả dĩ và tiêu chí bác bỏ từng giả thuyết.
   - Dùng log tạm gắn thẻ `[DEBUG-xxxx]` hoặc kiểm tra trực tiếp DB/Network; thu hẹp theo vòng chặt (**Tight Loop**).
3. **Pha 3 — Sửa gốc & Chống tái diễn (Fix Root Cause + Defense in Depth)**:
   - Chỉ sửa sau khi đã chứng minh nguyên nhân gốc bằng bằng chứng thực tế.
   - Viết regression test đỏ tái hiện bug trước khi áp bản sửa, sau đó xác nhận test xanh (xem `references/defense-in-depth.md` và `references/condition-based-waiting.md` cho lỗi async flaky).
4. **Pha 4 — Xác thực & Dọn sạch**:
   - Xóa sạch log `[DEBUG-xxxx]` tạm thời, chạy lại toàn bộ build/lint/test liên quan.

## Red Flags — Chống AI Lách Luật (Anti-Rationalization)
| Lý do AI hay tự viện cớ | Thực tế bắt buộc |
| :--- | :--- |
| *"Lỗi này rõ ràng rồi, sửa nhanh cho xong"* | Sửa đoán mò hay che triệu chứng và tạo bug phụ. **Phải chứng minh root cause trước.** |
| *"Thử sửa cách này xem có hết không"* | Nếu thử $\ge 2$ lần không dứt điểm → dừng lại, quay về Pha 1 đọc lại giả thuyết. |
| *"Không cần viết regression test vì bug nhỏ"* | Bug không có test đỏ đi kèm sẽ tái diễn ở lần refactor kế tiếp. |
| *"Thêm `sleep(1000)` để hết flaky"* | Cấm hard-sleep; dùng condition-based waiting kiểm tra trạng thái thực. |
