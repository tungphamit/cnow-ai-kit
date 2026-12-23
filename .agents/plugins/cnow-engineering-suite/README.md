# Cnow Engineering & Harness² Suite (`cnow-engineering-suite`)

Plugin nội bộ dành riêng cho Google Antigravity trong không gian làm việc **Cnow** (`/Users/tungpham/cnow-ai-kit`), hợp nhất các Guardrails tự động, kỹ năng chẩn đoán 20 repositories và liên kết bề mặt **Harness² (`c1..c8`)**.

## Thành phần đóng gói trong Plugin
1. **`hooks.json` (Lifecycle Hooks `c8`)**:
   - `cnow-git-safety-gate` (`PreToolUse` trên `run_command`): Chặn tuyệt đối lệnh `git push --force` lên các nhánh production (`pico`, `nk`, `main`).
   - `cnow-governance-post-check` (`PostToolUse` trên `write_file|edit_file`): Tự động chạy `check-governance.sh` khi có thay đổi trên hệ thống quy tắc `.agents/`.
2. **`skills/cnow-workspace-doctor/SKILL.md`**:
   - Kỹ năng chẩn đoán nhanh sức khỏe 20 repositories, kiểm tra trạng thái nhánh Git và xác thực bề mặt Harness².
3. **`assets/logo.svg`**:
   - Biểu tượng nhận diện đa thương hiệu Cnow (Pico & Nguyễn Kim) trên giao diện Antigravity Customizations.
