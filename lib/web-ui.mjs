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
import { renderHtmlPage } from './web-ui-template.mjs';
import { loadAllProfiles } from './profile-composer.mjs';
import { loadModelPresets } from './model-compiler.mjs';
import { installKit } from './installer.mjs';
import { inspectWorkspaceDiff, rollbackLastBackup } from './version-manager.mjs';
import { createExperienceEntry } from './contributor.mjs';
import { parseRuleFrontmatter } from './client-adapters.mjs';
import {
  previewScanScope,
  readWorkspaceProfile,
  scanWorkspace,
  writeWorkspaceProfile,
} from './workspace-scanner.mjs';
import {
  applyMcpConfigs,
  DEFAULT_MCP_SERVERS,
  detectBrowserAndMcpStatus,
  MCP_CATALOG,
} from './mcp-setup.mjs';

function parseFrontmatterField(md, field) {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return '';
  const line = match[1].match(new RegExp(`^${field}:\\s*(.*)$`, 'm'));
  if (!line) return '';
  return line[1].trim().replace(/^["']|["']$/g, '');
}

function parseFrontmatterArray(md, field) {
  const raw = parseFrontmatterField(md, field);
  if (!raw) return [];
  const inner = raw.replace(/^\[/, '').replace(/\]$/, '').trim();
  if (!inner) return [];
  return inner
    .split(',')
    .map((s) => s.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
}

function parseExcludeInput(raw) {
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function measureAlwaysOnChars() {
  let total = 0;
  const rootAgents = path.join(TEMPLATES_DIR, 'AGENTS.md');
  const dotAgents = path.join(TEMPLATES_DIR, '.agents', 'AGENTS.md');
  if (fs.existsSync(rootAgents)) total += fs.readFileSync(rootAgents, 'utf8').length;
  if (fs.existsSync(dotAgents)) total += fs.readFileSync(dotAgents, 'utf8').length;

  const rulesDir = path.join(TEMPLATES_DIR, '.agents', 'rules');
  if (fs.existsSync(rulesDir)) {
    for (const f of fs.readdirSync(rulesDir).filter((n) => n.endsWith('.md'))) {
      const txt = fs.readFileSync(path.join(rulesDir, f), 'utf8');
      const parsed = parseRuleFrontmatter(txt);
      if (parsed.trigger === 'always_on') total += txt.length;
    }
  }
  return total;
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
        upstream: parseFrontmatterField(content, 'upstream_source') || 'Global Core',
      });
    }
  }

  const rules = [];
  const ruleDetails = [];
  if (fs.existsSync(rulesDir)) {
    for (const f of fs.readdirSync(rulesDir).filter((n) => n.endsWith('.md')).sort()) {
      rules.push(f);
      const content = fs.readFileSync(path.join(rulesDir, f), 'utf8');
      const parsed = parseRuleFrontmatter(content);
      ruleDetails.push({
        name: f,
        trigger: parsed.trigger,
        description: parsed.description,
        paths: parsed.paths,
      });
    }
  }

  const agents = [];
  if (fs.existsSync(agentsDir)) {
    for (const f of fs.readdirSync(agentsDir).filter((x) => x.endsWith('.md')).sort()) {
      const content = fs.readFileSync(path.join(agentsDir, f), 'utf8');
      const maxTurnsRaw = parseFrontmatterField(content, 'maxTurns');
      const maxTurns = maxTurnsRaw ? parseInt(maxTurnsRaw, 10) : null;
      agents.push({
        name: parseFrontmatterField(content, 'name') || f.replace(/\.md$/, ''),
        description: parseFrontmatterField(content, 'description'),
        maxTurns: Number.isFinite(maxTurns) ? maxTurns : null,
        disallowedTools: parseFrontmatterArray(content, 'disallowedTools'),
        isolation: parseFrontmatterField(content, 'isolation') || null,
      });
    }
  }

  const domains = fs.existsSync(libraryDir)
    ? fs.readdirSync(libraryDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];

  return {
    skills: skills.sort((a, b) => a.name.localeCompare(b.name)),
    rules,
    ruleDetails,
    agents,
    domains,
    alwaysOnChars: measureAlwaysOnChars(),
  };
}

function measureTemplateStats() {
  const idx = buildKnowledgeIndex();
  return {
    alwaysOnChars: idx.alwaysOnChars,
    alwaysOnBudget: 8000,
    skillsCount: idx.skills.length,
    rulesCount: idx.rules.length,
    agentsCount: idx.agents.length,
    domainsCount: idx.domains.length,
  };
}

