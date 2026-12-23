---
name: brainstorm
description: "Khám phá yêu cầu, phỏng vấn theo cây quyết định (grilling frontier), đối chiếu Harness² Library và thiết kế phương án kiến trúc (superpowers v7.1.0 + mattpocock/skills v1.3.2)."
---

# Brainstorm & Thiết Kế Kiến Trúc (Cnow + Superpowers v7.1.0 + Grilling v1.3.2 + Harness²)

_Last updated: 2026-12-23 (v2 — Tích hợp `obra/superpowers@v7.1.0` Size the Work/Builder Check & `mattpocock/skills@v1.3.2` Design-Tree Grilling)_

Đọc và tuân thủ `.agents/skills/brainstorming/SKILL.md` (`v7.1.0`) kết hợp `.agents/skills/grilling/SKILL.md` (`v1.3.2`) theo 5 bước tinh gọn sau:

1. **Khảo sát trước khi hỏi (`Look Before You Ask` + Harness² Library)**:
   - Truy vết mã nguồn các repo Cnow bị ảnh hưởng (`core`, `ecom-*`, `nk-*-web`, `ecom-admin`) và đọc `.agents/library/<domain>/INDEX.md` + `.agents/artifacts/cnow-antifacts.md` **trước tin nhắn đầu tiên**.
   - Nếu có câu hỏi về sự thật kỹ thuật (facts), tự tra cứu hoặc cử subagent `research` với **fresh context window** đi tìm; **tuyệt đối không hỏi người dùng điều code hoặc tài liệu đã trả lời**.
2. **Định cỡ công việc ngay từ đầu (`Size the Work` — `superpowers v7.1.0`)**:
   - **Thay đổi nhỏ gọn nằm trọn trong 1 tin nhắn (small fix / tweak)**: Trình bày thẳng đoạn sửa đề xuất + lý do để người dùng duyệt ngay; sau khi duyệt tiến hành sửa (test-first), **không ép viết design doc và plan rườm rà**.
   - **Thay đổi vừa (small feature)**: Tóm tắt short design doc (approaches + các quyết định chính).
   - **Dự án / đa repo phức tạp (project)**: Viết full design doc (`docs/plans/YYYY-MM-DD-<topic>-design.md`) và chạy **Builder Check** (`builder-check-prompt.md` trong subagent fresh context) để lọc hết điểm mờ trước khi đưa người dùng duyệt.
3. **Phỏng vấn phản biện theo Design-Tree Frontier (`grilling v1.3.2`)**:
   - Hỏi ít câu hỏi thừa hơn: khi mục tiêu đã rõ từ ngữ cảnh, nêu ngắn gọn hiểu biết của mình (*"Tôi hiểu mục tiêu là..."*) để người dùng chỉnh nếu lệch.
   - Gom các quyết định còn mở ở **cùng frontier độc lập** vào 1 vòng (`❓ Q1`, `❓ Q2`, ngăn cách bằng `---`), luôn kèm khuyến nghị `➡️` và **đặt câu hỏi sao cho trả lời *"yes/đồng ý"* là chấp nhận khuyến nghị**.
   - Khi người dùng không yêu cầu brainstorm sâu mà chỉ giao việc có 1-2 điểm mở: đính kèm luôn phương án thiết kế đề xuất ở cuối tin nhắn đầu tiên để người dùng có thể duyệt chạy ngay trong 1 lượt.
4. **Đề xuất Phương án Độc lập (*Design It Twice* + `INV`/`DOM`)**:
   - Trình bày 2–3 phương án thật sự khác biệt trên một tin nhắn riêng (tách rõ chiều `INV` vs `DOM` + Trade-off Matrix + phương án khuyến nghị) để người dùng chọn trước khi viết design doc.
   - Với thay đổi UI/UX đáng kể, ưu tiên dựng mockup trực quan qua **Stitch MCP** (`stitch::generate-design`) hoặc text sketch/visual companion.
5. **Chốt Design & Chuyển giao (`<HARD-GATE>`)**:
   - Không viết code sản phẩm trước khi người dùng duyệt thiết kế (ngoại trừ spike vứt đi đã được đồng ý hoặc người dùng chọn bỏ qua bước hỏi).
   - Sau khi duyệt: lưu thiết kế tại `docs/plans/YYYY-MM-DD-<topic>-design.md` (chỉ stage đúng file spec nếu commit) và chuyển sang `.agents/skills/write-plan/SKILL.md`.
