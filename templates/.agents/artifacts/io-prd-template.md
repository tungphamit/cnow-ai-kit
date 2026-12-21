# [IO-XXXX] PRD — <Tên tính năng>

- **Jira**: `IO-XXXX`
- **Thương hiệu áp dụng**: `[ ] Pico` | `[ ] Nguyễn Kim` | `[ ] Admin Portal` | `[ ] WMS`
- **BA / PO**: `<Tên>` | **Ngày**: `YYYY-MM-DD` | **Version**: `v1.0`

## 1. Bối cảnh & Mục tiêu (Why & KPI)
- **Vấn đề hiện tại**: ...
- **Mục tiêu đo lường được**: ...

## 2. Phạm vi (Scope)
- **In-Scope**: ...
- **Out-of-Scope**: ...
- **Hệ thống dự kiến ảnh hưởng**: `core`, `ecom-*`, `ecom-admin`, `cnow-web`...

## 3. Luồng nghiệp vụ (Business Flow)
```mermaid
flowchart LR
  A[Bắt đầu] --> B[Xử lý chính] --> C[Hoàn tất]
```

## 4. Quy tắc nghiệp vụ (Business Rules)
- **BR-01**: ...
- **BR-02**: ...

## 5. Phân quyền RBAC
| Vai trò | Xem | Tạo/Sửa | Duyệt/Hủy | Xuất dữ liệu |
| :--- | :---: | :---: | :---: | :---: |
| Admin / Vận hành | ✓ | ✓ | ✓ | ✓ |

## 6. Acceptance Criteria (Given – When – Then)
- **AC-01**: Given ..., When ..., Then ...
- **AC-02 (Edge Case)**: Given ..., When ..., Then ...