const MAX_JSON_BODY_BYTES = 1024 * 1024; // Giới hạn 1MB chống payload quá khổ

function isAllowedLocalOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Cho phép CLI/Node fetch nội bộ không gửi Origin
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    let bytes = 0;
    req.on('data', (chunk) => {
      bytes += Buffer.byteLength(chunk);
      if (bytes > MAX_JSON_BODY_BYTES) {
        reject(new Error('Payload vượt quá giới hạn 1MB'));
        req.destroy();
        return;
      }
      data += chunk;
    });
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
      if (req.method === 'POST') {
        if (!isAllowedLocalOrigin(req)) {
          sendJson(403, { error: 'Origin không hợp lệ (chống CSRF localhost).' });
          return;
        }
        const ct = String(req.headers['content-type'] || '').toLowerCase();
        if (ct && !ct.includes('application/json')) {
          sendJson(415, { error: 'Chỉ chấp nhận Content-Type: application/json.' });
          return;
        }
      }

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
          kitStats: measureTemplateStats(),
          profiles: loadAllProfiles(),
          models: loadModelPresets(),
          manifest: readManifest(resolved),
          workspaceProfile: readWorkspaceProfile(resolved),
          scanPreview: previewScanScope(resolved),
          mcpCatalog: MCP_CATALOG,
          mcpStatus: detectBrowserAndMcpStatus(resolved),
        });
        return;
      }

      if (req.method === 'POST' && urlPath === '/api/mcp-setup') {
        const body = await readJsonBody(req);
        const result = applyMcpConfigs(resolved, {
          servers: body.servers || DEFAULT_MCP_SERVERS,
          clients: body.clients || ['antigravity', 'claude', 'vscode', 'cursor'],
        });
        sendJson(200, { ok: true, ...result, mcpStatus: detectBrowserAndMcpStatus(resolved) });
        return;
      }

      if (req.method === 'GET' && urlPath === '/api/scan-preview') {
        const u = new URL(req.url || '/', 'http://127.0.0.1');
        const deep = u.searchParams.get('deep') === 'true';
        sendJson(200, previewScanScope(resolved, { deep }));
        return;
      }

      if (req.method === 'POST' && urlPath === '/api/scan') {
        const body = await readJsonBody(req);
        if (body.consentGranted !== true) {
          sendJson(400, { ok: false, error: 'Bắt buộc có consentGranted: true từ người dùng trước khi quét workspace.' });
          return;
        }
        const profile = scanWorkspace(resolved, {
          consentGranted: true,
          deep: Boolean(body.deep),
          projectName: body.projectName || null,
          ticketPrefix: body.ticketPrefix || null,
          exclude: parseExcludeInput(body.exclude),
        });
        const written = writeWorkspaceProfile(resolved, profile);
        sendJson(200, { ok: true, profile: written.profile, libraryFiles: written.libraryFiles });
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
        const scanOpt = body.scan || {};
        if (scanOpt.enabled === true && scanOpt.consentGranted !== true) {
          sendJson(400, { ok: false, error: 'Bắt buộc có scan.consentGranted: true khi bật tùy chọn quét workspace lúc cài đặt.' });
          return;
        }
        const stats = installKit(resolved, {
          role: body.roles || 'all',
          clients: body.clients || 'all',
          model: body.model || 'auto',
          includeHooks: body.includeHooks !== false,
          includeOptionalSkills: Boolean(body.includeOptionalSkills),
          includeMcp: body.includeMcp !== false,
          mcpServers: Array.isArray(body.mcpServers) ? body.mcpServers : null,
          roleExplicit: true,
          clientsExplicit: true,
          modelExplicit: true,
          silent: true,
        });
        let workspaceProfile = null;
        if (scanOpt.enabled === true) {
          const profile = scanWorkspace(resolved, {
            consentGranted: true,
            deep: Boolean(scanOpt.deep),
            projectName: scanOpt.projectName || null,
            ticketPrefix: scanOpt.ticketPrefix || null,
            exclude: parseExcludeInput(scanOpt.exclude),
          });
          workspaceProfile = writeWorkspaceProfile(resolved, profile).profile;
        }
        sendJson(200, { ok: true, stats, workspaceProfile, scanSkipped: scanOpt.enabled !== true });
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
