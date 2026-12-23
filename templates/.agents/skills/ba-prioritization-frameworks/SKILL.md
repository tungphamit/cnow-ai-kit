---
name: ba-prioritization-frameworks
role: ba
upstream_source: "phuryn/pm-skills (prioritization-frameworks) & alirezarezvani/claude-skills (product-skills)"
description: "Đánh giá & sắp xếp thứ tự ưu tiên backlog/cơ hội một cách định lượng bằng Opportunity Score, RICE, ICE, WSJF (Cost of Delay), Kano Model và MoSCoW thay vì quyết định cảm tính."
---

# BA Prioritization Frameworks (RICE, ICE, Opportunity Score, WSJF, MoSCoW)

_Last updated: 2026-12-23 (`v3.1.0` — Chắt lọc chuẩn hóa từ `phuryn/pm-skills` & `alirezarezvani/claude-skills`, 100% Project-Agnostic)_

Kỹ năng giúp BA/PO/TechLead chọn đúng khung đánh giá và chấm điểm ưu tiên minh bạch cho danh sách cơ hội, tính năng hoặc backlog đang tranh chấp nguồn lực.

## Nguyên tắc Cốt lõi
- **Ưu tiên vấn đề (Opportunities) trước giải pháp (Features)**: Không để đề xuất cảm tính hay giọng nói lớn nhất (HiPPO) quyết định thứ tự làm.
- **Thu thập điểm độc lập trước khi thảo luận**: Tránh hiệu ứng neo tâm lý theo ý kiến cấp trên.
- Nếu chưa rõ khung phù hợp với dữ liệu hiện có, mở popup `ask_question` / `AskUserQuestion` để chốt khung ưu tiên & trọng số với stakeholder.

## 1. Chọn đúng Khung Ưu tiên theo Bối cảnh

| Khung (Framework) | Công thức / Cấu trúc | Khi nào nên dùng |
| :--- | :--- | :--- |
| **Opportunity Score** *(Khuyến nghị cho bài toán khách hàng)* | `Importance × (1 − Satisfaction)` (chuẩn hóa thang `0..1`) | Có dữ liệu khảo sát/phản hồi về mức độ quan trọng & độ hài lòng hiện tại |
| **RICE** *(Khuyến nghị cho backlog quy mô lớn)* | `(Reach × Impact × Confidence) / Effort` | So sánh nhiều sáng kiến sản phẩm có độ phủ người dùng khác nhau |
| **ICE** | `Impact (1–10) × Confidence (1–10) × Ease (1–10)` | Chấm điểm nhanh ý tưởng/thử nghiệm ở giai đoạn sớm khi chưa có số Reach chính xác |
| **WSJF** *(Cost of Delay)* | `(User/Business Value + Time Criticality + Risk Reduction) / Job Size` | Khi có yếu tố thời hạn cứng (chiến dịch, luật định, rủi ro vận hành nghiêm trọng) |
| **MoSCoW** | `Must / Should / Could / Won't` | Chốt phạm vi 1 đợt phát hành (Release Scope) đã cố định thời gian |
| **Kano Model** | `Must-be / Performance / Attractive / Indifferent` | Phân loại kỳ vọng người dùng (dùng để hiểu sản phẩm, kết hợp với RICE/WSJF để xếp hạng) |

## 2. Quy trình Thực thi 4 Bước
1. **Chuẩn hóa danh sách ứng viên**: Đảm bảo mọi hạng mục cùng cấp độ (cùng là cơ hội hoặc cùng là epic/feature), ghi rõ giả định cơ sở.
2. **Định nghĩa thang đo rõ ràng trước khi chấm**:
   - Ví dụ RICE: `Reach` = số người dùng/đơn vị ảnh hưởng mỗi tháng; `Impact` = `0.25 / 0.5 / 1 / 2 / 3`; `Confidence` = `50%` (cảm tính), `80%` (có dữ liệu gián tiếp), `100%` (có số đo thực tế); `Effort` = person-weeks.
3. **Chấm điểm & Kiểm tra độ nhạy (Sensitivity Check)**: Gắn nhãn rõ các hạng mục có `Confidence <= 50%` — cần chạy bước xác minh rẻ (Discovery/Prototype) trước khi cam kết nguồn lực lớn.
4. **Xuất Bảng Xếp Hạng & Quyết định Cut-line**: Bảng Markdown đầy đủ điểm thành phần, tổng điểm, nhóm `Now / Next / Later / Won't` và lý do loại bỏ rõ ràng để ghi nhận vào PRD/Roadmap.
