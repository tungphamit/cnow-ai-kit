---
name: workspace-doctor
description: "Chẩn đoán toàn diện sức khỏe workspace hiện tại: trạng thái hồ sơ workspace-profile, Git branches, Harness² c1..c8, Governance SSOT và ngân sách ngữ cảnh Always-On."
---

# Workspace Doctor (Project-Agnostic)

Chạy kiểm toán nhanh sức khỏe môi trường AI & workspace:
1. Kiểm tra `.agents/workspace/workspace-profile.md` (nếu chưa có, hướng dẫn chạy `npx github:tungphamit/cnow-ai-kit scan` hoặc kích hoạt `workspace-onboarding`).
2. Chạy `python3 .agents/scripts/check-harness2-surface.py` và `bash .agents/scripts/check-governance.sh`.
3. Kiểm tra trạng thái Git branch (`git status -sb`) của các dự án phát hiện được trong workspace.
