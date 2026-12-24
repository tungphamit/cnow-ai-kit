---
trigger: model_decision
description: "Quy chuẩn kỹ thuật đa stack, bảo mật API/RBAC, strict typing, Clean Code và nguyên tắc comment."
paths:
  - "**/*.{ts,tsx,js,jsx,mjs,cjs,py,go,rs,java,kt,cs,php,rb}"
---

# Quy Tắc Kỹ Thuật Phổ Quát (Global Engineering Rules)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic Engineering Standards)_

## 1. Khám Phá Môi Trường & Package Thực Tế
- **Không bao giờ đoán phiên bản package, runtime hoặc lệnh build/test**: Đọc `.agents/workspace/workspace-profile.md` (hoặc xin quyền quét workspace qua skill `workspace-onboarding` nếu chưa có) và kiểm tra manifest thực tế của dự án (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `composer.json`, `.nvmrc`, CI config).
- Tuân thủ đúng package manager, formatter, linter và quy ước đặt tên hiện hành của từng repository trong workspace.

## 2. Đường Đi Chuẩn Của Một Thay Đổi (Golden Change Path)
1. Truy vết đầu-cuối (E2E): `UI / Client → API / Entrypoint → Domain Service → Queue/Async → Database/Storage → Observability`.
2. Nếu dự án có thư viện/contract dùng chung (`shared`/`core`/`packages/*`), cập nhật hợp đồng chia sẻ trước với cam kết **tương thích ngược** (dual-field / fallback đọc đa phiên bản), sau đó cập nhật producer $\rightarrow$ consumer $\rightarrow$ client.
3. Giữ thay đổi gọn khu trú (**Minimal File Footprint**); chỉ tách helper dùng chung khi logic thực sự tái sử dụng từ $\ge 2$ nơi độc lập.

## 3. Type Safety, Validation & Bảo Mật
- **Strict Typing**: Cấm đưa kiểu `any` (hoặc bỏ qua kiểm tra kiểu) vào code mới; định nghĩa interface/DTO/schema rõ ràng.
- **Input & Boundary Validation**: Xác thực dữ liệu đầu vào tại mọi ranh giới (API DTO, query params, webhook payload, import file); kiểm tra kiểu/định dạng ID trước khi truy vấn DB để tránh lỗi cast 500; cẩn trọng parse boolean từ query string (`'false'` là truthy nếu ép kiểu ngây thơ).
- **Authentication & Authorization**: Mọi endpoint quản trị hoặc truy cập tài nguyên riêng tư bắt buộc gắn guard xác thực & phân quyền (RBAC/ABAC) theo chuẩn của framework đang dùng.
- **Webhook & Secrets Hygiene**: Xác thực chữ ký HMAC/signature trên **raw body** trước khi xử lý; tuyệt đối không hardcode secret/API key, không log mật khẩu/token/PII nhạy cảm; luôn redact bí mật trong log và báo cáo.
- **Route Ordering**: Trong HTTP router, luôn đăng ký route tĩnh (`/export`, `/stats`, `/search`) **trước** route động (`/:id`).

## 4. Clean Code & Comment Hygiene
- **Code tự mô tả**: Ưu tiên đặt tên rõ nghĩa, tách nhánh bằng early return, tránh lồng ghép sâu.
- **Mặc định không comment code hiển nhiên**: Chỉ viết comment ngắn gọn giải thích **Tại sao (Why)** — bất biến nghiệp vụ ẩn, dị biệt hạ tầng/đối tác hoặc điểm đồng bộ liên module có giá trị dài hạn.
- **Cấm**: comment diễn giải lại từng dòng code, comment đánh dấu bước/phân đoạn UI/test hiển nhiên, ký hiệu tạm thời của phiên chat, và code chết dạng comment.
