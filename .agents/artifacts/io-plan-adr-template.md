# [IO-XXXX] Technical Plan & ADR — <Tên tính năng>

- **Jira**: `IO-XXXX` | **PRD**: `IO-XXXX-prd.md` | **Design Spec**: `IO-XXXX-design-spec.md`
- **TechLead / Architect**: `<Tên>` | **Ngày**: `YYYY-MM-DD`

## 1. Truy vết E2E & Repos bị ảnh hưởng
- **Request Path**: `UI → API Controller → Domain Service → RabbitMQ → Consumer → MongoDB/Audit`
- **Repos chạm tới**: `core`, `ecom-*`, `ecom-admin`, ...

## 2. Design It Twice & Trade-off Matrix
| Tiêu chí | Phương án A (Trực diện) | Phương án B (Hướng sự kiện / Decoupled) |
| :--- | :--- | :--- |
| Độ phức tạp | ... | ... |
| Ảnh hưởng DB / RAM | ... | ... |
| Rủi ro Concurrency | ... | ... |
| Tương thích ngược DTO | ... | ... |
| Khả năng Rollback | ... | ... |

**Quyết định chọn**: Phương án ... (Lý do: ...)

## 3. Kịch bản Lỗi biên (Deepening)
1. **Timeout / Retry**: ...
2. **Concurrency / Redis Lock**: Key `lock:...`, TTL `...s`, release trong `finally`.
3. **MongoDB Consistency**: Thứ tự ghi Primary → Secondary & compensation.
4. **Backward Compatibility**: Fallback đọc dữ liệu lịch sử.

## 4. Kế hoạch Triển khai Theo Lớp
1. `core`: ...
2. Microservices (`ecom-*`): ...
3. Clients (`ecom-admin` / Storefront): ...
