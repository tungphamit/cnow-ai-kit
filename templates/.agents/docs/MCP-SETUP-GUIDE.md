# Hướng Dẫn Cài Đặt & Kết Nối MCP: Jira, Playwright, Chrome DevTools & CodeGraph (`v4.0.0`)

_Last updated: 2026-12-24 (`v4.0.0` — Project-Agnostic MCP Integration Guide cho Antigravity, Claude Code, VS Code & Cursor)_

Tài liệu này hướng dẫn từng bước cách cài đặt và kết nối 4 MCP Server cốt lõi giúp AI Agent **đọc/cập nhật Jira trực tiếp**, **tự động hóa kiểm thử E2E bằng Playwright**, **debug Console/Network/Core Web Vitals qua Chrome DevTools**, và **truy vết AST/call-graph tiết kiệm token bằng CodeGraph**.

---

## 1. Cài Đặt Tự Động 1 Lệnh Bằng `cnow-ai-kit`

Khi bạn chạy `init`, kit đã **tự động tạo/merge không ghi đè** cấu hình MCP chuẩn cho các IDE/CLI bạn chọn (`playwright`, `chrome-devtools`, `jira-cloud`):
- **Claude Code**: `.mcp.json`
- **Cursor IDE**: `.cursor/mcp.json`
- **VS Code (GitHub Copilot)**: `.vscode/mcp.json`
- **Gemini Antigravity**: file mẫu `.agents/mcp-config.antigravity.example.json`

Bạn có thể tùy chỉnh lại hoặc cài thêm trình duyệt Chromium bất kỳ lúc nào:

```bash
# Chế độ tương tác: chọn Jira Cloud / Jira Server, Playwright (+ tải Chromium), Chrome DevTools
npx github:tungphamit/cnow-ai-kit mcp-setup

# Hoặc cài nhanh 1 dòng (kèm tải sẵn trình duyệt Chromium cho Playwright + khởi tạo CodeGraph):
npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-cloud,codegraph --install-chromium --init-codegraph

# Nếu công ty dùng Jira Server / Data Center (on-premise):
npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-server,codegraph --install-chromium --init-codegraph

# Kiểm tra trạng thái toàn bộ MCP & trình duyệt trên máy:
npx github:tungphamit/cnow-ai-kit doctor
```

---

## 2. Kết Nối MCP Tới Jira (Chọn Đúng Loại Jira Của Bạn)

| Tiêu chí | Phương án A: Atlassian Official Remote MCP *(Khuyến nghị cho Jira Cloud)* | Phương án B: `sooperset/mcp-atlassian` *(Jira Server/DC & Cloud Local)* |
| :--- | :--- | :--- |
| **Hỗ trợ** | Jira Cloud + Confluence Cloud (`*.atlassian.net`) | Jira Server / Data Center (self-hosted) & Jira Cloud |
| **Xác thực** | **OAuth 2.1 qua trình duyệt** (không cần lưu API token) | API Token (Cloud) hoặc Personal Access Token — PAT (Server/DC) |
| **Yêu cầu máy** | Chỉ cần mạng truy cập `https://mcp.atlassian.com/v2/mcp` | Cài sẵn `uv` / `uvx` (`curl -LsSf https://astral.sh/uv/install.sh \| sh`) |

### Phương án A — Jira Cloud (Atlassian Official Remote MCP — OAuth 2.1)
URL chính thức: `https://mcp.atlassian.com/v2/mcp`

1. **Trên Claude Code**:
   - Đã có sẵn entry `"atlassian"` trong `.mcp.json` (hoặc cài toàn cục cho mọi dự án):
     ```bash
     claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp --scope user
     ```
   - Mở `claude` → gõ `/mcp` → chọn `atlassian` → bấm đăng nhập OAuth trên trình duyệt → chọn site Jira Cloud của bạn là xong.
2. **Trên Gemini Antigravity**:
   - **Cách dễ nhất**: Mở **Plugins Manager / Marketplace** trong Antigravity → cài plugin **`atlassian-twg-cli`** (hoặc Atlassian MCP) → bấm Sign In tài khoản Atlassian.
   - **Hoặc cấu hình thủ công** trong `~/.gemini/config/mcp_config.json`:
     ```json
     {
       "mcpServers": {
         "atlassian": {
           "serverUrl": "https://mcp.atlassian.com/v2/mcp"
         }
       }
     }
     ```
3. **Trên Cursor / VS Code**:
   - File `.cursor/mcp.json` / `.vscode/mcp.json` đã được `init` tạo sẵn; khởi động lại cửa sổ IDE và hoàn tất popup đăng nhập Atlassian OAuth khi được hỏi.

### Phương án B — Jira Server / Data Center (hoặc Jira Cloud bằng API Token)
Sử dụng gói mã nguồn mở phổ biến nhất **`sooperset/mcp-atlassian`** chạy qua `uvx`:

1. **Cài `uv` (nếu `doctor` báo chưa có `uvx`)**:
   ```bash
   # macOS / Linux:
   curl -LsSf https://astral.sh/uv/install.sh | sh
   # Windows (PowerShell):
   powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   ```
