---
name: workspace-onboarding
description: "Phỏng vấn xin quyền truy cập và quét workspace lần đầu (Standard hoặc Deep Scan) để tự động phát hiện cấu trúc repo/monorepo, package, version, scripts, README, cây thư mục, ORM/Schema, kiến trúc API và nhánh Git rồi ghi nhớ vào .agents/workspace/workspace-profile.md."
---

# Workspace Onboarding — Xin Quyền & Quét Tri Thức Dự Án Lần Đầu

_Last updated: 2026-12-23 (v3.0 — First-Run Consent & Standard/Deep Workspace Discovery)_

Kích hoạt khi workspace chưa có `.agents/workspace/workspace-profile.md`, hoặc khi người dùng thêm repository mới / đổi ORM schema / nâng cấp phiên bản thư viện lớn và muốn AI cập nhật bộ nhớ dự án.

## Bước 1 — Phỏng vấn xin quyền truy cập qua Popup (Bắt buộc)
Trước khi đọc file hay chạy lệnh quét, **ưu tiên mở popup `ask_question` (Antigravity) hoặc `AskUserQuestion` (Claude Code)** (chỉ fallback text nếu IDE không hỗ trợ) để xin xác nhận rõ ràng từ người dùng với 3 lựa chọn:
1. **`(Recommended) Quét tiêu chuẩn (Standard)`**: Chỉ đọc manifest (`package.json`, `tsconfig.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pom.xml`, `build.gradle*`, `composer.json`), `.nvmrc`/`.python-version`, `Dockerfile`, CI workflow, đoạn mô tả đầu `README.md`, cây thư mục cấp 1 và nhánh Git mặc định.
2. **`Quét sâu (Deep Scan)`**: Như mức Standard + quét cấu trúc **ORM/Schema** (`prisma/schema.prisma`, `*.schema.ts`, `*.entity.ts`, `models.py`, `drizzle.config.*`) và **Kiến trúc API** (`openapi/swagger`, `*.graphql`, `*.proto`, `*.controller.ts`, `routes/`, `app/` hoặc `pages/`).
3. **`Bỏ qua lúc này`**: Không quét, chỉ hỏi thủ công thông tin tối thiểu khi cần.

Luôn cam kết tường minh: **tuyệt đối KHÔNG đọc `.env*`, khóa bí mật (`*.pem`, `*.key`, `credentials*`, `secrets*`), `node_modules/`, `dist/`, `.next/`**.

Hỏi kèm (khi người dùng chọn Standard hoặc Deep):
- Quy ước tiền tố mã Ticket / Issue của nhóm (ví dụ `PROJ`, `APP`, hoặc bỏ qua).
- Quy ước nhánh production chính (mặc định dùng nhánh Git tự phát hiện như `main`/`master`).

## Bước 2 — Thực thi quét an toàn & khởi tạo bộ nhớ dự án
- Sau khi người dùng chọn phương án:
  - Mức Standard: chạy `npx github:tungphamit/cnow-ai-kit scan --yes`
  - Mức Deep: chạy `npx github:tungphamit/cnow-ai-kit scan --yes --deep`
  - Hoặc nếu môi trường offline không chạy được `npx`, đọc trực tiếp đúng danh sách file whitelist ở trên (bỏ qua `.env*`/secrets) và tạo 2 file `.agents/workspace/workspace-profile.json` + `.agents/workspace/workspace-profile.md`.
- Đảm bảo 6 miền `.agents/library/` (`backend`, `frontend`, `database`, `security-integration`, `testing-qa`, `devops-git`) đã được khởi tạo sạch để ghi nhớ bài học riêng của dự án này về sau.

## Bước 3 — Xác nhận hồ sơ với người dùng
- Hiển thị bảng tóm tắt ngắn gọn kết quả vừa nạp (loại workspace, số lượng repo/packages, ngôn ngữ, framework/version, cây thư mục, ORM/Schema & API nếu Deep Scan, nhánh Git, lệnh build/test) để người dùng xác nhận trước khi bắt tay vào tác vụ chính.
