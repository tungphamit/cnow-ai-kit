---
name: grill-me
description: "Phiên phỏng vấn phản biện sâu (relentless design-tree interview) kết hợp đối chiếu Harness² Library và truy vết đa repo Cnow trước khi chốt thiết kế hoặc kế hoạch."
---

# Grill Me — Phỏng Vấn Phản Biện Đa Repo Cnow (`mattpocock/skills v1.3.2` + Harness²)

_Last updated: 2026-12-23 (v1 — Đồng bộ từ `mattpocock/skills@v1.3.2` và tích hợp Cnow Harness²)_

Đọc và tuân thủ đầy đủ quy trình trong `.agents/skills/grilling/SKILL.md`, kết hợp 3 lớp ngữ cảnh đặc thù của Cnow:

1. **Tra cứu sự thật trước khi hỏi (Zero Fact Questions)**:
   - Xác định các repo Cnow liên quan (`core`, `ecom-*`, `nk-*-web`, `ecom-admin`) và đọc `.agents/library/<domain>/INDEX.md` + `.agents/artifacts/cnow-antifacts.md` để nắm sẵn các bất biến đã biết (`cue`/`lesson`).
   - Nếu cần khảo sát sâu nhiều repo để trả lời một câu hỏi sự thật (schema DB, API contract, queue consumer, RBAC), kích hoạt subagent `research` / `cnow-architect` trong **fresh context window** thay vì hỏi người dùng.
2. **Phỏng vấn theo Frontier Rounds (`grilling`)**:
   - Chỉ hỏi các **quyết định còn mở** (phạm vi, hành vi lỗi biên, tương thích ngược Pico/NK, chiến lược fallback, đánh đổi kiến trúc).
   - Trình bày toàn bộ frontier trong 1 vòng (`❓ Q1`, `❓ Q2`, ngăn cách bằng `---`), luôn có khuyến nghị `➡️` và đặt câu hỏi để trả lời *"đồng ý/yes"* là chốt khuyến nghị.
3. **Chuyển giao rõ ràng sau khi Frontier rỗng**:
   - Tóm tắt bảng các quyết định đã chốt (kèm rõ các gọi mặc định của Agent nếu có) để người dùng xác nhận một lần cuối.
   - Sau khi được duyệt: chuyển sang `.agents/skills/brainstorm/SKILL.md` (nếu cần viết design doc) hoặc `.agents/skills/write-plan/SKILL.md` (nếu thiết kế đã đủ rõ để lập kế hoạch thực thi).
