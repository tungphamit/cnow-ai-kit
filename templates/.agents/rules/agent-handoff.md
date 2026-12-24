---
trigger: model_decision
description: "Quy ước bàn giao ngữ cảnh giữa các AI Agent/phiên làm việc dài hạn qua file handoff."
paths:
  - "docs/specs/**"
  - "scratch/**"
---

# Quy Tắc Bàn Giao Chéo Phiên (Cross-Session Agent Handoff)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Handoff Contract)_

Khi tác vụ kéo dài nhiều phiên hoặc chuyển giao giữa các vai trò/AI Agent:
1. Lưu trạng thái tại `scratch/<ticket-or-slug>/handoff.md` hoặc `docs/specs/<TICKET-ID>/<TICKET-ID>-handoff.md`.
2. Bắt buộc ghi rõ 5 mục:
   - **Trạng thái hiện tại**: Những bước đã hoàn tất (kèm đường dẫn file & commit SHA nếu có) và bước đang dang dở.
   - **Quyết định đã chốt**: Toàn bộ kết quả từ các vòng phỏng vấn ngược (không để phiên sau hỏi lại hoặc đảo ngược).
   - **Ảnh hưởng hợp đồng**: Schema/DTO/API/Env/Permission thay đổi.
   - **Bằng chứng xác thực**: Các lệnh build/lint/test đã chạy và kết quả thực tế.
   - **Bước tiếp theo & Rủi ro mở**: Việc cần làm ngay kế tiếp và các điểm cần lưu ý.
3. Tuyệt đối redact toàn bộ bí mật/token trước khi ghi file handoff.
