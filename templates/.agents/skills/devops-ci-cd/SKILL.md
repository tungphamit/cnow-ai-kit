---
name: devops-ci-cd
role: devops
description: "Chẩn đoán và tối ưu CI/CD pipeline (GitHub Actions, GitLab CI, Jenkins, Docker): phân tích log lỗi build/lint/test, cache dependency và kiểm soát chất lượng trước release (Project-Agnostic)."
---

# DevOps CI/CD Pipeline Diagnosis & Optimization (Project-Agnostic)

_Last updated: 2026-12-23 (v3.0 — Project-Agnostic CI/CD Engineering)_

1. Đọc `.agents/workspace/workspace-profile.md` để xác định hệ thống CI (`GitHub Actions`, `GitLab CI`, `Jenkins`...), runtime version và package manager của dự án.
2. Khi chẩn đoán pipeline lỗi:
   - Tách rõ nguyên nhân: lỗi môi trường/runtime version, lỗi lint/typecheck (như `noUnusedLocals` hay ESLint bị bỏ qua ở local build), lỗi flaky test, hay lỗi Docker/registry/permissions.
   - Tái hiện lại chính xác lệnh của stage lỗi ở local với đúng phiên bản runtime trước khi sửa.
3. Tối ưu pipeline: đảm bảo các cổng chất lượng bắt buộc (`lint`, `typecheck`, `test`, `build`, security scan) chạy tự động và nhất quán với local, dùng dependency caching an toàn và không lộ secrets ra build logs hay image layers.
