# Task Brief Template (Pico Multi-Repo Feature & Change)

## 1. Yêu cầu & Mục tiêu (Request & Objective)
- **Mục tiêu nghiệp vụ (Business Goal)**:
- **Mã Jira (Jira Code)**: [e.g. IO-xxxx]
- **Tác động phía người dùng (User Impact)**:
- **Phần nằm ngoài phạm vi (Out of Scope)**:

## 2. Repositories Bị Ảnh Hưởng (Impacted Repositories)
- `core`:
- `ecom-*` backend services:
- `ecom-admin` / Frontends:

## 3. Luồng Xử Lý Đầu Cuối (Request Path)
`Entrypoint (UI/Webhook) -> API Service -> Queue/Topic -> Consumer -> Persistence/Notification`

## 4. Thay Đổi Hợp Đồng Dữ Liệu (Contract Changes)
- **DTOs / Schema / Enums thay đổi**:
- **Kế hoạch tương thích ngược**:

## 5. Kế Hoạch Bảo Mật & Phân Quyền (Security & Permissions)
- **Guards & Decorators**: `@Feature`, `@Restrict([Perm.*])`, `AdminAuthGuard`
- **Ownership Checks & S3 Presigned URLs**:
- **HMAC / Rate limiting**:

## 6. Kế Hoạch Xác Thực (Validation Plan)
- **Lệnh Build**: `pnpm run build` / `npm run build` / `nest build`
- **Kiểm thử tự động / Thủ công**:
