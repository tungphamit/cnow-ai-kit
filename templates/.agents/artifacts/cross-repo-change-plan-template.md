# Cross-Repo Change Plan: <Task Name>

**Jira Ticket**: `<Jira Code>`
**Target Repos**: `<core, ecom-market, ecom-admin...>`

## 1. Mục tiêu và Phạm vi (Scope & Objectives)
- Mục tiêu chính của thay đổi.
- Danh sách các repo bị tác động.

## 2. Thứ tự Triển khai theo Lớp (Layered Implementation Order)
1. **`core`**: Cập nhật DTO, Schema, Enums, Constants.
2. **Backend Producer**: Cập nhật API endpoint / publish MQ message.
3. **Backend Consumer**: Cập nhật logic xử lý hàng đợi, lock, persistence.
4. **Clients**: Cập nhật Angular Admin (`ecom-admin`) và Web Frontends (`ecom-*-web`).

## 3. Ma trận Rủi ro & Giải pháp Giảm thiểu (Risk Matrix)
| Vùng ảnh hưởng | Rủi ro | Giải pháp giảm thiểu |
| :--- | :--- | :--- |
| Core DTO | Contract drift | Build xác thực tất cả consumer |

## 4. Kế hoạch Kiểm thử & Xác thực (Validation Plan)
- Build commands cho từng repo.
- Unit test / E2E test.
