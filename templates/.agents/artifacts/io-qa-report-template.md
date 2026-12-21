# [IO-XXXX] QA Report & Test Matrix

- **Jira**: `IO-XXXX` | **PRD**: `IO-XXXX-prd.md` | **Handoff**: `IO-XXXX-handoff.md`
- **QC Engineer**: `<Tên>` | **Môi trường**: `dev` / `uat` | **Kết luận**: `[ ] PASS` | `[ ] FAIL`

## 1. Ma trận Test Case (Happy & Unhappy Path)
| ID | Ánh xạ AC | Kịch bản kiểm thử | Mức độ | Brand (Pico/NK) | Kết quả | Ghi chú / Bằng chứng |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| TC-01 | AC-01 | Happy path chính | P0 | Pico & NK | PASS | ... |
| TC-02 | Edge | Double submit / Concurrency | P0 | Pico | PASS | ... |
| TC-03 | Security | Gọi API thiếu quyền RBAC -> 403 | P0 | Admin | PASS | ... |

## 2. Kiểm thử Hồi quy & Phi chức năng
- [ ] Desktop 1440px & Mobile 390px không lỗi console / tràn ngang
- [ ] API trả đúng HTTP status, không rò rỉ HTTP 500
- [ ] Dữ liệu lịch sử trước go-live hiển thị bình thường

## 3. Danh sách Bug tồn đọng (nếu có)
- `BUG-01` (Severity: Critical/Major/Minor): Bước tái hiện → Thực tế vs Mong đợi.
