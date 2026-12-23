---
trigger: model_decision
description: "Kích hoạt khi thực hiện tác vụ đa bước cần lưu trạng thái bàn giao chéo giữa các AI Agent hoặc cập nhật file scratch/<jira-code>/handoff.md."
---

# Quy tắc Bàn giao chéo Agent Cnow (Cnow Cross-Agent Handoff Rule)

_Last updated: 2026-10-14 (v2 — Cnow Cross-Model Handoff Contract & Progressive Disclosure)_

Để các AI model (Gemini, Claude, GPT, Antigravity) nối tiếp công việc của nhau trong dự án Pico mà không làm lại từ đầu.
Áp dụng cho mọi tác vụ **đa bước** hoặc **chuyển giao giữa các model**.

## 1. File trạng thái (bắt buộc)
- Mỗi tác vụ đa bước duy trì 1 file: `scratch/<task-slug>/handoff.md`.
- `<task-slug>` gắn mã Jira của task (vd `scratch/IO-4588/handoff.md`).
- Định dạng độc lập với mô hình (Markdown thuần).

## 2. Quy trình Bàn giao
1. **Trước khi bắt đầu**: Agent kế tiếp phải ĐỌC `handoff.md` trước — không khởi động lại từ đầu.
2. **Trong khi làm**: Cập nhật mục "Current State" + "Next Steps".
3. **Khi bàn giao**: Điền đủ 5 mục của hợp đồng bàn giao + ghi rõ model nào đang giữ ("Owner").
4. Một tác vụ chỉ có **một Owner tại một thời điểm**.

## 3. Hợp đồng Bàn giao (5 mục bắt buộc)
1. **Những gì đã thay đổi (What changed)** — thay đổi gì (kèm đường dẫn file chính xác, theo từng repo).
2. **Lý do (Why)** — lý do / yêu cầu ticket Jira gốc.
3. **Ảnh hưởng hợp đồng (Contract impact)** — ảnh hưởng đến `core` DTO / queue payload / permission metadata.
4. **Bằng chứng xác thực (Validation evidence)** — repo nào đã chạy build/test thành công; nếu bỏ qua, nêu lý do rõ ràng.
5. **Rủi ro tồn dư (Open risks)** — rủi ro tồn dư, việc chưa làm.

## 4. Template
Sao chép từ `.agents/artifacts/handoff-template.md` vào `scratch/<task-slug>/handoff.md` khi bắt đầu tác vụ.