2. **Tạo Token xác thực**:
   - **Jira Cloud**: Vào `https://id.atlassian.com/manage-profile/security/api-tokens` → tạo API Token.
   - **Jira Server / Data Center**: Vào *Profile → Personal Access Tokens* → tạo PAT.
3. **Nạp biến môi trường an toàn (TUYỆT ĐỐI không commit token vào Git / `.mcp.json`)**:
   - Thêm vào `~/.zshrc` / `~/.bashrc` (hoặc biến môi trường hệ thống Windows):
     ```bash
     # Cho Jira Cloud:
     export JIRA_URL="https://your-company.atlassian.net"
     export JIRA_USERNAME="your.email@company.com"
     export JIRA_API_TOKEN="<your-api-token>"

     # HOẶC cho Jira Server / Data Center (dùng PAT thay cho USERNAME + API_TOKEN):
     export JIRA_URL="https://jira.your-company.internal"
     export JIRA_PERSONAL_TOKEN="<your-personal-access-token>"
     ```
   - Hoặc cấu hình trực tiếp ở phạm vi người dùng (`--scope user`, lưu tại `~/.claude.json` ngoài repo Git) trong Claude Code:
     ```bash
     # Jira Cloud:
     claude mcp add --scope user jira-atlassian \
       -e JIRA_URL=https://your-company.atlassian.net \
       -e JIRA_USERNAME=your.email@company.com \
       -e JIRA_API_TOKEN=<your-api-token> \
       -- uvx mcp-atlassian

     # Jira Server / Data Center (PAT):
     claude mcp add --scope user jira-atlassian \
       -e JIRA_URL=https://jira.your-company.internal \
       -e JIRA_PERSONAL_TOKEN=<your-pat> \
       -- uvx mcp-atlassian
     ```

### Kiểm tra kết nối Jira hoạt động
Mở phiên AI và thử lệnh:
> *"Đọc giúp tôi nội dung ticket `PROJ-101` trên Jira, tóm tắt Acceptance Criteria và chạy `grill-me` tìm các điểm mơ hồ trước khi lập plan."*

---

## 3. Cài Đặt & Kết Nối Playwright MCP (`@playwright/mcp`)

**Mục đích**: Chạy kiểm thử tự động đa bước, điền form, kiểm tra luồng đăng nhập/checkout và viết E2E tests qua Accessibility Tree ổn định.

### Bước 1 — Cài sẵn trình duyệt Chromium cho Playwright (khuyến nghị làm 1 lần)
```bash
# Yêu cầu Node.js >= 18 (khuyến nghị Node 20+)
npx -y playwright install chromium
```
*(Trên Linux CI/Ubuntu, chạy thêm `npx -y playwright install-deps chromium` nếu thiếu thư viện hệ thống.)*

### Bước 2 — Kết nối MCP theo từng nền tảng
- **Claude Code / Cursor / VS Code**: Đã tự động cấu hình trong `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json` khi chạy `init` hoặc `mcp-setup`. Hoặc thêm toàn cục cho Claude Code:
  ```bash
  claude mcp add --scope user playwright -- npx -y @playwright/mcp@latest
  ```
- **Gemini Antigravity**: Copy khối `"playwright"` từ `.agents/mcp-config.antigravity.example.json` vào `~/.gemini/config/mcp_config.json`:
  ```json
  {
    "mcpServers": {
      "playwright": {
        "command": "npx",
        "args": ["-y", "@playwright/mcp@latest"]
      }
    }
  }
  ```

---

## 4. Cài Đặt & Kết Nối Chrome DevTools MCP (`chrome-devtools-mcp`)

**Mục đích**: Kết nối Chrome DevTools Protocol (CDP) để AI đọc **Console errors**, **Network requests/responses**, **Core Web Vitals (LCP/CLS/INP)**, **Lighthouse audit**, **CSS computed styles** và **giả lập lỗi API (`mock_network`)**.

### Yêu cầu
- Đã cài sẵn **Google Chrome** trên máy và **Node.js >= 20** (khuyến nghị).

### Kết nối MCP theo từng nền tảng
- **Gemini Antigravity (Khuyến nghị)**:
  - Mở **Plugins Manager / Marketplace** → cài plugin chính chủ **`chrome-devtools-plugin`**.
  - Hoặc thêm thủ công vào `~/.gemini/config/mcp_config.json`:
    ```json
    {
      "mcpServers": {
        "chrome-devtools": {
          "command": "npx",
          "args": ["-y", "chrome-devtools-mcp@latest"]
        }
      }
    }
    ```
- **Claude Code / Cursor / VS Code**:
  - Đã tự động cấu hình trong `.mcp.json` / `.cursor/mcp.json` / `.vscode/mcp.json` khi chạy `init` hoặc `mcp-setup`.
  - Hoặc thêm toàn cục cho Claude Code:
    ```bash
    claude mcp add --scope user chrome-devtools -- npx -y chrome-devtools-mcp@latest
    ```
  - *(Mẹo nâng cao: muốn AI kết nối vào chính phiên Chrome bạn đang đăng nhập sẵn, thêm cờ `"--autoConnect"` vào mảng `args` và bật Remote Debugging trong `chrome://inspect/#remote-debugging`.)*

