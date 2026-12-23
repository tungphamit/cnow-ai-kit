# Pico Handoff Document

**Task**: `<Jira Code - Tên task>`
**Owner**: `<Gemini / Claude / Antigravity>`
**Date**: `<YYYY-MM-DD>`

## 1. Những gì đã thay đổi (What Changed)
- `repo-name`:
  - `path/to/file.ts`: Tóm tắt thay đổi

## 2. Lý do (Why)
- Mô tả mục tiêu của Jira ticket và lý do kỹ thuật đằng sau các thay đổi.

## 3. Ảnh hưởng Hợp đồng (Contract Impact)
- [ ] Thay đổi DTO trong `core`
- [ ] Thay đổi MQ Message Payload (Queue/Topic)
- [ ] Thay đổi Permission / Enum
- [ ] Không ảnh hưởng hợp đồng chéo repo

## 4. Bằng chứng Xác thực (Validation Evidence)
- [ ] `core`: `pnpm run build` hoặc `npm run build` -> PASS
- [ ] `ecom-admin`: `pnpm run build` -> PASS
- [ ] Backend (`ecom-*`): `npm run build` -> PASS
- [ ] Frontend Web: `npm run build` -> PASS
- [ ] Unit Tests: Nêu rõ test file đã chạy và kết quả.

## 5. Rủi ro Tồn dư & Bước tiếp theo (Open Risks & Next Steps)
- Rủi ro tiềm ẩn hoặc lưu ý cho đợt release tiếp theo.
- Các bước cần làm tiếp theo.
