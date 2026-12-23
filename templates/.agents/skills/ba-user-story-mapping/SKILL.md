---
name: ba-user-story-mapping
role: ba
upstream_source: "rohanpatriot/product-skills (Story Mapping) & phuryn/pm-skills (user-stories) & deanpeters/Product-Manager-Skills"
description: "Lập Bản đồ Hành trình Người dùng (Jeff Patton User Story Mapping), cắt lát Walking Skeleton / Release Slices và viết User Stories chuẩn 3 C's (Card, Conversation, Confirmation) + tiêu chí INVEST sẵn sàng vào Sprint."
---

# BA User Story Mapping & INVEST User Stories

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `rohanpatriot/product-skills`, `phuryn/pm-skills` & `deanpeters/Product-Manager-Skills`, 100% Project-Agnostic)_

Kỹ năng biến một ý tưởng/PRD lớn thành **Bản đồ Hành trình Người dùng (Story Map)** trực quan, cắt lát phát hành tăng dần (**Vertical Slicing**) và tách thành các **User Stories** nhỏ gọn, kiểm thử được cho từng Sprint.

## 1. Dựng User Story Map (Jeff Patton)
Xây dựng bảng 2 chiều (trục ngang = thời gian hành trình người dùng; trục dọc = mức độ thiết yếu từ trên xuống dưới):
1. **Backbone (Xương sống)**: Các hoạt động cấp cao nối tiếp nhau từ đầu đến cuối hành trình (`Activities` → `User Steps`).
2. **Walking Skeleton (Release 1 — MVP chạy xuyên suốt)**: Hàng đầu tiên dưới Backbone chứa lượng công việc **tối thiểu nhất để người dùng đi trọn luồng đầu-cuối** và tạo giá trị thực.
3. **Release 2 / Enhancement Slices**: Các lát cắt nâng cao (lọc nâng cao, thao tác hàng loạt, tối ưu trải nghiệm, báo cáo mở rộng) đặt ở các hàng bên dưới — tránh nhồi tất cả vào Release 1.

## 2. Viết User Story chuẩn 3 C's + INVEST
Mỗi câu chuyện trong từng Release Slice phải tuân thủ:
- **3 C's**:
  - **Card**: Tiêu đề ngắn gọn + mô tả 1 câu dễ hiểu (`Là <vai trò>, tôi muốn <hành động>, để <lợi ích đo lường được>`).
  - **Conversation**: Ghi chú nghiệp vụ, ràng buộc, link mockup/Figma và các quyết định biên đã chốt qua popup `ask_question`.
  - **Confirmation**: Danh sách `4–6` **Acceptance Criteria** quan sát & kiểm thử được (tham chiếu `ba-acceptance-criteria` dạng `Given-When-Then`).
- **Bộ lọc 6 tiêu chí INVEST**:
  - **I**ndependent (Độc lập, tối thiểu hóa phụ thuộc chéo)
  - **N**egotiable (Tập trung kết quả, không khóa cứng chi tiết kỹ thuật không cần thiết)
  - **V**aluable (Mang lại giá trị trực tiếp cho người dùng cuối hoặc vận hành — cấm tách ngang kiểu "Story chỉ tạo bảng DB")
  - **E**stimable (Đủ rõ để Dev/QC ước lượng)
  - **S**mall (Vừa vặn hoàn thành & kiểm thử trọn vẹn trong 1 Sprint)
  - **T**estable (Có điều kiện PASS/FAIL rõ ràng, không dùng từ mơ hồ như *"mượt"*, *"nhanh"*, *"thân thiện"*)

## 3. Mẫu đầu ra Sprint-Ready
- Bảng Story Map (Backbone × Release Slices).
- Danh sách User Stories đánh số (`US-01`, `US-02`...) kèm liên kết `BR-xx`, `AC-xx`, vai trò quyền hạn và điểm phụ thuộc giữa các slice.
