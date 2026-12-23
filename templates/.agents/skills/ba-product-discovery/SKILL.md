---
name: ba-product-discovery
role: ba
upstream_source: "garrytan/gstack (/office-hours & /plan-ceo-review) & rohanpatriot/product-skills (Continuous Discovery)"
description: "Khám phá & phản biện bài toán sản phẩm trước khi viết PRD/code: Premise Challenge, Opportunity Solution Tree (Teresa Torres), 4 nhóm rủi ro giả định (Assumption Mapping) và chốt phạm vi tối giản (Wedge)."
---

# BA Product Discovery & Premise Challenge

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `garrytan/gstack` `/office-hours` & `/plan-ceo-review` + `rohanpatriot/product-skills`, 100% Project-Agnostic)_

Kỹ năng kiểm định bài toán **trước khi viết PRD hay dòng code đầu tiên** — đảm bảo đội ngũ đang giải quyết đúng vấn đề có giá trị thay vì xây tính năng theo cảm tính ("Feature Factory").

> **Hard Gate**: Trong phiên Discovery, **tuyệt đối không viết code hay nhảy vào thiết kế bảng DB** — đầu ra chỉ là **Discovery Brief / Decision Memo** để người dùng phê duyệt rồi mới chuyển sang `ba-prd-spec`.

## 1. Quy trình Phản biện Bài toán 4 Pha (Dùng Popup `ask_question` / `AskUserQuestion`)

### Pha 1 — Tách Problem Space khỏi Solution Space
- Nếu người dùng đưa sẵn giải pháp (*"làm nút X / màn hình Y"*), dừng lại hỏi ngược qua popup để bóc tách:
  1. Ai đang chịu nỗi đau này và tần suất xảy ra?
  2. Họ đang xử lý tạm bằng cách nào (workaround hiện tại)?
  3. **Điều gì xảy ra nếu ta KHÔNG làm gì cả?** (Nỗi đau thật hay giả định?)
  4. Có phần nào trong hệ thống hiện tại (đọc `.agents/workspace/workspace-profile.md`) đã giải quyết một phần rồi không?

### Pha 2 — Thách thức Tiền đề (Premise Challenge)
Liệt kê 3–5 tiền đề ẩn mà yêu cầu đang mặc định là đúng và xác nhận qua popup `ask_question` xem tiền đề nào thực sự vững, tiền đề nào cần bỏ hoặc kiểm chứng trước.

### Pha 3 — Cây Cơ hội & Giải pháp (Opportunity Solution Tree — Teresa Torres)
- **Desired Outcome**: 1 chỉ số kinh doanh/sản phẩm đo lường được.
- **Opportunities (Nỗi đau / Nhu cầu)**: Tối đa 3 cơ hội gốc ưu tiên nhất (chọn theo tác động).
- **Candidate Solutions**: Đề xuất **2–3 phương án giải quyết** (từ *Narrowest Wedge* gọn nhất đến giải pháp toàn diện) kèm bảng đánh đổi phạm vi & chi phí.

### Pha 4 — Bản đồ Giả định Rủi ro (Assumption Mapping — 4 Trụ cột)
Liệt kê các giả định mang tính "nếu sai thì thất bại" (Leap-of-Faith Assumptions) trên 4 chiều và đề xuất cách kiểm chứng rẻ nhất trước khi code full:
1. **Value (Giá trị)**: Người dùng có thực sự cần và dùng không?
2. **Usability (Khả năng dùng)**: Người dùng có tự hiểu cách thao tác mà không cần hỗ trợ không?
3. **Feasibility (Khả thi kỹ thuật)**: Hệ thống/dữ liệu hiện tại có đáp ứng SLA không?
4. **Viability (Khả thi kinh doanh/pháp lý)**: Có rủi ro chi phí, gian lận, thuế, bảo mật hay quy trình vận hành không?

## 2. Cổng Phê duyệt Đầu ra
- Luôn trình bày 2–3 hướng tiếp cận qua popup `ask_question` (đặt phương án `(Recommended)` ở đầu) để stakeholder chốt rõ **1 phương án + Non-Goals** rồi mới bàn giao sang `ba-prd-spec` hoặc `ba-user-story-mapping`.
