import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { COLORS, KIT_NAME, KIT_VERSION } from './constants.mjs';
import { readManifest } from './fs-utils.mjs';
import { readWorkspaceProfile, WORKSPACE_PROFILE_MD_REL } from './workspace-scanner.mjs';
import { detectBrowserAndMcpStatus } from './mcp-setup.mjs';

function checkCommand(cmd, args = ['--version']) {
  const res = spawnSync(cmd, args, { encoding: 'utf8' });
  if (res.error || res.status !== 0) {
    return { ok: false, output: '' };
  }
  const firstLine = (res.stdout || res.stderr || '').trim().split('\n')[0] || 'ok';
  return { ok: true, output: firstLine };
}

export function runDoctor(targetDir) {
  const resolved = path.resolve(targetDir);
  let hasErrors = false;

  console.log(`${COLORS.bold}Global AI Kit Doctor — ${resolved}${COLORS.reset}\n`);

  // 1. Manifest & Workspace Profile
  console.log(`== 1. Trạng thái cài đặt ${KIT_NAME} & Hồ sơ Workspace ==`);
  const manifest = readManifest(resolved);
  const clients = manifest?.clients
    || (manifest?.target ? String(manifest.target).split(',').map((s) => s.trim()).filter(Boolean) : ['antigravity', 'claude']);
  const roles = manifest?.roles || ['all'];

  if (!manifest) {
    console.log(`  ${COLORS.yellow}⚠ Chưa tìm thấy .cnow-ai-kit.json (chạy lệnh init để cài đặt)${COLORS.reset}`);
  } else {
    console.log(`  ${COLORS.green}✓${COLORS.reset} Version : v${manifest.version} (Kit hiện tại: v${KIT_VERSION})`);
    console.log(`  ${COLORS.green}✓${COLORS.reset} Roles   : ${roles.join(', ')}`);
    console.log(`  ${COLORS.green}✓${COLORS.reset} Clients : ${clients.join(', ')}`);
    console.log(`  ${COLORS.green}✓${COLORS.reset} Model   : ${manifest.modelPreset || 'auto'}`);
    console.log(`  ${COLORS.green}✓${COLORS.reset} Files   : ${manifest.managedFiles?.length || 0} managed files`);
  }

  const wsProfile = readWorkspaceProfile(resolved);
  if (wsProfile) {
    console.log(
      `  ${COLORS.green}✓${COLORS.reset} Workspace Profile : ${wsProfile.workspaceType} (${wsProfile.summary?.projectCount || 0} dự án, quét lúc ${wsProfile.scannedAt})`,
    );
  } else {
    console.log(
      `  ${COLORS.yellow}⚠ Chưa có ${WORKSPACE_PROFILE_MD_REL} — chạy 'npx github:tungphamit/${KIT_NAME} scan' hoặc cấp quyền cho AI ở phiên đầu${COLORS.reset}`,
    );
  }

  // 2. Công cụ hệ thống (100% cross-platform Node.js — không bắt buộc python3/bash)
  console.log('\n== 2. Công cụ hệ thống ==');
  const tools = [
    { name: 'node', cmd: 'node', required: true },
    { name: 'git', cmd: 'git', required: true },
    { name: 'rg (ripgrep)', cmd: 'rg', required: false },
  ];

  for (const t of tools) {
    const res = checkCommand(t.cmd);
    if (res.ok) {
      console.log(`  ${COLORS.green}✓${COLORS.reset} ${t.name}: ${res.output}`);
    } else if (t.required) {
      console.log(`  ${COLORS.red}✗${COLORS.reset} ${t.name}: chưa cài đặt (bắt buộc cho Hooks & Governance scripts)`);
      hasErrors = true;
    } else {
      console.log(`  ${COLORS.yellow}⚠${COLORS.reset} ${t.name}: chưa cài đặt (khuyến nghị cài ripgrep)`);
    }
  }

  // 3. Kiểm tra Adapter theo Clients đã cài
  const hasWorkspaceCore = clients.some((c) => c !== 'app-bundle');
  console.log('\n== 3. Kiểm tra Adapter AI ==');
  const checks = [];
  if (hasWorkspaceCore) {
    checks.push(
      { label: 'Canonical AGENTS.md', rel: 'AGENTS.md' },
      { label: 'Harness² Manifest', rel: '.agents/harness.yaml' },
      { label: 'Global Engineering Suite Plugin', rel: '.agents/plugins/global-engineering-suite/plugin.json' },
    );
  }
  if (clients.includes('antigravity') || clients.includes('all')) {
    checks.push({ label: 'Antigravity GEMINI.md', rel: 'GEMINI.md' });
  }
  if (clients.includes('claude') || clients.includes('all')) {
    checks.push({ label: 'Claude CLAUDE.md', rel: 'CLAUDE.md' });
    if (manifest?.hooksEnabled !== false) {
      checks.push({ label: 'Claude .claude/settings.json', rel: '.claude/settings.json' });
    }
  }
  if (clients.includes('vscode') || clients.includes('all')) {
    checks.push({ label: 'VS Code Copilot Instructions', rel: '.github/copilot-instructions.md' });
  }
  if (clients.includes('cursor') || clients.includes('all')) {
    checks.push({ label: 'Cursor Core Rules', rel: '.cursor/rules/global-core.mdc' });
  }

  for (const item of checks) {
    const exists = fs.existsSync(path.join(resolved, item.rel));
    if (exists) {
      console.log(`  ${COLORS.green}✓${COLORS.reset} ${item.label} (${item.rel})`);
    } else {
      console.log(`  ${COLORS.red}✗${COLORS.reset} Thiếu ${item.label} (${item.rel})`);
      hasErrors = true;
    }
  }

  // 4. Chạy Governance & Harness² Surface Check (Node.js thuần)
  if (hasWorkspaceCore) {
    console.log('\n== 4. Kiểm toán Harness² c1..c8 & Context Budget ==');
    const surfaceScript = path.join(resolved, '.agents', 'scripts', 'check-governance.mjs');
    if (fs.existsSync(surfaceScript)) {
      const res = spawnSync(process.execPath, [surfaceScript], {
        cwd: resolved,
        encoding: 'utf8',
      });
      if (res.status === 0) {
        console.log(`  ${COLORS.green}✓${COLORS.reset} ${(res.stdout || '').trim() || 'Harness² c1..c8 surface đạt chuẩn'}`);
      } else {
        console.log(`  ${COLORS.red}✗${COLORS.reset} Governance / Harness² check thất bại:`);
        console.log((res.stdout || res.stderr || '').trim());
        hasErrors = true;
      }
    } else {
      console.log(`  ${COLORS.red}✗${COLORS.reset} Không tìm thấy .agents/scripts/check-governance.mjs`);
      hasErrors = true;
    }
  }

  // 5. Trạng thái MCP Servers (Jira, Playwright, Chrome DevTools, CodeGraph) & Trình duyệt
  const mcpStatus = detectBrowserAndMcpStatus(resolved);
  console.log('\n== 5. MCP Servers (Jira, Playwright, Chrome DevTools, CodeGraph) & Trình duyệt ==');
  console.log(
    mcpStatus.npxAvailable
      ? `  ${COLORS.green}✓${COLORS.reset} npx: sẵn sàng (dùng cho @playwright/mcp, chrome-devtools-mcp & @colbymchenry/codegraph)`
      : `  ${COLORS.yellow}⚠${COLORS.reset} npx: không tìm thấy trong PATH`,
  );
  console.log(
    mcpStatus.chromeInstalled
      ? `  ${COLORS.green}✓${COLORS.reset} Chrome/Chromium hệ thống: sẵn sàng (${mcpStatus.chromeBinary})`
      : `  ${COLORS.yellow}⚠${COLORS.reset} Chrome/Chromium hệ thống: chưa phát hiện ở đường dẫn chuẩn (cần cho chrome-devtools-mcp)`,
  );
  console.log(
    mcpStatus.playwrightChromiumInstalled
      ? `  ${COLORS.green}✓${COLORS.reset} Playwright Chromium cache: đã cài sẵn`
      : `  ${COLORS.yellow}⚠${COLORS.reset} Playwright Chromium cache: chưa cài sẵn (chạy 'npx -y playwright install chromium' hoặc 'mcp-setup --install-chromium')`,
  );
  console.log(
    mcpStatus.codegraphInstalled
      ? `  ${COLORS.green}✓${COLORS.reset} CodeGraph CLI: sẵn sàng (${mcpStatus.codegraphBinary})`
      : `  ${COLORS.dim}ℹ${COLORS.reset} CodeGraph CLI: chưa cài local binary (có thể dùng qua npx @colbymchenry/codegraph hoặc cài nhanh từ install.sh)`,
  );
  console.log(
    mcpStatus.codegraphIndexed
      ? `  ${COLORS.green}✓${COLORS.reset} CodeGraph Index (.codegraph/codegraph.db): đã khởi tạo`
      : `  ${COLORS.dim}ℹ${COLORS.reset} CodeGraph Index: chưa khởi tạo (chạy 'codegraph init --local-only' hoặc 'mcp-setup --servers codegraph --init-codegraph')`,
  );
  console.log(
    mcpStatus.uvxAvailable
      ? `  ${COLORS.green}✓${COLORS.reset} uvx: sẵn sàng (dùng cho Jira Server/DC sooperset/mcp-atlassian)`
      : `  ${COLORS.dim}ℹ${COLORS.reset} uvx: chưa cài (chỉ cần nếu dùng Jira Server/DC local; Jira Cloud dùng OAuth trực tiếp không cần uvx)`,
  );
  for (const cf of mcpStatus.configFiles) {
    if (cf.exists) {
      console.log(`  ${COLORS.green}✓${COLORS.reset} ${cf.client} (${cf.rel}): ${cf.servers.join(', ') || '(rỗng)'}`);
    }
  }

  // 6. Recommended Plugins & MCP Servers
  const recPath = path.join(resolved, '.agents', 'recommended-plugins.json');
  if (fs.existsSync(recPath)) {
    console.log('\n== 6. Plugins & MCP Servers khuyến nghị ==');
    try {
      const rec = JSON.parse(fs.readFileSync(recPath, 'utf8'));
      for (const p of rec.plugins || []) {
        const badge = p.priority === 'recommended' ? `${COLORS.cyan}[Khuyến nghị]${COLORS.reset}` : `${COLORS.dim}[Tùy chọn]${COLORS.reset}`;
        console.log(`  • ${COLORS.bold}${p.name}${COLORS.reset} ${badge} — ${p.purpose}`);
      }
    } catch {
      console.log(`  ${COLORS.yellow}⚠ Không đọc được .agents/recommended-plugins.json${COLORS.reset}`);
    }
  }

  console.log('');
  if (hasErrors) {
    console.log(`${COLORS.red}${COLORS.bold}DOCTOR FAIL${COLORS.reset} — Vui lòng xử lý các mục ✗ ở trên.`);
    return 1;
  }
  console.log(`${COLORS.green}${COLORS.bold}DOCTOR OK${COLORS.reset} — Workspace đã sẵn sàng (${roles.join(', ')} | ${clients.join(', ')}).`);
  return 0;
}