---

## 5. Cài Đặt & Kết Nối CodeGraph MCP (`@colbymchenry/codegraph` — MIT)

**Mục đích**: Xây dựng đồ thị mã nguồn AST + call-graph lưu trong SQLite WAL (`.codegraph/codegraph.db`) và tự động đồng bộ nền khi file thay đổi. Khi chạy MCP, CodeGraph chỉ mở **1 tool duy nhất (`codegraph_explore`)** giúp trả về source code gốc + call paths + blast radius trong 1 lượt gọi — giảm mạnh số lần `grep`/đọc file thô và giảm ~90% schema overhead so với các server nhiều tool.

### Bước 1 — Cài đặt binary nhanh (khuyến nghị) hoặc chạy trực tiếp qua `npx`
- **Cài binary standalone** (khởi động nhanh nhất, hỗ trợ macOS/Linux):
  ```bash
  curl -fsSL https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.sh | sh
  codegraph telemetry off
  ```
- **Hoặc không cần cài trước**: Cấu hình do `cnow-ai-kit mcp-setup --servers ...,codegraph` sinh ra dùng `npx -y @colbymchenry/codegraph serve --mcp --no-telemetry` nên chạy được ngay trên macOS, Linux và Windows.

### Bước 2 — Khởi tạo chỉ mục cho workspace (`--local-only`)
```bash
# Tạo chỉ mục cục bộ (tự thêm .codegraph/.gitignore để không lẫn vào Git):
codegraph init --local-only
# Hoặc qua npx:
npx -y @colbymchenry/codegraph init --local-only
```
Nếu dự án có thư mục thử nghiệm, bản build vendored hoặc git worktrees, tạo file `codegraph.json` ở thư mục gốc để loại trừ trước khi index. **Lưu ý (`v4.0.0`)**: danh sách `exclude` trong `codegraph.json` cũng được **`cnow-ai-kit scan`** (Workspace Scanner) tự động dùng chung cùng `.cnow-scan-ignore` và cờ `--exclude` để lọc sạch thư mục thử nghiệm/lab/vendor khi quét đa repo:
```json
{
  "exclude": [
    ".worktrees/",
    "scratch/",
    "**/vendor/**",
    "**/assets/ckeditor/**"
  ]
}
```

### Bước 3 — Kết nối MCP theo từng nền tảng
- **Claude Code / Cursor / VS Code**: Chạy `npx github:tungphamit/cnow-ai-kit mcp-setup --servers playwright,chrome-devtools,jira-cloud,codegraph` (hoặc chọn `CodeGraph MCP` trong Local Web UI).
- **Gemini Antigravity**: Copy khối `"codegraph"` từ `.agents/mcp-config.antigravity.example.json` vào `~/.gemini/config/mcp_config.json` (nếu đã cài binary, có thể trỏ `"command"` về đường dẫn binary `codegraph` để khởi động tức thì):
  ```json
  {
    "mcpServers": {
      "codegraph": {
        "command": "npx",
        "args": ["-y", "@colbymchenry/codegraph", "serve", "--mcp", "--no-telemetry"]
      }
    }
  }
  ```

---

## 6. Xử Lý Lỗi Thường Gặp (Troubleshooting)

1. **Lỗi `Executable doesn't exist` khi dùng Playwright MCP**:
   - Chạy `npx -y playwright install chromium` rồi khởi động lại IDE/Claude Code.
2. **Lỗi không mở được Chrome khi dùng `chrome-devtools-mcp`**:
   - Xác minh Google Chrome đã cài đặt (`npx github:tungphamit/cnow-ai-kit doctor`) và máy đang dùng Node `>= 20`.
3. **Jira Cloud OAuth báo hết hạn hoặc 401/403**:
   - Trong Claude Code gõ `/mcp` → chọn `atlassian` → Authenticate lại. Đảm bảo tài khoản Atlassian có quyền đọc dự án Jira tương ứng.
4. **Jira Server/DC báo `uvx: command not found`**:
   - Cài `uv` (`curl -LsSf https://astral.sh/uv/install.sh | sh`), mở terminal mới kiểm tra `uvx --version` rồi khởi động lại IDE.
5. **CodeGraph báo chưa có chỉ mục hoặc dữ liệu cũ (stale)**:
   - Chạy `codegraph init --local-only` lần đầu tại thư mục gốc workspace (hoặc `codegraph sync` nếu dùng CLI ngoài phiên MCP). Kiểm tra `codegraph.json` đã loại trừ `vendor/` hay thư mục thử nghiệm nặng.
6. **Quy tắc bảo mật bắt buộc**:
   - Tuyệt đối không dán `JIRA_API_TOKEN` hay `JIRA_PERSONAL_TOKEN` trực tiếp vào `.mcp.json` nếu file đó được commit lên Git. Luôn dùng OAuth (Jira Cloud) hoặc biến môi trường / cấu hình `--scope user` ngoài repo. Với CodeGraph, luôn bật cờ `--no-telemetry` và `codegraph telemetry off`.
