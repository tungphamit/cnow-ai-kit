---
trigger: model_decision
description: "Kích hoạt khi bắt đầu phân tích yêu cầu, thiết kế, phát triển tính năng, kiểm thử hoặc phát hành để cưỡng chế quy trình Spec-Driven Development (SDD) 6 Gates thay cho Vibe Coding."
---

# Quy Tắc Spec-Driven Development (SDD) Cho Toàn Khối IT Cnow

_Last updated: 2026-12-21 (v2.0.0 — Chuyển đổi từ Vibe Coding sang SDD 6 Gates)_

## 0. Cổng Bắt Buộc Trước Khi Làm: Gate 0 — Phỏng Vấn Ngược (Mandatory Reverse-Interview)
Vì AI dễ đưa ra quyết định sai khi thiếu ngữ cảnh nghiệp vụ hoặc ràng buộc ẩn, **MỌI AI Agent (Claude / Gemini / Copilot / Cursor) BẮT BUỘC thực hiện Gate 0 trước khi thiết kế, viết Spec đầy đủ hoặc sửa code**:
1. **Đọc trước khi hỏi**: Tra cứu codebase hiện có, tài liệu Spec liên quan và `.agents/library/` trước — không hỏi lại điều đã có sẵn trong code/tài liệu.
2. **Phỏng vấn ngược theo cây quyết định (`grill-me` / `grilling`)**: Khi yêu cầu còn bất kỳ điểm mở nào, **DỪNG LẠI** và đặt câu hỏi ngược (ưu tiên trắc nghiệm kèm phương án `(Recommended)`) để chốt rõ 5 nhóm thông tin:
   - *Mục tiêu & Phạm vi thương hiệu*: Pico, Nguyễn Kim, Admin Portal hay WMS?
   - *Quy tắc nghiệp vụ & Ngoại lệ*: Điều kiện biên, dữ liệu lịch sử cũ (fallback), phân quyền RBAC.
   - *Rủi ro hệ thống*: Concurrency/Redis Lock, timeout/retry, tương thích ngược DTO, hiệu năng.
   - *Phương án triển khai*: Trình bày 2 phương án (*Design It Twice*) + ưu/nhược điểm để người yêu cầu chọn.
   - *Kế hoạch & Tiêu chí nghiệm thu*: Chốt danh sách bước thực hiện và điều kiện xong (`Definition of Done`).
3. **Cấm tự suy diễn âm thầm**: Chỉ được chuyển sang lập kế hoạch chi tiết (`write-plan`) và triển khai sau khi người yêu cầu đã xác nhận phương án.

## 1. Nguyên Tắc Bất Biến (Spec Before Code)
- **Cấm Vibe Coding**: Không code, không sửa nhiều file, không tự suy diễn yêu cầu nghiệp vụ khi chưa có đặc tả (Spec) rõ ràng.
- **Chuỗi 6 Cổng Kiểm Duyệt (6 Gates theo mã Jira `IO-XXXX`)**:
  1. **Gate 1 (BA/PO — `ba-business-analyst`)**: `docs/specs/IO-XXXX/IO-XXXX-prd.md` — đủ `BR-xx`, `AC-xx` (`Given-When-Then`), phạm vi Pico/NK, bảng RBAC.
  2. **Gate 2 (UI/UX — `uiux-design-specialist`)**: `docs/specs/IO-XXXX/IO-XXXX-design-spec.md` — mapping Ng-Zorro 18 / Tailwind, đủ 5 trạng thái UI & WCAG 2.1 AA.
  3. **Gate 3 (TechLead — `cnow-architect`)**: `docs/specs/IO-XXXX/IO-XXXX-plan.md` — E2E trace 20 repos, Design It Twice, Deepening 4 lỗi biên, hợp đồng `core`.
  4. **Gate 4 (Developer — `*engineer` + `code-reviewer`)**: `docs/specs/IO-XXXX/IO-XXXX-handoff.md` — worktree sạch từ `pico`/`nk`/`main`, TDD, build/lint PASS, review 5 chiều.
  5. **Gate 5 (QC/QA — `qc-quality-engineer`)**: `docs/specs/IO-XXXX/IO-XXXX-qa-report.md` — ánh xạ 1-1 `AC-xx`, Unhappy Path, RBAC 403, đa thương hiệu.
  6. **Gate 6 (DevOps/SRE — `devops-sre-engineer`)**: `docs/specs/IO-XXXX/IO-XXXX-release-runbook.md` — thứ tự deploy, env vars, rollback < 10 phút, phản tư Harness².

## 2. Ngoại Lệ Đường Tắt (Small Fix Fast-Path)
- Chỉ áp dụng cho sửa nhỏ cục bộ (1–2 file, không đổi DTO/DB/RBAC/luồng nghiệp vụ): trình bày thẳng diff dự kiến + lý do trong 1 tin nhắn → người dùng duyệt → thực thi & verify build/test.

## 3. Lệnh Hỗ Trợ Nhanh
- Khởi tạo bộ Spec cho ticket mới: `npx github:tungphamit/cnow-ai-kit spec init IO-XXXX`
- Kiểm tra tiến độ 6 Gates: `npx github:tungphamit/cnow-ai-kit spec status IO-XXXX`
