---
name: devops-ci-cd-gitlab
description: "Chẩn đoán lỗi pipeline GitLab CI/CD, kiểm tra biến môi trường, tối ưu build đa repo (NestJS/Angular/Next.js) và xác thực cấu hình deploy Cnow."
upstream_source: "DevOps CI/CD Log-Parsing Skill Packs"
version: "2.0.0"
role: "devops"
---

# DevOps GitLab CI/CD Diagnosis & Pipeline Optimization (Cnow)

_Last updated: 2026-12-21 (v2.0.0)_

## 1. Quy trình chẩn đoán nhanh khi Pipeline GitLab FAIL
1. **Phân loại tầng lỗi**:
   - *Dependency / Lockfile*: Sai phiên bản Node (lưu ý `ecom-admin` dùng Node `v24` + `pnpm`, microservices dùng NestJS 9, `cnow-web` dùng Turbo + `pnpm`).
   - *Build / TypeScript*: Lỗi strict type, thiếu cập nhật bản `core` mới nhất trước khi build `ecom-*`.
   - *Environment / Secret*: Thiếu biến môi trường trong `ecom-env-web` hoặc GitLab CI/CD Variables.
   - *Docker / Registry / Runner*: Hết dung lượng đĩa runner, timeout pull image, OOM khi build Angular/Next.js (`NODE_OPTIONS=--max-old-space-size=4096`).
2. **Thứ tự build phụ thuộc bắt buộc**: Luôn build/publish `core` trước → 11 microservices `ecom-*` → `ecom-admin` & Storefronts.
3. **An toàn CI**: Tuyệt đối không in giá trị secret/token/connection string ra job log.
