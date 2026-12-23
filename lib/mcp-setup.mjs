import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { COLORS, KIT_NAME } from './constants.mjs';
import { readManifest, removeEmptyDirs, writeManifest } from './fs-utils.mjs';

export const DEFAULT_MCP_SERVERS = ['playwright', 'chrome-devtools', 'jira-cloud'];

export const MCP_CATALOG = {
  playwright: {
    id: 'playwright',
    serverKey: 'playwright',
    label: 'Playwright MCP (@playwright/mcp)',
    category: 'browser-qa',
    description: 'Tự động hóa trình duyệt đa bước, kiểm thử E2E & thao tác DOM theo accessibility tree (Microsoft chính chủ).',
    claude: {
      command: 'npx',
      args: ['-y', '@playwright/mcp@latest'],
    },
    cursor: {
      command: 'npx',
      args: ['-y', '@playwright/mcp@latest'],
    },
    vscode: {
      type: 'stdio',
      command: 'npx',
      args: ['-y', '@playwright/mcp@latest'],
    },
    antigravity: {
      command: 'npx',
      args: ['-y', '@playwright/mcp@latest'],
    },
  },
  'chrome-devtools': {
    id: 'chrome-devtools',
    serverKey: 'chrome-devtools',
    label: 'Chrome DevTools MCP (chrome-devtools-mcp)',
    category: 'browser-debug',
    description: 'Inspect Console, Network, Performance/Core Web Vitals (LCP/CLS/INP), DOM, CSS và chụp screenshot trực tiếp trên Chrome (Google chính chủ).',
    claude: {
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp@latest'],
    },
    cursor: {
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp@latest'],
    },
    vscode: {
      type: 'stdio',
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp@latest'],
    },
    antigravity: {
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp@latest'],
    },
  },
  'jira-cloud': {
    id: 'jira-cloud',
    serverKey: 'atlassian',
    label: 'Jira & Confluence Cloud MCP (Atlassian Official Remote OAuth)',
    category: 'issue-tracker',
    description: 'Kết nối trực tiếp Jira Cloud & Confluence Cloud qua OAuth 2.1 (https://mcp.atlassian.com/v2/mcp) — không cần lưu API token.',
    claude: {
      type: 'http',
      url: 'https://mcp.atlassian.com/v2/mcp',
    },
    cursor: {
      url: 'https://mcp.atlassian.com/v2/mcp',
    },
    vscode: {
      type: 'http',
      url: 'https://mcp.atlassian.com/v2/mcp',
    },
    antigravity: {
      serverUrl: 'https://mcp.atlassian.com/v2/mcp',
    },
  },
  'jira-server': {
    id: 'jira-server',
    serverKey: 'jira-atlassian',
    label: 'Jira Server / Data Center & Cloud Local MCP (sooperset/mcp-atlassian)',
    category: 'issue-tracker',
    description: 'Chạy local qua uvx (sooperset/mcp-atlassian) hỗ trợ Jira Server/Data Center (PAT) và Jira Cloud (API Token) dùng biến môi trường an toàn.',
    claude: {
      command: 'uvx',
      args: ['mcp-atlassian'],
      env: {
        JIRA_URL: '${JIRA_URL}',
        JIRA_USERNAME: '${JIRA_USERNAME}',
        JIRA_API_TOKEN: '${JIRA_API_TOKEN}',
      },
    },
    cursor: {
      command: 'uvx',
      args: ['mcp-atlassian'],
      env: {
        JIRA_URL: '${env:JIRA_URL}',
        JIRA_USERNAME: '${env:JIRA_USERNAME}',
        JIRA_API_TOKEN: '${env:JIRA_API_TOKEN}',
      },
    },
    vscode: {
      type: 'stdio',
      command: 'uvx',
      args: ['mcp-atlassian'],
      env: {
        JIRA_URL: '${env:JIRA_URL}',
        JIRA_USERNAME: '${env:JIRA_USERNAME}',
        JIRA_API_TOKEN: '${env:JIRA_API_TOKEN}',
      },
    },
    antigravity: {
      command: 'uvx',
      args: ['mcp-atlassian'],
      env: {
        JIRA_URL: '<https://your-jira.company.com>',
        JIRA_USERNAME: '<your-email-or-username>',
        JIRA_API_TOKEN: '<set-via-env-or-PAT-never-commit>',
      },
    },
  },
  codegraph: {
    id: 'codegraph',
    serverKey: 'codegraph',
    label: 'CodeGraph MCP (@colbymchenry/codegraph)',
    category: 'code-intelligence',
    description: 'Đồ thị AST + call-graph SQLite WAL & auto-sync (1 MCP tool codegraph_explore), trả source + blast radius 1 lượt giúp giảm mạnh token grep/đọc file (MIT, --no-telemetry).',
    claude: {
      command: 'npx',
      args: ['-y', '@colbymchenry/codegraph', 'serve', '--mcp', '--no-telemetry'],
    },
    cursor: {
      command: 'npx',
      args: ['-y', '@colbymchenry/codegraph', 'serve', '--mcp', '--no-telemetry'],
    },
    vscode: {
      type: 'stdio',
      command: 'npx',
      args: ['-y', '@colbymchenry/codegraph', 'serve', '--mcp', '--no-telemetry'],
    },
    antigravity: {
      command: 'npx',
      args: ['-y', '@colbymchenry/codegraph', 'serve', '--mcp', '--no-telemetry'],
    },
  },
};

