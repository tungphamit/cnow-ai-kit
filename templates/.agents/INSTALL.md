# Cài Đặt & Xác Thực `cnow-ai-kit` (`v4.0.0`)

Bộ Governance, Skills, Rules, Subagents & Harness² **100% Project-Agnostic** cho **Gemini Antigravity**, **Claude Code**, **VS Code (Copilot)**, **Cursor** và **App Bundle** (Claude Projects / Gemini Gems).

## Yêu cầu môi trường

- **Node.js >= 18** *(khuyến nghị **>= 20** nếu dùng Playwright / Chrome DevTools MCP)*
- **Git**
- *(Tùy chọn)* **Python 3** chỉ cần khi chạy `webapp-testing/scripts/with_server.py`.

## Cài đặt nhanh từ thư mục gốc dự án

```bash
# Cách 1 — Interactive Wizard (chọn vai trò, AI client, model preset, MCP & quét workspace)
npx github:tungphamit/cnow-ai-kit init --interactive

# Cách 2 — Lệnh CLI trực tiếp (mặc định cài 6–12 Core Skills/role chống Skill Shadowing)
npx github:tungphamit/cnow-ai-kit init --role developer --clients all --model gemini-neon

# Cách 3 — Giao diện Web cục bộ (Setup & Knowledge Studio)
npx github:tungphamit/cnow-ai-kit ui
```

Các tùy chọn phổ biến:
- `--role <ba|uiux|developer|techlead|qc|devops|all>`
- `--clients <antigravity|claude|vscode|cursor|app-bundle|all>`
- `--model <auto|hybrid|gemini-neon|gemini-carbon|claude-5.6|gpt-6.3-astra|...>`
- `--all-skills`: Cài thêm toàn bộ Optional Skill Packs (riêng `app-bundle` luôn tự xuất FULL skills).
- `--scan --deep --exclude legacy,sandbox --yes`: Quét sâu workspace tự động (bỏ qua `.env*`/secrets).

## Cấu trúc được cài vào workspace

- `AGENTS.md` (biên dịch động theo đúng role, `<= 8,000` chars Always-On, 0 dead links)
- Vendor adapters theo client đã chọn: `GEMINI.md`, `CLAUDE.md`, `CURSOR.md`, `.github/copilot-instructions.md`, `.claude/rules/`, `.cursor/rules/`, `.github/instructions/`
- `.agents/{AGENTS.md,rules/,skills/,agents/,artifacts/,docs/,library/,scripts/}`
- Cấu hình MCP merge an toàn (không ghi đè MCP riêng của user): `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.agents/mcp-config.antigravity.example.json`
- Hồ sơ dự án (sau khi cấp quyền `scan`): `.agents/workspace/workspace-profile.{md,json}`

## Kiểm chứng sau cài đặt

```bash
# Kiểm tra tổng thể workspace, MCP, trình duyệt & Harness² c1..c8
npx github:tungphamit/cnow-ai-kit doctor

# Kiểm tra nhanh governance bằng Node.js (không phụ thuộc Bash/Python)
node .agents/scripts/check-governance.mjs
```

## Cập nhật & Gỡ cài đặt an toàn

```bash
npx github:tungphamit/cnow-ai-kit check-update
npx github:tungphamit/cnow-ai-kit diff
npx github:tungphamit/cnow-ai-kit upgrade
npx github:tungphamit/cnow-ai-kit rollback
npx github:tungphamit/cnow-ai-kit uninstall
```
