import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  COLORS,
  KIT_GITHUB_REPO,
  KIT_NAME,
  KIT_VERSION,
  TEMPLATES_DIR,
} from './constants.mjs';
import { readManifest } from './fs-utils.mjs';
import { loadAllProfiles } from './profile-composer.mjs';
import { loadModelPresets } from './model-compiler.mjs';
import { installKit } from './installer.mjs';
import { inspectWorkspaceDiff, rollbackLastBackup } from './version-manager.mjs';
import { createExperienceEntry } from './contributor.mjs';

function parseFrontmatterField(md, field) {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return '';
  const line = match[1].match(new RegExp(`^${field}:\\s*(.*)$`, 'm'));
  if (!line) return '';
  return line[1].trim().replace(/^["']|["']$/g, '');
}

function buildKnowledgeIndex() {
  const skillsDir = path.join(TEMPLATES_DIR, '.agents', 'skills');
  const rulesDir = path.join(TEMPLATES_DIR, '.agents', 'rules');
  const agentsDir = path.join(TEMPLATES_DIR, '.agents', 'agents');
  const libraryDir = path.join(TEMPLATES_DIR, '.agents', 'library');

  const skills = [];
  if (fs.existsSync(skillsDir)) {
    for (const d of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const skillFile = path.join(skillsDir, d.name, 'SKILL.md');
      if (!fs.existsSync(skillFile)) continue;
      const content = fs.readFileSync(skillFile, 'utf8');
      skills.push({
        name: parseFrontmatterField(content, 'name') || d.name,
        description: parseFrontmatterField(content, 'description'),
        role: parseFrontmatterField(content, 'role') || 'core',
        upstream: parseFrontmatterField(content, 'upstream_source') || 'Cnow Core',
      });
    }
  }

  const rules = fs.existsSync(rulesDir)
    ? fs.readdirSync(rulesDir).filter((f) => f.endsWith('.md')).sort()
    : [];

  const agents = [];
  if (fs.existsSync(agentsDir)) {
    for (const f of fs.readdirSync(agentsDir).filter((x) => x.endsWith('.md')).sort()) {
      const content = fs.readFileSync(path.join(agentsDir, f), 'utf8');
      agents.push({
        name: parseFrontmatterField(content, 'name') || f.replace(/\.md$/, ''),
        description: parseFrontmatterField(content, 'description'),
      });
    }
  }

  const domains = fs.existsSync(libraryDir)
    ? fs.readdirSync(libraryDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];

  return {
    skills: skills.sort((a, b) => a.name.localeCompare(b.name)),
    rules,
    agents,
    domains,
  };
}

function renderHtmlPage() {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cnow AI Kit v${KIT_VERSION} — Setup & Knowledge Studio</title>
  <style>
    :root { --bg:#0f172a; --card:#1e293b; --muted:#94a3b8; --text:#f8fafc; --accent:#38bdf8; --ok:#22c55e; --warn:#f59e0b; --border:#334155; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
    header { padding:18px 28px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; }
    header h1 { margin:0; font-size:18px; }
    .badge { background:#0284c7; color:#fff; font-size:12px; padding:3px 10px; border-radius:999px; }
    main { max-width:1040px; margin:24px auto; padding:0 20px 60px; }
    .tabs { display:flex; gap:8px; margin-bottom:20px; flex-wrap:wrap; }
    .tab { background:var(--card); color:var(--muted); border:1px solid var(--border); padding:9px 16px; border-radius:8px; cursor:pointer; font-weight:600; }
    .tab.active { background:var(--accent); color:#0f172a; border-color:var(--accent); }
    .panel { display:none; background:var(--card); border:1px solid var(--border); border-radius:12px; padding:22px; }
    .panel.active { display:block; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:12px; margin:12px 0 20px; }
    .card-opt { border:1px solid var(--border); border-radius:10px; padding:12px; cursor:pointer; background:#0f172a; }
    .card-opt.selected { border-color:var(--accent); background:#0c2d48; }
    .card-opt strong { display:block; margin-bottom:4px; }
    .card-opt small { color:var(--muted); display:block; }
    label.inline { display:inline-flex; align-items:center; gap:8px; margin-right:16px; cursor:pointer; }
    select, input, textarea { width:100%; background:#0f172a; color:var(--text); border:1px solid var(--border); border-radius:8px; padding:10px; margin:6px 0 14px; font-family:inherit; }
    button.primary { background:var(--accent); color:#0f172a; border:none; padding:11px 20px; border-radius:8px; font-weight:700; cursor:pointer; }
    button.secondary { background:transparent; color:var(--text); border:1px solid var(--border); padding:9px 16px; border-radius:8px; cursor:pointer; }
    pre { background:#020617; padding:14px; border-radius:8px; overflow:auto; font-size:13px; border:1px solid var(--border); }
    .status-ok { color:var(--ok); }
    .skill-item { padding:10px; border-bottom:1px solid var(--border); }
    .skill-item:last-child { border-bottom:none; }
  </style>
</head>
<body>
  <header>
    <h1>Cnow AI Kit — Multi-Role Setup & Knowledge Studio</h1>
    <span class="badge" id="verBadge">v${KIT_VERSION}</span>
  </header>
  <main>
    <div class="tabs">
      <button class="tab active" data-tab="setup">1. Cài đặt theo Vai trò</button>
      <button class="tab" data-tab="diff">2. Phiên bản & Diff</button>
      <button class="tab" data-tab="knowledge">3. Kho Kiến thức (Skills/Rules)</button>
      <button class="tab" data-tab="contribute">4. Đóng góp Bài học (Harness²)</button>
    </div>

    <section id="panel-setup" class="panel active">
      <h3>Bước 1: Chọn vị trí công việc tại Cnow (chọn 1 hoặc nhiều)</h3>
      <div class="grid" id="roleGrid"></div>

      <h3>Bước 2: Chọn nền tảng AI đang dùng</h3>
      <div style="margin-bottom:18px" id="clientChecks"></div>

      <h3>Bước 3: Chọn Model AI Preset cho Subagents</h3>
      <select id="modelSelect"></select>

      <label class="inline"><input type="checkbox" id="hooksCheck" checked /> Bật Git & Governance Safety Hooks</label>
      <div style="margin-top:16px">
        <button class="primary" id="installBtn">Cài đặt / Cập nhật vào Workspace</button>
      </div>
      <pre id="installOutput" style="margin-top:16px;display:none"></pre>
    </section>

    <section id="panel-diff" class="panel">
      <h3>Trạng thái phiên bản & Thay đổi cục bộ</h3>
      <div style="display:flex;gap:10px;margin-bottom:14px">
        <button class="secondary" id="refreshDiffBtn">Làm mới Diff</button>
        <button class="secondary" id="rollbackBtn">Khôi phục Backup gần nhất</button>
      </div>
      <pre id="diffOutput">Đang tải...</pre>
    </section>

    <section id="panel-knowledge" class="panel">
      <h3>Tra cứu nhanh Skills, Rules & Subagents chuẩn Cnow</h3>
      <input id="skillSearch" placeholder="Tìm theo tên skill, mô tả, vị trí (ba, qc, uiux, devops)..." />
      <div id="skillList"></div>
    </section>

    <section id="panel-contribute" class="panel">
      <h3>Ghi nhận bài học thực chiến mới vào Harness² Experience Library</h3>
      <p style="color:var(--muted)">Bài học được lưu chuẩn <code>cue / lesson / evidence</code> vào <code>.agents/library/</code> để mở PR về <code>${KIT_GITHUB_REPO}</code>.</p>
      <label>Miền nghiệp vụ (Domain)</label>
      <select id="expDomain">
        <option value="finance-payment">finance-payment</option>
        <option value="marketplace">marketplace</option>
        <option value="inventory-wms">inventory-wms</option>
        <option value="cart-checkout">cart-checkout</option>
        <option value="admin-portal">admin-portal</option>
        <option value="git-governance">git-governance</option>
      </select>
      <label>Mã bài học (kebab-case, VD: payoo-timeout-retry-1)</label>
      <input id="expSlug" placeholder="ten-bai-hoc-1" />
      <label>Cue (Dấu hiệu kích hoạt / Khi nào gặp tình huống này?)</label>
      <textarea id="expCue" rows="2"></textarea>
      <label>Lesson (Bài học / Quy tắc bắt buộc cần áp dụng)</label>
      <textarea id="expLesson" rows="3"></textarea>
      <label>Evidence (Bằng chứng thực tế / Jira ID / Kết quả xác thực)</label>
      <textarea id="expEvidence" rows="2"></textarea>
      <button class="primary" id="saveExpBtn">Lưu bài học vào Experience Library</button>
      <pre id="expOutput" style="margin-top:14px;display:none"></pre>
    </section>
  </main>
  <script>
    const state = { roles: new Set(['developer']), clients: new Set(['antigravity', 'claude']), knowledge: null };
    const CLIENTS = [
      ['antigravity', 'Gemini Antigravity'],
      ['claude', 'Claude Code CLI'],
      ['vscode', 'VS Code (Copilot)'],
      ['cursor', 'Cursor IDE'],
      ['app-bundle', 'App Bundle (Claude Projects / Gemini Gems)']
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

    async function init() {
      const res = await fetch('/api/state');
      const data = await res.json();
      if (data.manifest?.roles?.length) state.roles = new Set(data.manifest.roles);
      if (data.manifest?.clients?.length) state.clients = new Set(data.manifest.clients);

      const grid = document.getElementById('roleGrid');
      Object.values(data.profiles).forEach(p => {
        const div = document.createElement('div');
        div.className = 'card-opt' + (state.roles.has(p.id) ? ' selected' : '');
        div.innerHTML = '<strong>' + p.shortName + ' (' + p.id + ')</strong><small>' + p.description + '</small>';
        div.onclick = () => {
          if (state.roles.has(p.id)) state.roles.delete(p.id); else state.roles.add(p.id);
          div.classList.toggle('selected');
        };
        grid.appendChild(div);
      });

      const cc = document.getElementById('clientChecks');
      CLIENTS.forEach(([id, label]) => {
        const lbl = document.createElement('label');
        lbl.className = 'inline';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = state.clients.has(id);
        cb.onchange = () => cb.checked ? state.clients.add(id) : state.clients.delete(id);
        lbl.appendChild(cb);
        lbl.append(label);
        cc.appendChild(lbl);
      });

      const ms = document.getElementById('modelSelect');
      Object.entries(data.models.presets).forEach(([id, m]) => {
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = id + ' — ' + m.label;
        if (data.manifest?.modelPreset === id) opt.selected = true;
        ms.appendChild(opt);
      });
    }

    document.getElementById('installBtn').onclick = async () => {
      const out = document.getElementById('installOutput');
      out.style.display = 'block';
      out.textContent = 'Đang cài đặt...';
      const res = await fetch('/api/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roles: state.roles.size ? [...state.roles] : ['all'],
          clients: state.clients.size ? [...state.clients] : ['all'],
          model: document.getElementById('modelSelect').value,
          includeHooks: document.getElementById('hooksCheck').checked
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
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
      renderSkills('');
    }
    function renderSkills(q) {
      const list = document.getElementById('skillList');
      const term = q.toLowerCase();
      const filtered = (state.knowledge?.skills || []).filter(s =>
        (s.name + ' ' + s.description + ' ' + s.role + ' ' + s.upstream).toLowerCase().includes(term)
      );
      list.innerHTML = filtered.map(s =>
        '<div class="skill-item"><strong>' + s.name + '</strong> <span style="color:var(--accent);font-size:12px">[' + s.role + ' · ' + s.upstream + ']</span><div style="color:var(--muted);font-size:13px">' + s.description + '</div></div>'
      ).join('') || '<p>Không tìm thấy skill phù hợp.</p>';
    }
    document.getElementById('skillSearch').oninput = e => renderSkills(e.target.value);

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

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function openBrowser(url) {
  const cmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
        ? 'cmd'
        : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  try {
    const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
    child.unref();
  } catch {
    // Bỏ qua nếu môi trường headless
  }
}

export function createWebUiServer(targetDir) {
  const resolved = path.resolve(targetDir);

  return http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    const sendJson = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };

    try {
      if (req.method === 'GET' && urlPath === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(renderHtmlPage());
        return;
      }

      if (req.method === 'GET' && urlPath === '/api/state') {
        sendJson(200, {
          kit: KIT_NAME,
          version: KIT_VERSION,
          workspace: resolved,
          profiles: loadAllProfiles(),
          models: loadModelPresets(),
          manifest: readManifest(resolved),
        });
        return;
      }

      if (req.method === 'GET' && urlPath === '/api/knowledge') {
        sendJson(200, buildKnowledgeIndex());
        return;
      }

      if (req.method === 'GET' && urlPath === '/api/diff') {
        sendJson(200, inspectWorkspaceDiff(resolved));
        return;
      }

      if (req.method === 'POST' && urlPath === '/api/install') {
        const body = await readJsonBody(req);
        const stats = installKit(resolved, {
          role: body.roles || 'all',
          clients: body.clients || 'all',
          model: body.model || 'auto',
          includeHooks: body.includeHooks !== false,
          roleExplicit: true,
          clientsExplicit: true,
          modelExplicit: true,
          silent: true,
        });
        sendJson(200, { ok: true, stats });
        return;
      }

      if (req.method === 'POST' && urlPath === '/api/rollback') {
        const result = rollbackLastBackup(resolved);
        sendJson(200, { ok: true, result });
        return;
      }

      if (req.method === 'POST' && urlPath === '/api/contribute-experience') {
        const body = await readJsonBody(req);
        const created = createExperienceEntry(resolved, body);
        sendJson(200, {
          ok: true,
          created,
          nextStep: `Chạy 'npx github:${KIT_GITHUB_REPO} contribute --push' để mở PR đóng góp lên GitHub.`,
        });
        return;
      }

      sendJson(404, { error: 'Not Found' });
    } catch (err) {
      sendJson(400, { ok: false, error: err.message });
    }
  });
}

export function startWebUi(targetDir, options = {}) {
  const { port = 4310, autoOpen = true } = options;
  const server = createWebUiServer(targetDir);

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      const url = `http://127.0.0.1:${actualPort}`;
      console.log(`\n${COLORS.green}${COLORS.bold}✓ Cnow AI Kit Local Web UI đang chạy tại:${COLORS.reset} ${COLORS.cyan}${url}${COLORS.reset}`);
      console.log(`  Workspace: ${path.resolve(targetDir)}`);
      console.log('  Nhấn Ctrl+C để dừng.\n');
      if (autoOpen) openBrowser(url);
      resolve({ server, url, port: actualPort });
    });
  });
}