export const VALID_MCP_SERVER_IDS = Object.keys(MCP_CATALOG);
export const MANAGED_MCP_KEYS = [...new Set(Object.values(MCP_CATALOG).map((item) => item.serverKey))];

export function resolveMcpServerIds(inputList) {
  if (inputList == null || inputList === '') return [...DEFAULT_MCP_SERVERS];
  if (Array.isArray(inputList) && inputList.length === 0) return [];
  const raw = Array.isArray(inputList) ? inputList : String(inputList).split(',');
  const tokens = [...new Set(raw.map((s) => s.trim().toLowerCase()).filter(Boolean))];
  if (tokens.length === 0) return [];
  if (tokens.includes('all')) return [...VALID_MCP_SERVER_IDS];
  if (tokens.includes('none')) return [];

  for (const t of tokens) {
    if (!MCP_CATALOG[t]) {
      throw new Error(
        `MCP server không hợp lệ: '${t}'. Hỗ trợ: ${VALID_MCP_SERVER_IDS.join(', ')}, all, none`,
      );
    }
  }
  return tokens;
}

function checkBin(cmd) {
  const r = spawnSync(cmd, ['--version'], {
    encoding: 'utf8',
    shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(cmd),
  });
  return !r.error && r.status === 0;
}

/**
 * Tìm binary CodeGraph ưu tiên từ PATH trước, sau đó kiểm tra thư mục cài standalone.
 */
