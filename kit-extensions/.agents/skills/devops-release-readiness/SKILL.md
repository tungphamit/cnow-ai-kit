---
name: devops-release-readiness
description: "Checklist nghiệm thu sẵn sàng phát hành (Go-Live Readiness) đa repo theo nhánh production pico, nk và main của Cnow."
upstream_source: "SRE Release Engineering Standards"
version: "2.0.0"
role: "devops"
---

# DevOps Multi-Repo Release Readiness (Cnow)

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Xác thực nhánh Production chuẩn
- `core`, `ecom-admin`, 11 `ecom-*`, `ecom-*-web`: phát hành từ nhánh **`pico`**.
- `nk-desktop-web`, `nk-mobile-web`: phát hành từ nhánh **`nk`**.
- `cnow-web`, `ecom-env-web`: phát hành từ nhánh **`main`**.

## 2. Checklist bắt buộc trong `IO-XXXX-release-runbook.md`
Dùng template `.agents/artifacts/io-release-runbook-template.md`:
1. **Thứ tự deploy liên repo**: `core` → DB Index/Migration (tạo index dạng `background` trước khi deploy code đọc) → Microservices Producer/Consumer → Frontend (`ecom-admin`, Storefronts).
2. **Biến môi trường & Secrets**: Liệt kê chính xác key mới cần thêm trên từng môi trường (không ghi giá trị thật vào tài liệu).
3. **Backward Compatibility**: Đảm bảo code mới chạy an toàn với dữ liệu cũ trong quá trình rolling update.
4. **Kế hoạch Rollback & Giám sát sau deploy (15–30 phút)**: Lệnh/tag rollback rõ ràng + các chỉ số cần theo dõi (Error rate 5xx, RabbitMQ queue depth, MongoDB CPU/latency).
