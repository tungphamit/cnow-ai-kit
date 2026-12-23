---
name: qa-exploratory-testing
role: qc
upstream_source: "garrytan/gstack (/qa) & qualiow/qualiow-exploratory-testing-skills & petrkindlmann/qa-skills"
description: "Kiểm thử thăm dò có chủ đích theo vòng lặp Charter → Probe → Prove with Evidence → Regression Guard: stress-test dữ liệu biên, bắt buộc tái hiện chứng minh bug thay vì suy đoán, giới hạn phạm vi tự điều tiết."
---

# QA Exploratory Testing (Charter → Probe → Evidence)

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `garrytan/gstack` `/qa`, `qualiow` & `petrkindlmann/qa-skills`, 100% Project-Agnostic)_

Kỹ năng thực hiện phiên **kiểm thử thăm dò có kỷ luật (Session-Based Exploratory Testing)** cho Web, API, CLI, Background Job và Webhook — phát hiện các lỗi biên mà test kịch bản cứng thường bỏ sót.

## 1. Lập Charter & Kiểm tra Tiền điều kiện (Preflight)
Trước khi bấm thử, luôn đọc `.agents/workspace/workspace-profile.md` và xác định 4 yếu tố (mở popup `ask_question` / `AskUserQuestion` nếu còn thiếu):
- **Mục tiêu & Bề mặt (Surface)**: Web UI, REST/GraphQL API, CLI hay Worker/Webhook?
- **Chế độ kiểm thử**: `Report-only` (chỉ dò & báo lỗi, không sửa code) hay `Test → Fix → Verify` (có sửa lỗi tối thiểu kèm regression test)?
- **Ngân sách thăm dò (Time/Probe Cap)**: Giới hạn phiên (mặc định tối đa 12 probes cho smoke hoặc theo mức rủi ro) để tránh lan man vô hạn.
- **Trạng thái Git sạch**: Nếu chạy chế độ có sửa code mà cây Git đang bẩn, **DỪNG LẠI** hỏi người dùng trước khi sửa.

## 2. Vòng lặp Thăm dò có Bằng chứng (Adversarial Probe Loop)
Mỗi probe chỉ kiểm tra **1 giả thuyết rõ ràng** tại một thời điểm — cấm gom nhiều biến động vào 1 lần thử:

1. **Baseline Happy Path trước**: Chứng minh luồng chuẩn hoạt động và ghi nhận đầu ra + tác dụng phụ bền vững (DB/API/UI).
2. **Tấn công 6 điểm mù kinh điển (Worst-Case Probes)**:
   - **Boundary & Empty**: Chuỗi rỗng, chỉ toàn dấu cách, `0`, số âm, giá trị vượt max int/length, Unicode/Emoji/RTL.
   - **Double-Submit & Concurrency**: Bấm đúp nút submit liên tục, gửi 2 request song song trên cùng tài nguyên (tồn kho, thanh toán, quota).
   - **State Transition & Refresh**: F5 giữa chừng, nút Back trình duyệt, mở 2 tab cùng sửa 1 bản ghi, hủy giữa tiến trình.
   - **Network & Faults**: Timeout, API trả `500`/`429`, payload thiếu trường tùy chọn, kết nối chập chờn.
   - **Input Injection & XSS**: Chèn `<script>`, `' OR 1=1--`, ký tự đặc biệt regex (`.*+?[`), URL nội bộ.
   - **Console & Silent Failures**: Kiểm tra console error, unhandled promise rejection, memory/layout jump dù UI không crash.
3. **Luật Trọng tài Đối kháng (Adversarial Judge — Cấm báo lỗi phỏng đoán)**:
   - Không bao giờ báo một bug nếu chưa **tái hiện lại đúng lệnh/thao tác đó từ trạng thái ban đầu** và thu được bằng chứng xác thực (HTTP status + payload, stack trace, console log, hoặc ảnh chụp màn hình).
   - Tối giản hóa bước tái hiện xuống ít thao tác nhất có thể.

## 3. Tự điều tiết & Nghiệm thu (Self-Regulation)
- **Với chế độ `Test → Fix → Verify`**:
  1. Viết **regression test chứng minh lỗi Đỏ (RED)** trước khi sửa.
  2. Sửa tối thiểu đúng file chịu trách nhiệm (*Minimal File Footprint*).
  3. Chạy lại toàn bộ probe liên quan (mọi bằng chứng cũ trước khi sửa đều coi là `superseded`, phải xác minh tươi).
  4. **Cầu chì dừng khẩn**: Sau 2 lần revert hoặc khi phát hiện phạm vi lan rộng bất ngờ → **DỪNG LẠI** hỏi người dùng qua popup.
- **Phân loại kết quả trung thực**:
  - `VERIFIED`: Đã tái hiện & xác nhận pass bằng bằng chứng mới nhất.
  - `BLOCKED` / `INCONCLUSIVE`: Thiếu môi trường/dữ liệu/timeout — tuyệt đối không đánh dấu PASS.
  - Xuất báo cáo vào `docs/specs/<TICKET-ID>/<TICKET-ID>-qa-report.md` (hoặc tạo bug report theo skill `qa-bug-triage-report`).
