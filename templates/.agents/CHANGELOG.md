# Global AI Kit Changelog

## 3.0.0 (2026-12-23)
- Tái kiến trúc toàn bộ bộ kit sang **100% Project-Agnostic Global SSOT** (không chứa tên dự án cụ thể, phiên bản package cứng hay mã lỗi nội bộ).
- Bổ sung cơ chế **First-Run Workspace Discovery** (xin quyền tường minh qua CLI `scan`/`wizard` và AI popup `ask_question`/`AskUserQuestion`) để tự động quét Single-Repo, Monorepo, Multi-Repo và nạp tri thức vào `.agents/workspace/workspace-profile.{md,json}`.
- Chuẩn hóa **Mandatory Reverse-Interview Gate** ưu tiên giao diện popup trực quan (`ask_question` / `AskUserQuestion` kèm `(Recommended)`).
- Khởi tạo **Experience Library 6 miền kỹ thuật phổ quát** (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`) sạch để mỗi dự án tích lũy tri thức riêng qua `/learn` và `/retro`.
