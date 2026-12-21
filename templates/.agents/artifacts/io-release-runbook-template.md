# [IO-XXXX] Release Checklist & Operations Runbook

- **Jira**: `IO-XXXX` | **QA Sign-off**: `IO-XXXX-qa-report.md`
- **DevOps / SRE**: `<Tên>` | **Thời gian dự kiến**: `YYYY-MM-DD HH:mm`

## 1. Thứ tự Triển khai Đa Repo
1. [ ] `core` (nhánh `pico`) — build/publish trước
2. [ ] MongoDB Index / Migration (tạo index `background: true` trước khi deploy code đọc)
3. [ ] Microservices `ecom-*` (nhánh `pico`)
4. [ ] `ecom-admin` (nhánh `pico`), `nk-*-web` (nhánh `nk`), `cnow-web` (nhánh `main`)

## 2. Biến môi trường & Cấu hình mới (Không ghi giá trị secret thật)
| Repo / Service | Env Key | Môi trường (`uat`/`prod`) | Trạng thái |
| :--- | :--- | :--- | :---: |
| `ecom-*` | `EXAMPLE_KEY` | prod | `[ ] Đã cấu hình` |

## 3. Giám sát sau Deploy (15–30 phút)
- [ ] Collection `errorLog` không tăng bất thường HTTP 500
- [ ] RabbitMQ queues không tồn đọng / không rơi DLQ
- [ ] MongoDB latency ổn định, không xuất hiện `COLLSCAN` mới

## 4. Kế hoạch Rollback (< 10 phút)
- Tag/Image ổn định trước đó: `...`
- Bước khôi phục nếu phát hiện lỗi P0: `...`
