import { KIT_VERSION } from './constants.mjs';

export function renderHtmlPage() {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cnow AI Kit v${KIT_VERSION} — Setup & Knowledge Studio</title>
  <style>
    :root {
      --bg: #0b1120;
      --surface: #111827;
      --card: #162033;
      --card-hover: #1c2940;
      --selected-bg: rgba(56, 189, 248, 0.10);
      --border: #26334a;
      --border-strong: #38bdf8;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #7dd3fc;
      --ok: #22c55e;
      --ok-bg: rgba(34, 197, 94, 0.12);
      --warn: #f59e0b;
      --warn-bg: rgba(245, 158, 11, 0.12);
      --purple: #c084fc;
      --purple-bg: rgba(192, 132, 252, 0.14);
      --danger: #ef4444;
      --radius: 12px;
      --radius-sm: 8px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background: radial-gradient(circle at top center, #13213b 0%, var(--bg) 52%);
      color: var(--text);
      line-height: 1.55;
      min-height: 100vh;
      overflow-x: hidden;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(11, 17, 32, 0.88);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
    }
    .header-inner {
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 12px; min-width: 0; max-width: 100%; }
    .brand-text { min-width: 0; flex: 1; }
    .brand-icon {
      width: 34px;
      height: 34px;
      flex: 0 0 34px;
      border-radius: 9px;
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      display: grid;
      place-items: center;
      font-weight: 800;
      color: #082f49;
      font-size: 14px;
    }
    .brand h1 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
    .brand-sub { font-size: 12px; color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; overflow-wrap: anywhere; }
    .header-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(56, 189, 248, 0.16);
      color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .badge.ok { background: var(--ok-bg); color: #4ade80; border-color: rgba(34, 197, 94, 0.35); }
    .badge.warn { background: var(--warn-bg); color: #fbbf24; border-color: rgba(245, 158, 11, 0.35); }
    .badge.purple { background: var(--purple-bg); color: var(--purple); border-color: rgba(192, 132, 252, 0.35); }
    .badge.muted { background: rgba(148, 163, 184, 0.1); color: var(--muted); border-color: var(--border); }

    main { max-width: 1120px; margin: 24px auto; padding: 0 20px 72px; }
    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 20px;
      flex-wrap: wrap;
      background: var(--surface);
      padding: 6px;
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .tab {
      background: transparent;
      color: var(--muted);
      border: 1px solid transparent;
      padding: 9px 16px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.15s ease;
    }
    .tab:hover { color: var(--text); background: rgba(255, 255, 255, 0.04); }
    .tab.active { background: var(--accent); color: #082f49; }

    .panel {
      display: none;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
    }
    .panel.active { display: block; }

    .status-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 16px;
      background: var(--card);
      margin-bottom: 22px;
      font-size: 14px;
    }
    .status-banner.ok { border-color: rgba(34, 197, 94, 0.4); background: rgba(34, 197, 94, 0.07); }
    .status-banner.warn { border-color: rgba(245, 158, 11, 0.4); background: rgba(245, 158, 11, 0.07); }

    .section-block { margin-bottom: 26px; }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .section-title {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 0;
      font-size: 15px;
      font-weight: 700;
    }
    .step-num {
      display: inline-grid;
      place-items: center;
      width: 24px;
      height: 24px;
      border-radius: 7px;
      background: rgba(56, 189, 248, 0.16);
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .section-hint { font-size: 12.5px; color: var(--muted); }

    .grid-roles {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .card-opt {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      cursor: pointer;
      background: var(--card);
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
    }
    .card-opt:hover { background: var(--card-hover); border-color: #475569; }
    .card-opt.selected {
      border-color: var(--border-strong);
      background: var(--selected-bg);
      box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.35);
    }
    .card-opt-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .card-opt strong { font-size: 14px; font-weight: 700; color: var(--text); }
    .card-opt .role-id {
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--muted);
      background: rgba(148, 163, 184, 0.12);
      padding: 2px 7px;
      border-radius: 999px;
    }
    .card-opt.selected .role-id { background: rgba(56, 189, 248, 0.22); color: var(--accent); }
    .card-opt small { color: var(--muted); display: block; font-size: 12.5px; line-height: 1.45; }
    .role-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid rgba(148, 163, 184, 0.14);
    }
    .mini-chip {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(148, 163, 184, 0.12);
      color: #cbd5e1;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .mini-chip.accent { background: rgba(56, 189, 248, 0.16); color: var(--accent); }
    .mini-chip.high { background: var(--purple-bg); color: var(--purple); }
    .mini-chip.warn { background: var(--warn-bg); color: #fbbf24; }

    .client-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 10px;
    }
    .check-card {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--card);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
      user-select: none;
    }
    .check-card:hover { background: var(--card-hover); border-color: #475569; }
    .check-card.checked { border-color: var(--border-strong); background: var(--selected-bg); }
    .check-card-body { min-width: 0; flex: 1; }
    .check-card-title { display: block; font-weight: 600; font-size: 13.5px; color: var(--text); }
    .check-card-desc { display: block; font-size: 12px; color: var(--muted); margin-top: 2px; line-height: 1.4; }

    .mcp-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .env-chips { display: flex; gap: 6px; flex-wrap: wrap; }

    /* Quan trọng: KHÔNG áp dụng width: 100% lên checkbox/radio */
    input[type="checkbox"], input[type="radio"] {
      width: 17px;
      height: 17px;
      margin: 2px 0 0 0;
      padding: 0;
      flex-shrink: 0;
      accent-color: var(--accent);
      cursor: pointer;
    }
    select,
    input[type="text"],
    input[type="search"],
    input:not([type]),
    textarea {
      width: 100%;
      max-width: 100%;
      min-width: 0;
      background: #0b1222;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      font-family: inherit;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s ease;
    }
    select:focus,
    input[type="text"]:focus,
    input[type="search"]:focus,
    input:not([type]):focus,
    textarea:focus {
      border-color: var(--accent);
    }

    .model-stack { display: flex; flex-direction: column; gap: 12px; }
    .model-detail-box {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 13px 15px;
      background: rgba(11, 18, 34, 0.72);
      font-size: 13px;
    }
    .model-detail-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 6px;
    }
    .model-detail-desc { color: var(--muted); font-size: 12.5px; margin-bottom: 10px; }
    .effort-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .toggle-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .scan-box {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
      background: var(--card);
    }
    .scan-consent-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      cursor: pointer;
      margin-bottom: 14px;
      font-size: 13.5px;
    }
    .scan-inputs {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr) minmax(0, 0.8fr);
      gap: 10px;
      align-items: center;
    }

    .actions-bar {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
      padding-top: 18px;
      border-top: 1px solid var(--border);
    }
    button.primary {
      background: var(--accent);
      color: #082f49;
      border: none;
      padding: 11px 22px;
      border-radius: var(--radius-sm);
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    button.primary:hover { background: var(--accent-hover); }
    button.secondary {
      background: var(--card);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 13.5px;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    button.secondary:hover { background: var(--card-hover); border-color: #475569; }

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
      background: rgba(148, 163, 184, 0.14);
      padding: 1px 6px;
      border-radius: 5px;
      color: #e2e8f0;
      overflow-wrap: anywhere;
    }
    .status-banner > div { min-width: 0; flex: 1; overflow-wrap: anywhere; }
    pre {
      background: #060b16;
      padding: 14px;
      border-radius: var(--radius-sm);
      overflow: auto;
      font-size: 12.5px;
      border: 1px solid var(--border);
      color: #cbd5e1;
      max-height: 360px;
    }
    .field-label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 6px; color: var(--text); }
    .subtabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .subtab {
      background: var(--card);
      color: var(--muted);
      border: 1px solid var(--border);
      padding: 7px 14px;
      border-radius: var(--radius-sm);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .subtab.active { background: rgba(56, 189, 248, 0.2); color: var(--accent); border-color: var(--accent); }
    .filter-pills { display: flex; gap: 6px; flex-wrap: wrap; margin: 12px 0 14px; }
    .pill {
      background: var(--card);
      color: var(--muted);
      border: 1px solid var(--border);
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .pill.active { background: rgba(56, 189, 248, 0.2); color: var(--accent); border-color: var(--accent); }
    .skill-item { padding: 12px 14px; border-bottom: 1px solid var(--border); }
    .skill-item:last-child { border-bottom: none; }
    .skill-item-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .skill-list-box { border: 1px solid var(--border); border-radius: 10px; background: var(--card); overflow: hidden; }
    .status-ok { color: #4ade80; font-weight: 600; }

    @media (max-width: 960px) {
      .client-grid { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
      .scan-inputs { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 860px) {
      .grid-roles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .mcp-grid { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 760px) {
      .toggle-grid { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 560px) {
      .grid-roles { grid-template-columns: minmax(0, 1fr); }
      .client-grid { grid-template-columns: minmax(0, 1fr); }
      header { padding: 12px 14px; }
      main { padding: 0 12px 56px; margin-top: 14px; }
      .panel { padding: 14px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="brand">
        <div class="brand-icon">AI</div>
        <div class="brand-text">
          <h1>Cnow AI Kit — Setup & Knowledge Studio</h1>
          <div class="brand-sub" id="workspacePath">Đang nạp workspace...</div>
        </div>
      </div>
      <div class="header-meta">
        <span class="badge" id="verBadge">v${KIT_VERSION}</span>
        <span class="badge ok" id="alwaysOnBadge">Always-On &lt;= 8K</span>
        <span class="badge muted" id="kitStatsBadge">47 Skills · 10 Rules · 9 Agents</span>
        <span class="badge muted">100% Project-Agnostic</span>
      </div>
    </div>
  </header>

  <main>
    <div class="tabs">
      <button class="tab active" data-tab="setup">1. Cài đặt & MCP</button>
      <button class="tab" data-tab="diff">2. Phiên bản & Diff</button>
      <button class="tab" data-tab="knowledge">3. Kho Kiến thức (Skills / Rules / Agents)</button>
      <button class="tab" data-tab="contribute">4. Đóng góp Bài học (Harness²)</button>
    </div>

    <section id="panel-setup" class="panel active">
      <div id="scanStatus" class="status-banner">Đang kiểm tra .agents/workspace/workspace-profile.json...</div>

      <div class="section-block">
        <div class="section-head">
          <h3 class="section-title"><span class="step-num">1</span> Chọn vị trí công việc</h3>
          <span class="section-hint" id="roleSelectionSummary">Có thể chọn 1 hoặc kết hợp nhiều vai trò</span>
        </div>
        <div class="grid-roles" id="roleGrid"></div>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3 class="section-title"><span class="step-num">2</span> Chọn nền tảng AI đang dùng</h3>
          <span class="section-hint">Biên dịch động AGENTS.md (0 link chết) & single-string brace globs</span>
        </div>
        <div class="client-grid" id="clientChecks"></div>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3 class="section-title"><span class="step-num">3</span> Model AI Preset (Frontier 12/2026), Effort & Safety Options</h3>
          <span class="section-hint">Tự ánh xạ Model & Effort (high/medium) cho 9 Subagents</span>
        </div>
        <div class="model-stack">
          <select id="modelSelect"></select>
          <div id="modelDetailBox" class="model-detail-box"></div>
          <div class="toggle-grid">
            <label class="check-card checked" id="hooksCard">
              <input type="checkbox" id="hooksCheck" checked />
              <span class="check-card-body">
                <span class="check-card-title">Bật Cross-Platform Node.js Guardrail Hooks</span>
                <span class="check-card-desc"><code>hook-guard.mjs</code> chặn force-push/DROP/đọc <code>.env*</code> bí mật (vẫn cho phép <code>.env.example</code>/<code>.env.sample</code>)</span>
              </span>
            </label>
            <label class="check-card" id="optionalSkillsCard">
              <input type="checkbox" id="optionalSkillsCheck" />
              <span class="check-card-body">
                <span class="check-card-title">Cài thêm Optional Skill Packs (--all-skills)</span>
                <span class="check-card-desc">Mặc định IDE/CLI chỉ cài 6–12 Core Skills/role chống Skill Shadowing (App Bundle luôn tự xuất FULL skills)</span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3 class="section-title"><span class="step-num">4</span> Tích hợp MCP Servers (Jira, Playwright, Chrome DevTools & CodeGraph)</h3>
          <div class="env-chips" id="mcpEnvChips"></div>
        </div>
        <div class="mcp-grid" id="mcpChecks"></div>
        <div class="section-hint" style="margin-top:8px">
          Tự động merge bảo toàn MCP riêng vào <code>.mcp.json</code>, <code>.cursor/mcp.json</code>, <code>.vscode/mcp.json</code> & xuất mẫu Antigravity. Hướng dẫn OAuth/Token: <code>.agents/docs/MCP-SETUP-GUIDE.md</code>.
        </div>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3 class="section-title"><span class="step-num">5</span> Lựa chọn Quét dự án & Nạp dữ liệu khi cài đặt</h3>
          <span class="section-hint">Tự đọc loại trừ từ <code>codegraph.json</code>, <code>.cnow-scan-ignore</code> & phân tầng repo</span>
        </div>
        <div class="scan-box">
          <label class="scan-consent-row">
            <input type="checkbox" id="scanConsentCheck" />
            <span>
              <strong>Quét dự án & nạp dữ liệu workspace ngay khi cài đặt</strong><br/>
              <span style="color:var(--muted);font-size:12.5px">Tôi cấp quyền chỉ-đọc manifest/cấu trúc dự án (tuyệt đối bỏ qua <code>.env*</code>, <code>*.key</code>, <code>*.pem</code>, secrets, <code>node_modules/</code>).</span>
            </span>
          </label>
          <div class="scan-inputs">
            <select id="scanModeSelect">
              <option value="standard">Quét tiêu chuẩn (Recommended) — Manifest, version, scripts, Git, README & cây thư mục</option>
              <option value="deep">Quét sâu (Deep) — Thêm cấu trúc ORM/Schema (Prisma/Mongoose/SQLAlchemy...) & Kiến trúc API</option>
            </select>
            <input type="text" id="scanExcludeInput" placeholder="Loại trừ thư mục (--exclude, VD: legacy,sandbox)" />
            <input type="text" id="scanTicketPrefix" placeholder="Tiền tố mã Ticket (VD: PROJ)" />
          </div>
        </div>
      </div>

      <div class="actions-bar">
        <button class="primary" id="installBtn">Cài đặt / Cập nhật vào Workspace</button>
        <button class="secondary" id="mcpOnlyBtn">Chỉ lưu cấu hình MCP</button>
        <button class="secondary" id="scanBtn">Chỉ quét lại Workspace</button>
      </div>
      <pre id="installOutput" style="margin-top:16px;display:none"></pre>
      <pre id="scanOutput" style="margin-top:12px;display:none"></pre>
    </section>

    <section id="panel-diff" class="panel">
      <div class="section-head">
        <h3 class="section-title">Trạng thái phiên bản & Thay đổi cục bộ</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="secondary" id="refreshDiffBtn">Làm mới Diff</button>
          <button class="secondary" id="rollbackBtn">Khôi phục Backup gần nhất</button>
        </div>
      </div>
      <pre id="diffOutput">Đang tải...</pre>
    </section>

    <section id="panel-knowledge" class="panel">
      <div class="section-head">
        <h3 class="section-title">Kho Kiến thức Global v${KIT_VERSION}</h3>
        <span class="badge" id="skillCountBadge">0 mục</span>
      </div>
      <div class="subtabs" id="knowledgeSubtabs">
        <button class="subtab active" data-kview="skills">Skills (<span id="tabSkillsCount">47</span>)</button>
        <button class="subtab" data-kview="rules">Path-Scoped Rules (<span id="tabRulesCount">10</span>)</button>
        <button class="subtab" data-kview="agents">Least-Privilege Subagents (<span id="tabAgentsCount">9</span>)</button>
      </div>
      <input type="search" id="skillSearch" placeholder="Tìm theo tên, mô tả, vị trí (ba, qc, uiux, devops), path glob hoặc quyền hạn..." />
      <div class="filter-pills" id="skillFilters"></div>
      <div class="skill-list-box" id="skillList"></div>
    </section>

    <section id="panel-contribute" class="panel">
      <h3 class="section-title" style="margin-bottom:6px">Ghi nhận bài học thực chiến vào Harness² Experience Library</h3>
      <p style="color:var(--muted);margin:0 0 14px;font-size:13.5px">Bài học được lưu chuẩn <code>cue / lesson / evidence</code> vào <code>.agents/library/</code> riêng của dự án hiện tại (tách bạch với <code>MEMORY.md</code> cá nhân).</p>
      <label class="field-label">Miền kỹ thuật (Domain)</label>
      <select id="expDomain">
        <option value="backend">backend</option>
        <option value="frontend">frontend</option>
        <option value="database">database</option>
        <option value="security-integration">security-integration</option>
        <option value="testing-qa">testing-qa</option>
        <option value="devops-git">devops-git</option>
      </select>
      <label class="field-label">Mã bài học (kebab-case, VD: webhook-retry-lock-1)</label>
      <input type="text" id="expSlug" placeholder="ten-bai-hoc-1" />
      <label class="field-label">Cue (Dấu hiệu kích hoạt / Khi nào gặp tình huống này?)</label>
      <textarea id="expCue" rows="2"></textarea>
      <label class="field-label">Lesson (Bài học / Quy tắc bắt buộc cần áp dụng)</label>
      <textarea id="expLesson" rows="3"></textarea>
      <label class="field-label">Evidence (Bằng chứng thực tế / Ticket ID / Kết quả xác thực)</label>
      <textarea id="expEvidence" rows="2"></textarea>
      <div style="margin-top:16px">
        <button class="primary" id="saveExpBtn">Lưu bài học vào Experience Library</button>
      </div>
      <pre id="expOutput" style="margin-top:14px;display:none"></pre>
    </section>
  </main>

  <script>
    const state = {
      roles: new Set(['developer']),
      clients: new Set(['antigravity', 'claude']),
      mcpServers: new Set(['playwright', 'chrome-devtools', 'jira-cloud']),
      profiles: {},
      models: {},
      kitStats: { alwaysOnChars: 0, alwaysOnBudget: 8000, skillsCount: 47, rulesCount: 10, agentsCount: 9 },
      knowledge: null,
      knowledgeView: 'skills',
      skillRoleFilter: 'all'
    };
    const ROLE_ORDER = ['ba', 'uiux', 'techlead', 'developer', 'qc', 'devops'];
    const FRONTIER_PRESETS = ['auto', 'hybrid', 'gemini-neon', 'gemini-carbon', 'claude-5.6', 'gpt-6.3-astra'];
    const CLIENTS = [
      ['antigravity', 'Gemini Antigravity', 'GEMINI.md & .agents/'],
      ['claude', 'Claude Code CLI', 'CLAUDE.md, .claude/ & .mcp.json'],
      ['vscode', 'VS Code (Copilot)', '.github/instructions & .vscode/mcp.json'],
      ['cursor', 'Cursor IDE', 'CURSOR.md, .cursor/rules & .cursor/mcp.json'],
      ['app-bundle', 'App Bundle', 'Claude Projects / Gemini Gems (luôn xuất FULL skills)']
    ];

    document.querySelectorAll('.tab').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab,.panel').forEach(el => el.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'diff') loadDiff();
        if (btn.dataset.tab === 'knowledge' && !state.knowledge) loadKnowledge();
      };
    });

    document.querySelectorAll('#knowledgeSubtabs .subtab').forEach(btn => {
      btn.onclick = () => {
        state.knowledgeView = btn.dataset.kview;
        document.querySelectorAll('#knowledgeSubtabs .subtab').forEach(el => el.classList.remove('active'));
        btn.classList.add('active');
        renderKnowledgeList(document.getElementById('skillSearch').value);
      };
    });

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getRoleCounts(p) {
      const totalSkills = state.kitStats.skillsCount || 47;
      const totalAgents = state.kitStats.agentsCount || 9;
      const coreCount = Array.isArray(p.skills) ? p.skills.length : 0;
      const optList = Array.isArray(p.optionalSkills) ? p.optionalSkills : [];
      const fullCount = optList.includes('*') ? totalSkills : coreCount + optList.length;
      const agentList = Array.isArray(p.agents) ? p.agents : [];
      const agentCount = agentList.includes('*') ? totalAgents : agentList.length;
      return { coreCount, fullCount, agentCount };
    }

    function updateRoleSelectionSummary() {
      const el = document.getElementById('roleSelectionSummary');
      if (!el) return;
      const selectedIds = [...state.roles].filter(id => state.profiles[id]);
      if (selectedIds.length === 0) {
        el.textContent = 'Chưa chọn vai trò (mặc định sẽ cài all)';
        return;
      }
      const names = selectedIds.map(id => state.profiles[id].shortName).join(' + ');
      const coreSet = new Set();
      const fullSet = new Set();
      let hasAllFull = false;
      selectedIds.forEach(id => {
        const p = state.profiles[id];
        (p.skills || []).forEach(s => { coreSet.add(s); fullSet.add(s); });
        if ((p.optionalSkills || []).includes('*')) hasAllFull = true;
        else (p.optionalSkills || []).forEach(s => fullSet.add(s));
      });
      const fullTotal = hasAllFull ? (state.kitStats.skillsCount || 47) : fullSet.size;
      el.textContent = 'Đã chọn: ' + names + ' · ' + coreSet.size + ' Core Skills (' + fullTotal + ' khi bật --all-skills / App Bundle)';
    }

    function renderModelDetail(presetId) {
      const box = document.getElementById('modelDetailBox');
      const preset = state.models?.[presetId];
      if (!box || !preset) return;
      const effortMap = preset.effortOverrides || {};
      const overrides = preset.agentOverrides || {};
      const highAgents = Object.entries(effortMap).filter(([, e]) => e === 'high').map(([a]) => a);
      const medAgents = Object.entries(effortMap).filter(([, e]) => e === 'medium').map(([a]) => a);
      const cliffBadge = presetId === 'gpt-6.3-astra'
        ? '<span class="mini-chip warn">⚠ 272K Cliff Safe · GCBC</span>'
        : '';
      const chips = [];
      if (preset.claudeModel) chips.push('<span class="mini-chip">Claude: ' + escapeHtml(preset.claudeModel) + '</span>');
      if (preset.geminiModel) chips.push('<span class="mini-chip">Gemini: ' + escapeHtml(preset.geminiModel) + '</span>');
      if (preset.openaiModel) chips.push('<span class="mini-chip">OpenAI: ' + escapeHtml(preset.openaiModel) + '</span>');
      if (highAgents.length) {
        chips.push('<span class="mini-chip high">effort: high → ' + escapeHtml(highAgents.join(', ')) + '</span>');
      }
      if (medAgents.length) {
        chips.push('<span class="mini-chip accent">effort: medium → ' + escapeHtml(medAgents.length + ' agents triển khai/BA/UIUX/DevOps') + '</span>');
      } else if (preset.defaultEffort) {
        chips.push('<span class="mini-chip accent">default effort: ' + escapeHtml(preset.defaultEffort) + '</span>');
      } else if (!Object.keys(overrides).length) {
        chips.push('<span class="mini-chip accent">Kế thừa model & thinking đang chọn trên IDE/CLI</span>');
      }
      box.innerHTML =
        '<div class="model-detail-top"><strong>' + escapeHtml(preset.label) + '</strong><div style="display:flex;gap:6px;flex-wrap:wrap"><span class="mini-chip">' + escapeHtml(preset.vendor || 'multi') + '</span>' + cliffBadge + '</div></div>' +
        '<div class="model-detail-desc">' + escapeHtml(preset.description || '') + '</div>' +
        '<div class="effort-grid">' + chips.join('') + '</div>';
    }

    function renderScanStatus(profile) {
      const scanStatus = document.getElementById('scanStatus');
      if (profile) {
        const s = profile.summary || {};
        const layerCounts = {};
        (profile.projects || []).forEach(p => {
          if (p.layer) layerCounts[p.layer] = (layerCounts[p.layer] || 0) + 1;
        });
        const layerSummary = Object.entries(layerCounts).map(([k, v]) => k + ': ' + v).join(' · ');
        const excludedCount = Array.isArray(profile.excludedDirs) ? profile.excludedDirs.length : 0;
        const extra = [
          layerSummary ? 'tầng: ' + layerSummary : '',
          excludedCount > 0 ? 'loại trừ: ' + excludedCount + ' mục' : ''
        ].filter(Boolean).join(' · ');
        scanStatus.className = 'status-banner ok';
        scanStatus.innerHTML = '<div><span class="status-ok">✓ Đã nạp hồ sơ dự án: ' + escapeHtml(profile.workspaceName) + '</span> <span style="color:var(--muted)">(' + escapeHtml(profile.workspaceType) + ' · mode: ' + escapeHtml(profile.scanMode || 'standard') + ' · ' + escapeHtml(s.projectCount || 0) + ' dự án · ' + escapeHtml((s.languages || []).join(', ') || 'chưa rõ ngôn ngữ') + (extra ? ' · ' + escapeHtml(extra) : '') + ')</span></div><span class="badge ok">Ready</span>';
      } else {
        scanStatus.className = 'status-banner warn';
        scanStatus.innerHTML = '<div>⚠ Chưa có <code>.agents/workspace/workspace-profile.md</code> — đánh dấu <strong>Bước 5</strong> để quét dự án & nạp dữ liệu ngay khi cài đặt.</div><span class="badge warn">Chưa quét</span>';
      }
    }

    function renderMcpEnvChips(mcpStatus) {
      const box = document.getElementById('mcpEnvChips');
      if (!mcpStatus) return;
      const items = [
        [mcpStatus.npxAvailable, 'npx'],
        [mcpStatus.chromeInstalled, 'Chrome'],
        [mcpStatus.playwrightChromiumInstalled, 'Playwright Chromium'],
        [mcpStatus.codegraphInstalled, 'CodeGraph CLI'],
        [mcpStatus.codegraphIndexed, '.codegraph/'],
        [mcpStatus.uvxAvailable, 'uvx (Jira Server)']
      ];
      box.innerHTML = items.map(([ok, label]) =>
        '<span class="badge ' + (ok ? 'ok' : 'muted') + '">' + (ok ? '✓ ' : '○ ') + label + '</span>'
      ).join('');
    }

    async function init() {
      const res = await fetch('/api/state');
      const data = await res.json();
      document.getElementById('workspacePath').textContent = data.workspace || '';
      state.profiles = data.profiles || {};
      state.models = data.models?.presets || {};
      if (data.kitStats) {
        state.kitStats = data.kitStats;
        document.getElementById('alwaysOnBadge').textContent =
          'Always-On: ' + data.kitStats.alwaysOnChars.toLocaleString() + '/' + data.kitStats.alwaysOnBudget.toLocaleString() + ' chars';
        document.getElementById('kitStatsBadge').textContent =
          data.kitStats.skillsCount + ' Skills · ' + data.kitStats.rulesCount + ' Rules · ' + data.kitStats.agentsCount + ' Agents';
        document.getElementById('tabSkillsCount').textContent = data.kitStats.skillsCount;
        document.getElementById('tabRulesCount').textContent = data.kitStats.rulesCount;
        document.getElementById('tabAgentsCount').textContent = data.kitStats.agentsCount;
      }

      if (data.manifest?.roles?.length) state.roles = new Set(data.manifest.roles);
      if (data.manifest?.clients?.length) state.clients = new Set(data.manifest.clients);
      renderScanStatus(data.workspaceProfile);
      renderMcpEnvChips(data.mcpStatus);

      const optCb = document.getElementById('optionalSkillsCheck');
      const optCard = document.getElementById('optionalSkillsCard');
      if (data.manifest?.includeOptionalSkills) {
        optCb.checked = true;
        optCard.classList.add('checked');
      }
      optCb.onchange = () => optCard.classList.toggle('checked', optCb.checked);

      const grid = document.getElementById('roleGrid');
      const orderedProfiles = ROLE_ORDER.map(id => data.profiles[id]).filter(Boolean);
      orderedProfiles.forEach(p => {
        const counts = getRoleCounts(p);
        const div = document.createElement('div');
        div.className = 'card-opt' + (state.roles.has(p.id) ? ' selected' : '');
        div.innerHTML =
          '<div>' +
            '<div class="card-opt-head"><strong>' + escapeHtml(p.shortName) + '</strong><span class="role-id">' + escapeHtml(p.id) + '</span></div>' +
            '<small>' + escapeHtml(p.description) + '</small>' +
          '</div>' +
          '<div class="role-meta">' +
            '<span class="mini-chip accent">' + counts.coreCount + ' Core · ' + counts.fullCount + ' Full</span>' +
            '<span class="mini-chip">' + counts.agentCount + ' Agents</span>' +
            '<span class="mini-chip">' + escapeHtml(p.handoffArtifact || '') + '</span>' +
          '</div>';
        div.onclick = () => {
          if (state.roles.has(p.id)) state.roles.delete(p.id); else state.roles.add(p.id);
          div.classList.toggle('selected');
          updateRoleSelectionSummary();
        };
        grid.appendChild(div);
      });
      updateRoleSelectionSummary();

      const cc = document.getElementById('clientChecks');
      CLIENTS.forEach(([id, label, desc]) => {
        const lbl = document.createElement('label');
        const checked = state.clients.has(id);
        lbl.className = 'check-card' + (checked ? ' checked' : '');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = checked;
        cb.onchange = () => {
          if (cb.checked) state.clients.add(id); else state.clients.delete(id);
          lbl.classList.toggle('checked', cb.checked);
        };
        const body = document.createElement('span');
        body.className = 'check-card-body';
        body.innerHTML = '<span class="check-card-title">' + escapeHtml(label) + '</span><span class="check-card-desc">' + escapeHtml(desc) + '</span>';
        lbl.appendChild(cb);
        lbl.appendChild(body);
        cc.appendChild(lbl);
      });

      const ms = document.getElementById('modelSelect');
      const allEntries = Object.entries(state.models);
      const frontierGroup = document.createElement('optgroup');
      frontierGroup.label = 'Frontier 12/2026 (Khuyến nghị)';
      const legacyGroup = document.createElement('optgroup');
      legacyGroup.label = 'Tương thích ngược (Aliases)';

      allEntries.forEach(([id, m]) => {
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = id + ' — ' + m.label;
        if (data.manifest?.modelPreset === id) opt.selected = true;
        if (FRONTIER_PRESETS.includes(id)) frontierGroup.appendChild(opt);
        else legacyGroup.appendChild(opt);
      });
      if (frontierGroup.children.length) ms.appendChild(frontierGroup);
      if (legacyGroup.children.length) ms.appendChild(legacyGroup);
      ms.onchange = () => renderModelDetail(ms.value);
      renderModelDetail(ms.value);

      const hooksCb = document.getElementById('hooksCheck');
      const hooksCard = document.getElementById('hooksCard');
      hooksCb.onchange = () => hooksCard.classList.toggle('checked', hooksCb.checked);

      if (Array.isArray(data.manifest?.mcpServers)) {
        state.mcpServers = new Set(data.manifest.mcpServers);
      }
      const mc = document.getElementById('mcpChecks');
      Object.values(data.mcpCatalog || {}).forEach(m => {
        const lbl = document.createElement('label');
        const checked = state.mcpServers.has(m.id);
        lbl.className = 'check-card' + (checked ? ' checked' : '');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = checked;
        cb.onchange = () => {
          if (cb.checked) state.mcpServers.add(m.id); else state.mcpServers.delete(m.id);
          lbl.classList.toggle('checked', cb.checked);
        };
        const body = document.createElement('span');
        body.className = 'check-card-body';
        body.innerHTML = '<span class="check-card-title">' + escapeHtml(m.label) + '</span><span class="check-card-desc">' + escapeHtml(m.description) + '</span>';
        lbl.appendChild(cb);
        lbl.appendChild(body);
        mc.appendChild(lbl);
      });
    }

    document.getElementById('mcpOnlyBtn').onclick = async () => {
      const out = document.getElementById('installOutput');
      out.style.display = 'block';
      out.textContent = 'Đang lưu cấu hình MCP Servers...';
      const res = await fetch('/api/mcp-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servers: [...state.mcpServers],
          clients: state.clients.size ? [...state.clients] : ['all']
        })
      });
      const json = await res.json();
      out.textContent = JSON.stringify(json, null, 2);
      if (json.mcpStatus) renderMcpEnvChips(json.mcpStatus);
    };

    document.getElementById('scanBtn').onclick = async () => {
      const out = document.getElementById('scanOutput');
      out.style.display = 'block';
      const consent = document.getElementById('scanConsentCheck').checked;
      if (!consent) {
        out.textContent = 'Vui lòng đánh dấu ô xác nhận cấp quyền ở Bước 5 trước khi quét workspace.';
        return;
      }
      const deep = document.getElementById('scanModeSelect').value === 'deep';
      const exclude = document.getElementById('scanExcludeInput').value.trim();
      out.textContent = 'Đang quét workspace (' + (deep ? 'deep' : 'standard') + ', tuyệt đối bỏ qua .env/secrets)...';
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentGranted: true,
          deep,
          exclude,
          ticketPrefix: document.getElementById('scanTicketPrefix').value.trim().toUpperCase() || null
        })
      });
      const json = await res.json();
      out.textContent = JSON.stringify(json, null, 2);
      if (json.ok && json.profile) renderScanStatus(json.profile);
    };

    document.getElementById('installBtn').onclick = async () => {
      const out = document.getElementById('installOutput');
      out.style.display = 'block';
      const scanEnabled = document.getElementById('scanConsentCheck').checked;
      const deep = document.getElementById('scanModeSelect').value === 'deep';
      const exclude = document.getElementById('scanExcludeInput').value.trim();
      out.textContent = scanEnabled ? 'Đang cài đặt, cấu hình MCP & quét nạp dữ liệu workspace...' : 'Đang cài đặt & cấu hình MCP...';
      const res = await fetch('/api/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roles: state.roles.size ? [...state.roles] : ['all'],
          clients: state.clients.size ? [...state.clients] : ['all'],
          model: document.getElementById('modelSelect').value,
          includeHooks: document.getElementById('hooksCheck').checked,
          includeOptionalSkills: document.getElementById('optionalSkillsCheck').checked,
          includeMcp: state.mcpServers.size > 0,
          mcpServers: [...state.mcpServers],
          scan: scanEnabled ? {
            enabled: true,
            consentGranted: true,
            deep,
            exclude,
            ticketPrefix: document.getElementById('scanTicketPrefix').value.trim().toUpperCase() || null
          } : { enabled: false }
        })
      });
      const json = await res.json();
      out.textContent = JSON.stringify(json, null, 2);
      if (json.ok && json.workspaceProfile) renderScanStatus(json.workspaceProfile);
    };

    async function loadDiff() {
      const res = await fetch('/api/diff');
      document.getElementById('diffOutput').textContent = JSON.stringify(await res.json(), null, 2);
    }
    document.getElementById('refreshDiffBtn').onclick = loadDiff;
    document.getElementById('rollbackBtn').onclick = async () => {
      const res = await fetch('/api/rollback', { method: 'POST' });
      document.getElementById('diffOutput').textContent = JSON.stringify(await res.json(), null, 2);
    };

    async function loadKnowledge() {
      const res = await fetch('/api/knowledge');
      state.knowledge = await res.json();
      document.getElementById('tabSkillsCount').textContent = (state.knowledge.skills || []).length;
      document.getElementById('tabRulesCount').textContent = (state.knowledge.ruleDetails || []).length;
      document.getElementById('tabAgentsCount').textContent = (state.knowledge.agents || []).length;

      const roles = ['all', ...new Set((state.knowledge.skills || []).map(s => s.role))].sort((a, b) => a === 'all' ? -1 : a.localeCompare(b));
      const fBox = document.getElementById('skillFilters');
      fBox.innerHTML = '';
      roles.forEach(r => {
        const b = document.createElement('button');
        b.className = 'pill' + (r === state.skillRoleFilter ? ' active' : '');
        b.textContent = r === 'all' ? 'Tất cả' : r;
        b.onclick = () => {
          state.skillRoleFilter = r;
          fBox.querySelectorAll('.pill').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          renderKnowledgeList(document.getElementById('skillSearch').value);
        };
        fBox.appendChild(b);
      });
      renderKnowledgeList('');
    }

    function renderKnowledgeList(q) {
      const list = document.getElementById('skillList');
      const fBox = document.getElementById('skillFilters');
      const term = (q || '').toLowerCase();

      if (state.knowledgeView === 'skills') {
        fBox.style.display = 'flex';
        const filtered = (state.knowledge?.skills || []).filter(s => {
          if (state.skillRoleFilter !== 'all' && s.role !== state.skillRoleFilter) return false;
          return (s.name + ' ' + s.description + ' ' + s.role + ' ' + s.upstream).toLowerCase().includes(term);
        });
        document.getElementById('skillCountBadge').textContent = filtered.length + ' skills';
        list.innerHTML = filtered.map(s =>
          '<div class="skill-item"><div class="skill-item-head"><strong>' + escapeHtml(s.name) + '</strong><span class="mini-chip accent">' + escapeHtml(s.role) + '</span><span class="mini-chip">' + escapeHtml(s.upstream) + '</span></div><div style="color:var(--muted);font-size:13px;margin-top:4px">' + escapeHtml(s.description) + '</div></div>'
        ).join('') || '<div class="skill-item" style="color:var(--muted)">Không tìm thấy skill phù hợp.</div>';
        return;
      }

      fBox.style.display = 'none';
      if (state.knowledgeView === 'rules') {
        const filtered = (state.knowledge?.ruleDetails || []).filter(r =>
          (r.name + ' ' + r.trigger + ' ' + r.description + ' ' + (r.paths || []).join(' ')).toLowerCase().includes(term)
        );
        document.getElementById('skillCountBadge').textContent = filtered.length + ' rules';
        list.innerHTML = filtered.map(r => {
          const pathChips = (r.paths || []).map(p => '<span class="mini-chip">' + escapeHtml(p) + '</span>').join('');
          return '<div class="skill-item"><div class="skill-item-head"><strong>' + escapeHtml(r.name) + '</strong><span class="mini-chip accent">' + escapeHtml(r.trigger) + '</span>' + pathChips + '</div><div style="color:var(--muted);font-size:13px;margin-top:4px">' + escapeHtml(r.description) + '</div></div>';
        }).join('') || '<div class="skill-item" style="color:var(--muted)">Không tìm thấy rule phù hợp.</div>';
        return;
      }

      const filtered = (state.knowledge?.agents || []).filter(a =>
        (a.name + ' ' + a.description + ' ' + (a.disallowedTools || []).join(' ') + ' ' + (a.isolation || '')).toLowerCase().includes(term)
      );
      document.getElementById('skillCountBadge').textContent = filtered.length + ' subagents';
      list.innerHTML = filtered.map(a => {
        const badges = [];
        if (a.maxTurns) badges.push('<span class="mini-chip accent">maxTurns: ' + escapeHtml(a.maxTurns) + '</span>');
        if (a.disallowedTools?.length) badges.push('<span class="mini-chip warn">disallowed: ' + escapeHtml(a.disallowedTools.join(', ')) + '</span>');
        if (a.isolation) badges.push('<span class="mini-chip high">isolation: ' + escapeHtml(a.isolation) + '</span>');
        return '<div class="skill-item"><div class="skill-item-head"><strong>' + escapeHtml(a.name) + '</strong>' + badges.join('') + '</div><div style="color:var(--muted);font-size:13px;margin-top:4px">' + escapeHtml(a.description) + '</div></div>';
      }).join('') || '<div class="skill-item" style="color:var(--muted)">Không tìm thấy subagent phù hợp.</div>';
    }
    document.getElementById('skillSearch').oninput = e => renderKnowledgeList(e.target.value);

    document.getElementById('saveExpBtn').onclick = async () => {
      const out = document.getElementById('expOutput');
      out.style.display = 'block';
      const res = await fetch('/api/contribute-experience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: document.getElementById('expDomain').value,
          taskSlug: document.getElementById('expSlug').value,
          cue: document.getElementById('expCue').value,
          lesson: document.getElementById('expLesson').value,
          evidence: document.getElementById('expEvidence').value
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
    };

    init();
  </script>
</body>
</html>`;
}