export function resolveCodegraphBinary() {
  const isWin = process.platform === 'win32';
  const binName = isWin ? 'codegraph.exe' : 'codegraph';
  if (checkBin(binName)) return binName;
  if (isWin && checkBin('codegraph.cmd')) return 'codegraph.cmd';

  const home = os.homedir();
  const candidates = [
    path.join(home, '.local', 'bin', binName),
    path.join(home, '.codegraph', 'current', 'bin', binName),
  ];
  return candidates.find((p) => fs.existsSync(p) && checkBin(p)) || null;
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function mergeJsonMcpFile(fullPath, rootKey, entriesMap, options = {}) {
  const { dryRun = false } = options;
  const existing = readJsonSafe(fullPath);
  const currentServers =
    existing[rootKey] && typeof existing[rootKey] === 'object' ? { ...existing[rootKey] } : {};

  for (const [serverKey, serverConfig] of Object.entries(entriesMap)) {
    currentServers[serverKey] = serverConfig;
  }

  const merged = { ...existing, [rootKey]: currentServers };
  if (!dryRun) {
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  }
  return Object.keys(entriesMap);
}

/**
 * Gộp cấu hình MCP (không ghi đè MCP riêng của người dùng) cho các AI clients đang dùng.
 */
export function applyMcpConfigs(targetDir, options = {}) {
  const {
    servers = DEFAULT_MCP_SERVERS,
    clients = ['antigravity', 'claude', 'vscode', 'cursor'],
    dryRun = false,
  } = options;

  const resolved = path.resolve(targetDir);
  const selectedIds = resolveMcpServerIds(servers);
  const clientSet = new Set(Array.isArray(clients) ? clients : [clients]);
  const hasAll = clientSet.has('all');
  const updatedFiles = [];

  if (selectedIds.length === 0) {
    if (!dryRun) {
      const existingManifest = readManifest(resolved);
      if (existingManifest) {
        existingManifest.mcpServers = [];
        existingManifest.updatedAt = new Date().toISOString();
        writeManifest(resolved, existingManifest, { dryRun });
      }
    }
    return { selectedIds: [], updatedFiles: [] };
  }

  const buildEntries = (clientKey) => {
    const map = {};
    for (const id of selectedIds) {
      const def = MCP_CATALOG[id];
      if (def?.[clientKey]) {
        map[def.serverKey] = def[clientKey];
      }
    }
    return map;
  };

  if (hasAll || clientSet.has('claude')) {
    const rel = '.mcp.json';
    mergeJsonMcpFile(path.join(resolved, rel), 'mcpServers', buildEntries('claude'), { dryRun });
    updatedFiles.push(rel);
  }

  if (hasAll || clientSet.has('cursor')) {
    const rel = '.cursor/mcp.json';
    mergeJsonMcpFile(path.join(resolved, rel), 'mcpServers', buildEntries('cursor'), { dryRun });
    updatedFiles.push(rel);
  }

  if (hasAll || clientSet.has('vscode')) {
    const rel = '.vscode/mcp.json';
    mergeJsonMcpFile(path.join(resolved, rel), 'servers', buildEntries('vscode'), { dryRun });
    updatedFiles.push(rel);
  }

  if (hasAll || clientSet.has('antigravity')) {
    const rel = '.agents/mcp-config.antigravity.example.json';
    const agyPayload = {
      _comment: 'Sao chép các mục cần thiết vào ~/.gemini/config/mcp_config.json (hoặc cài qua Antigravity Marketplace). Tuyệt đối không commit API token thật lên Git.',
      mcpServers: buildEntries('antigravity'),
    };
    if (!dryRun) {
      const full = path.join(resolved, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, JSON.stringify(agyPayload, null, 2) + '\n', 'utf8');
    }
    updatedFiles.push(rel);
  }

  // Đồng bộ manifest khi workspace đã cài kit để Web UI và lệnh upgrade giữ nguyên cấu hình MCP mới
  if (!dryRun) {
    const existingManifest = readManifest(resolved);
    if (existingManifest) {
      existingManifest.mcpManaged = true;
      existingManifest.mcpServers = selectedIds;
      existingManifest.mcpFiles = updatedFiles;
      existingManifest.updatedAt = new Date().toISOString();
      writeManifest(resolved, existingManifest, { dryRun });
    }
  }

  return { selectedIds, updatedFiles };
}

/**
 * Gỡ sạch các entry MCP do kit quản lý khi uninstall, giữ nguyên 100% MCP server riêng của user.
 */
export function cleanManagedMcpConfigs(targetDir, options = {}) {
  const { dryRun = false } = options;
  const resolved = path.resolve(targetDir);
  const cleanedFiles = [];

  const targets = [
    { rel: '.mcp.json', rootKey: 'mcpServers' },
    { rel: '.cursor/mcp.json', rootKey: 'mcpServers' },
    { rel: '.vscode/mcp.json', rootKey: 'servers' },
  ];

  for (const t of targets) {
    const fullPath = path.join(resolved, t.rel);
    if (!fs.existsSync(fullPath)) continue;
    const parsed = readJsonSafe(fullPath);
    if (!parsed[t.rootKey] || typeof parsed[t.rootKey] !== 'object') continue;

    let changed = false;
    for (const key of MANAGED_MCP_KEYS) {
      if (key in parsed[t.rootKey]) {
        delete parsed[t.rootKey][key];
        changed = true;
      }
    }

    if (!changed) continue;
    cleanedFiles.push(t.rel);

    if (Object.keys(parsed[t.rootKey]).length === 0) {
      delete parsed[t.rootKey];
    }

    if (!dryRun) {
      if (Object.keys(parsed).length === 0) {
        fs.unlinkSync(fullPath);
        removeEmptyDirs(path.dirname(fullPath), resolved);
      } else {
        fs.writeFileSync(fullPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
      }
    }
  }

  const agyExample = path.join(resolved, '.agents', 'mcp-config.antigravity.example.json');
  if (fs.existsSync(agyExample)) {
    cleanedFiles.push('.agents/mcp-config.antigravity.example.json');
    if (!dryRun) {
      fs.unlinkSync(agyExample);
      removeEmptyDirs(path.dirname(agyExample), resolved);
    }
  }

  return cleanedFiles;
}

/**
 * Kiểm tra trạng thái trình duyệt Chrome/Chromium, Playwright cache & file cấu hình MCP trong workspace.
 */
export function detectBrowserAndMcpStatus(targetDir) {
  const resolved = path.resolve(targetDir);
  const home = os.homedir();

  const playwrightCacheDirs = [
    path.join(home, 'Library', 'Caches', 'ms-playwright'),
    path.join(home, '.cache', 'ms-playwright'),
    path.join(home, 'AppData', 'Local', 'ms-playwright'),
  ];
  let playwrightChromiumInstalled = false;
  for (const dir of playwrightCacheDirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      const entries = fs.readdirSync(dir);
      if (entries.some((e) => e.startsWith('chromium'))) {
        playwrightChromiumInstalled = true;
        break;
      }
    } catch {
      // Bỏ qua lỗi đọc thư mục cache
    }
  }

  const chromeCandidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const chromeBinary = chromeCandidates.find((p) => fs.existsSync(p)) || null;

  const isWin = process.platform === 'win32';
  const npxBin = isWin ? 'npx.cmd' : 'npx';
  const uvxBin = isWin ? 'uvx.exe' : 'uvx';
  const codegraphBinary = resolveCodegraphBinary();
  const codegraphIndexed = fs.existsSync(path.join(resolved, '.codegraph', 'codegraph.db'));

  const configFiles = [
    { rel: '.mcp.json', rootKey: 'mcpServers', client: 'Claude Code' },
    { rel: '.cursor/mcp.json', rootKey: 'mcpServers', client: 'Cursor' },
    { rel: '.vscode/mcp.json', rootKey: 'servers', client: 'VS Code' },
    { rel: '.agents/mcp-config.antigravity.example.json', rootKey: 'mcpServers', client: 'Antigravity (mẫu)' },
  ].map((item) => {
    const full = path.join(resolved, item.rel);
    if (!fs.existsSync(full)) return { ...item, exists: false, servers: [] };
    const json = readJsonSafe(full);
    const keys = json[item.rootKey] && typeof json[item.rootKey] === 'object' ? Object.keys(json[item.rootKey]) : [];
    return { ...item, exists: true, servers: keys };
  });

  return {
    npxAvailable: checkBin(npxBin),
    uvxAvailable: checkBin(uvxBin),
    chromeInstalled: Boolean(chromeBinary),
    chromeBinary,
    playwrightChromiumInstalled,
    codegraphInstalled: Boolean(codegraphBinary),
    codegraphBinary,
    codegraphIndexed,
    configFiles,
  };
}

/**
 * Khởi tạo chỉ mục CodeGraph cục bộ (`--local-only`, tắt telemetry trước khi index).
 * Truyền `cwd: resolved` thay vì nối đường dẫn vào shell để tránh lỗi quoting & CVE-2024-27980 trên Windows.
 */
export function initCodegraphIndex(targetDir, { dryRun = false } = {}) {
  const resolved = path.resolve(targetDir);
  const isWin = process.platform === 'win32';
  const localBin = resolveCodegraphBinary();
  const cmd = localBin || (isWin ? 'npx.cmd' : 'npx');
  const prefixArgs = localBin ? [] : ['-y', '@colbymchenry/codegraph'];
  const useShell = isWin && /\.(cmd|bat)$/i.test(cmd);

  if (dryRun) {
    console.log(`${COLORS.cyan}[DRY-RUN] (cwd: ${resolved}) Sẽ chạy: ${cmd} ${[...prefixArgs, 'telemetry', 'off'].join(' ')} && ${cmd} ${[...prefixArgs, 'init', '--yes', '--local-only'].join(' ')}${COLORS.reset}`);
    return { ok: true, dryRun: true };
  }

  console.log(`\n${COLORS.cyan}Đang tắt telemetry & khởi tạo chỉ mục CodeGraph cho ${resolved}...${COLORS.reset}`);
  const spawnOpts = { cwd: resolved, stdio: 'inherit', shell: useShell };
  const telRes = spawnSync(cmd, [...prefixArgs, 'telemetry', 'off'], spawnOpts);
  if (telRes.error || telRes.status !== 0) {
    return { ok: false, error: telRes.error?.message || `telemetry off exit ${telRes.status}` };
  }
  const res = spawnSync(cmd, [...prefixArgs, 'init', '--yes', '--local-only'], spawnOpts);
  if (res.error || res.status !== 0) {
    return { ok: false, error: res.error?.message || `Exit code ${res.status}` };
  }
  return { ok: true };
}

/**
 * Cài sẵn trình duyệt Chromium cho Playwright (chỉ chạy khi người dùng yêu cầu).
 */
export function installPlaywrightChromium({ dryRun = false } = {}) {
  if (dryRun) {
    console.log(`${COLORS.cyan}[DRY-RUN] Sẽ chạy: npx -y playwright install chromium${COLORS.reset}`);
    return { ok: true, dryRun: true };
  }
  console.log(`\n${COLORS.cyan}Đang tải & cài đặt Chromium cho Playwright (npx -y playwright install chromium)...${COLORS.reset}`);
  const res = spawnSync('npx', ['-y', 'playwright', 'install', 'chromium'], {
    stdio: 'inherit',
  });
  if (res.error || res.status !== 0) {
    return { ok: false, error: res.error?.message || `Exit code ${res.status}` };
  }
  return { ok: true };
}

/**
 * Phiên cấu hình MCP tương tác trên terminal (`mcp-setup`).
 */
export async function runInteractiveMcpSetup(targetDir, options = {}) {
  const {
    rl: externalRl = null,
    clients = ['antigravity', 'claude', 'vscode', 'cursor'],
    serversExplicit = null,
    installChromium = false,
    initCodegraph = false,
    dryRun = false,
  } = options;

  const resolved = path.resolve(targetDir);

  if (serversExplicit !== null) {
    let effectiveServers = resolveMcpServerIds(serversExplicit);
    if (initCodegraph && !effectiveServers.includes('codegraph')) {
      effectiveServers = [...effectiveServers, 'codegraph'];
    }
    const res = applyMcpConfigs(resolved, { servers: effectiveServers, clients, dryRun });
    printMcpSetupSummary(res, dryRun);
    if (installChromium && res.selectedIds.includes('playwright')) {
      const cr = installPlaywrightChromium({ dryRun });
      if (!cr.ok) {
        console.error(`${COLORS.yellow}⚠ Không thể cài tự động Chromium (${cr.error}). Chạy thủ công: npx -y playwright install chromium${COLORS.reset}`);
      }
    }
    if (initCodegraph && res.selectedIds.includes('codegraph')) {
      const cg = initCodegraphIndex(resolved, { dryRun });
      if (!cg.ok) {
        console.error(`${COLORS.yellow}⚠ Không thể khởi tạo CodeGraph tự động (${cg.error}). Chạy thủ công: npx -y @colbymchenry/codegraph init --local-only${COLORS.reset}`);
      }
    }
    return res;
  }

  const rl = externalRl || readline.createInterface({ input, output });
  try {
    console.log(`\n${COLORS.bold}${COLORS.cyan}=== Cấu Hình MCP Servers (Jira, Playwright, Chrome DevTools & CodeGraph) ===${COLORS.reset}`);
    console.log('  Chọn các MCP Server muốn tích hợp vào workspace (nhập số phân tách dấu phẩy, Enter = mặc định 1,2,3):\n');
    console.log(`   [1] ${COLORS.bold}playwright${COLORS.reset}       — Playwright MCP (@playwright/mcp@latest) cho kiểm thử E2E & thao tác trình duyệt`);
    console.log(`   [2] ${COLORS.bold}chrome-devtools${COLORS.reset}  — Chrome DevTools MCP (chrome-devtools-mcp@latest) cho Console/Network/CWV/DOM debug`);
    console.log(`   [3] ${COLORS.bold}jira-cloud${COLORS.reset}       — Atlassian Official Remote MCP (Jira & Confluence Cloud — OAuth 2.1, không cần token)`);
    console.log(`   [4] ${COLORS.bold}jira-server${COLORS.reset}      — sooperset/mcp-atlassian qua uvx (Jira Server/Data Center PAT & Jira Cloud API Token)`);
    console.log(`   [5] ${COLORS.bold}codegraph${COLORS.reset}        — CodeGraph MCP (@colbymchenry/codegraph) đồ thị AST + call-graph giảm token tìm code (--no-telemetry)`);
    console.log(`   [6] Bỏ qua           — Không cấu hình MCP lúc này`);

    const pickOrder = ['playwright', 'chrome-devtools', 'jira-cloud', 'jira-server', 'codegraph'];
    const ans = (await rl.question('\n→ Chọn MCP Servers [1,2,3]: ')).trim();
    if (ans === '6' || ans.toLowerCase() === 'none' || ans.toLowerCase() === 'skip') {
      console.log(`${COLORS.yellow}⚠ Đã bỏ qua bước cấu hình MCP. Bạn có thể chạy lại sau bằng: npx github:tungphamit/${KIT_NAME} mcp-setup${COLORS.reset}`);
      return { selectedIds: [], updatedFiles: [] };
    }

    let selected = [...DEFAULT_MCP_SERVERS];
    if (ans) {
      const picked = ans
        .split(',')
        .map((n) => pickOrder[parseInt(n.trim(), 10) - 1])
        .filter(Boolean);
      if (picked.length > 0) selected = [...new Set(picked)];
    }

    const res = applyMcpConfigs(resolved, { servers: selected, clients, dryRun });
    printMcpSetupSummary(res, dryRun);

    if (selected.includes('playwright')) {
      const wantChromium = installChromium
        ? 'y'
        : (await rl.question('\n→ Tải sẵn trình duyệt Chromium cho Playwright ngay bây giờ (`npx -y playwright install chromium`)? (y/N): '))
            .trim()
            .toLowerCase();
      if (wantChromium === 'y' || wantChromium === 'yes') {
        const cr = installPlaywrightChromium({ dryRun });
        if (!cr.ok) {
          console.error(`${COLORS.yellow}⚠ Cài Chromium thất bại (${cr.error}). Bạn có thể thử lại sau bằng: npx -y playwright install chromium${COLORS.reset}`);
        }
      }
    }

    if (selected.includes('codegraph')) {
      const wantCodegraphInit = initCodegraph
        ? 'y'
        : (await rl.question('\n→ Khởi tạo chỉ mục CodeGraph cho workspace hiện tại ngay (`codegraph init --local-only`, tắt telemetry)? (y/N): '))
            .trim()
            .toLowerCase();
      if (wantCodegraphInit === 'y' || wantCodegraphInit === 'yes') {
        const cg = initCodegraphIndex(resolved, { dryRun });
        if (!cg.ok) {
          console.error(`${COLORS.yellow}⚠ Khởi tạo CodeGraph thất bại (${cg.error}). Chạy thủ công: npx -y @colbymchenry/codegraph init --local-only${COLORS.reset}`);
        }
      }
    }

    return res;
  } finally {
    if (!externalRl) rl.close();
  }
}

function printMcpSetupSummary(res, dryRun) {
  const prefix = dryRun ? '[DRY-RUN] ' : '';
  console.log(`\n${COLORS.green}${COLORS.bold}✓ ${prefix}Đã cấu hình MCP Servers (${res.selectedIds.join(', ')}):${COLORS.reset}`);
  for (const f of res.updatedFiles) {
    console.log(`  • ${f}`);
  }
  console.log(`\n${COLORS.cyan}Hướng dẫn kích hoạt kết nối:${COLORS.reset}`);
  if (res.selectedIds.includes('jira-cloud')) {
    console.log('  • Jira Cloud (OAuth): Trong Claude Code gõ `/mcp` → chọn `atlassian` → đăng nhập trình duyệt; trên Antigravity cài plugin `atlassian-twg-cli` hoặc thêm `https://mcp.atlassian.com/v2/mcp`.');
  }
  if (res.selectedIds.includes('jira-server')) {
    console.log('  • Jira Server/DC: Khai báo biến môi trường `JIRA_URL`, `JIRA_USERNAME`, `JIRA_API_TOKEN` (hoặc `JIRA_PERSONAL_TOKEN` cho PAT) trong shell trước khi mở IDE — tuyệt đối không commit token vào `.mcp.json`.');
  }
  if (res.selectedIds.includes('codegraph')) {
    console.log('  • CodeGraph: Tạo chỉ mục lần đầu bằng `npx -y @colbymchenry/codegraph init --local-only` (hoặc cài binary nhanh: `curl -fsSL https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.sh | sh && codegraph telemetry off`). Có thể thêm file `codegraph.json` để loại trừ thư mục thử nghiệm/vendor.');
  }
  console.log('  • Xem hướng dẫn chi tiết từng nền tảng: `.agents/docs/MCP-SETUP-GUIDE.md`');
}
