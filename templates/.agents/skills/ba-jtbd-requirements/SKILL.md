---
name: ba-jtbd-requirements
role: ba
upstream_source: "phuryn/pm-skills (job-stories) & rohanpatriot/product-skills (JTBD) & deanpeters/Product-Manager-Skills"
description: "Phân tích động lực thật của người dùng theo Jobs-to-be-Done (JTBD), sơ đồ 4 Lực Chuyển Đổi (Forces of Progress) và viết Job Stories ('When [situation], I want to [motivation], so I can [outcome]') kèm AC đo lường được."
---

# BA Jobs-to-be-Done (JTBD) & Job Stories

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `phuryn/pm-skills`, `rohanpatriot/product-skills` & `deanpeters/Product-Manager-Skills`, 100% Project-Agnostic)_

Kỹ năng khai thác **bối cảnh kích hoạt và kết quả đích thực** người dùng muốn đạt được (thay vì suy đoán theo chân dung nhân khẩu học chung chung), từ đó chuyển hóa thành **Job Stories** sắc bén cho thiết kế và kỹ thuật.

## 1. Bóc tách 3 Chiều Công việc & 4 Lực Chuyển đổi (Bob Moesta)
Khi tổng hợp ghi chú phỏng vấn khách hàng, yêu cầu vận hành hoặc phản hồi hỗ trợ:
- **3 chiều Job**:
  1. **Functional Job**: Nhiệm vụ cụ thể người dùng cần hoàn thành.
  2. **Emotional Job**: Cảm giác họ muốn đạt được hoặc muốn tránh (yên tâm, không lo sai sót/mất tiền).
  3. **Social Job**: Cách họ muốn đồng nghiệp/khách hàng/cấp trên nhìn nhận.
- **4 Lực Chuyển đổi (Forces of Progress)**:
  - **Push** *(Đẩy đi)*: Điểm đau khiến cách làm hiện tại không thể chịu đựng thêm.
  - **Pull** *(Hút tới)*: Kết quả hấp dẫn của giải pháp mới.
  - **Anxiety** *(Lo âu)*: Nỗi sợ khi chuyển sang giải pháp mới (sợ mất dữ liệu, khó học, sai quy trình).
  - **Habit** *(Thói quen)*: Lực quán tính giữ họ ở lại cách cũ.
  - *Nguyên tắc thiết kế*: Tính năng chỉ được chấp nhận khi `Push + Pull > Anxiety + Habit` — BA phải chỉ rõ **yêu cầu giảm Anxiety** (onboarding, undo, preview, thông báo rõ ràng) ngay trong đặc tả.

## 2. Viết Job Stories chuẩn (Thay thế khi Role không đủ phân biệt ngữ cảnh)
Áp dụng cấu trúc:
> **When** `[tình huống / sự kiện kích hoạt cụ thể]`, **I want to** `[động cơ / khả năng cần có]`, **so I can** `[kết quả đo lường được]`.

Mỗi Job Story xuất ra bao gồm:
1. **Tiêu đề kết quả (Job Outcome)**
2. **Câu Job Story chuẩn** (`When ... I want to ... so I can ...`)
3. **Điểm ma sát cần gỡ (Anxiety / Habit Mitigations)**
4. **4–6 Tiêu chí Nghiệm thu (Acceptance Criteria)** xác minh trực tiếp tình huống được nhận diện, phản hồi tiến độ rõ ràng, đạt đúng kết quả đích và xử lý trọn vẹn ngoại lệ.

## 3. Khi nào phối hợp với kỹ năng khác
- Sau khi chốt các Job Stories trọng yếu, sử dụng `ba-user-story-mapping` để cắt lát Release Slices và `ba-prd-spec` để hoàn thiện Gate 1 PRD.
