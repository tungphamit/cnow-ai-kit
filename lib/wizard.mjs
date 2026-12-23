import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { COLORS, KIT_NAME, KIT_VERSION } from './constants.mjs';
import { loadAllProfiles } from './profile-composer.mjs';
import { loadModelPresets } from './model-compiler.mjs';
import { installKit } from './installer.mjs';
import { runInteractiveWorkspaceScan } from './workspace-scanner.mjs';
import {
  DEFAULT_MCP_SERVERS,
  initCodegraphIndex,
  installPlaywrightChromium,
} from './mcp-setup.mjs';

export async function runInteractiveWizard(targetDir) {
  const rl = readline.createInterface({ input, output });
  try {
    console.log(`\n${COLORS.bold}${COLORS.cyan}=== ${KIT_NAME} v${KIT_VERSION} — Interactive Setup Wizard ===${COLORS.reset}\n`);

    // 1. Chọn vị trí công việc
    const profiles = loadAllProfiles();
    const roleOrder = ['ba', 'uiux', 'developer', 'techlead', 'qc', 'devops'];
    console.log(`${COLORS.bold}1. Chọn vị trí công việc của bạn (nhập số, có thể ghép VD: 3,5 hoặc Enter = all):${COLORS.reset}`);
    roleOrder.forEach((id, i) => {
      const p = profiles[id];
      console.log(`   [${i + 1}] ${p.shortName.padEnd(12)} — ${p.description}`);
    });
    console.log(`   [7] All Roles    — Cài toàn bộ tri thức của 6 vị trí IT (mặc định)`);

    const roleAns = (await rl.question('\n→ Vị trí của bạn [7]: ')).trim();
    let selectedRoles = 'all';
    if (roleAns && roleAns !== '7') {
      const picks = roleAns
        .split(',')
        .map((s) => roleOrder[parseInt(s.trim(), 10) - 1])
        .filter(Boolean);
      if (picks.length > 0) selectedRoles = picks.join(',');
    }

    // 2. Chọn nền tảng AI
    const clientOptions = [
      { id: 'all', label: 'Tất cả IDE/CLI (Antigravity + Claude Code + VS Code + Cursor)' },
      { id: 'antigravity', label: 'Gemini Antigravity' },
      { id: 'claude', label: 'Claude Code CLI' },
      { id: 'vscode', label: 'VS Code (GitHub Copilot Instructions + Extensions)' },
      { id: 'cursor', label: 'Cursor IDE' },
      { id: 'app-bundle', label: 'Xuất gói App Bundle (Claude Projects / Gemini Gems cho BA & QC)' },
    ];
    console.log(`\n${COLORS.bold}2. Chọn công cụ AI bạn đang sử dụng (nhập số, có thể ghép VD: 2,6):${COLORS.reset}`);
    clientOptions.forEach((c, i) => {
      console.log(`   [${i + 1}] ${c.label}`);
    });

    const clientAns = (await rl.question('\n→ Công cụ AI [1]: ')).trim();
    let selectedClients = 'all';
    if (clientAns && clientAns !== '1') {
      const picks = clientAns
        .split(',')
        .map((s) => clientOptions[parseInt(s.trim(), 10) - 1]?.id)
        .filter(Boolean);
      if (picks.length > 0) selectedClients = picks.join(',');
    }

    // 3. Chọn Model AI Preset
    const presetsConfig = loadModelPresets();
    const presetIds = Object.keys(presetsConfig.presets);
    console.log(`\n${COLORS.bold}3. Chọn cấu hình Model AI mặc định cho Subagents:${COLORS.reset}`);
    presetIds.forEach((id, i) => {
      console.log(`   [${i + 1}] ${id.padEnd(14)} — ${presetsConfig.presets[id].label}`);
    });

    const modelAns = (await rl.question('\n→ Model Preset [1]: ')).trim();
    const selectedModel = presetIds[parseInt(modelAns, 10) - 1] || 'auto';

    // 4. Bật Guardrail Hooks?
    const hooksAns = (await rl.question('\n4. Bật Git & Governance Safety Hooks? (Y/n): ')).trim().toLowerCase();
    const includeHooks = hooksAns !== 'n' && hooksAns !== 'no';

    // 5. Chọn MCP Servers (Jira, Playwright, Chrome DevTools, CodeGraph)
    console.log(`\n${COLORS.bold}5. Chọn MCP Servers muốn cấu hình sẵn vào workspace:${COLORS.reset}`);
    console.log('   [1] Mặc định (Recommended)      — Playwright MCP + Chrome DevTools MCP + Jira Cloud (Atlassian OAuth)');
    console.log('   [2] Mặc định + CodeGraph        — Thêm CodeGraph MCP (AST/call-graph SQLite, tiết kiệm token tìm code)');
    console.log('   [3] Jira Server/DC + CodeGraph  — Playwright + Chrome DevTools + Jira Server/DC (uvx) + CodeGraph');
    console.log('   [4] Tất cả (5 servers)          — Playwright + Chrome DevTools + Jira Cloud + Jira Server/DC + CodeGraph');
    console.log('   [5] Bỏ qua                      — Không tạo file cấu hình MCP lúc này');
    const mcpAns = (await rl.question('\n→ Cấu hình MCP [1]: ')).trim();
    let includeMcp = true;
    let mcpServers = [...DEFAULT_MCP_SERVERS];
    if (mcpAns === '2') mcpServers = [...DEFAULT_MCP_SERVERS, 'codegraph'];
    else if (mcpAns === '3') mcpServers = ['playwright', 'chrome-devtools', 'jira-server', 'codegraph'];
    else if (mcpAns === '4') mcpServers = ['playwright', 'chrome-devtools', 'jira-cloud', 'jira-server', 'codegraph'];
    else if (mcpAns === '5') includeMcp = false;

    console.log('');
    const stats = installKit(targetDir, {
      role: selectedRoles,
      clients: selectedClients,
      model: selectedModel,
      includeHooks,
      includeMcp,
      mcpServers,
      roleExplicit: true,
      clientsExplicit: true,
      modelExplicit: true,
    });

    if (includeMcp && mcpServers.includes('playwright')) {
      const wantChromium = (await rl.question('\n→ Tải sẵn trình duyệt Chromium cho Playwright ngay? (y/N): ')).trim().toLowerCase();
      if (wantChromium === 'y' || wantChromium === 'yes') {
        const cr = installPlaywrightChromium();
        if (!cr.ok) {
          console.error(`${COLORS.yellow}⚠ Cài Chromium thất bại (${cr.error}). Chạy thủ công: npx -y playwright install chromium${COLORS.reset}`);
        }
      }
    }

    if (includeMcp && mcpServers.includes('codegraph')) {
      const wantCg = (await rl.question('\n→ Khởi tạo chỉ mục CodeGraph cho workspace hiện tại ngay (`codegraph init --local-only`)? (y/N): ')).trim().toLowerCase();
      if (wantCg === 'y' || wantCg === 'yes') {
        const cg = initCodegraphIndex(targetDir);
        if (!cg.ok) {
          console.error(`${COLORS.yellow}⚠ Khởi tạo CodeGraph thất bại (${cg.error}). Chạy thủ công: npx -y @colbymchenry/codegraph init --local-only${COLORS.reset}`);
        }
      }
    }

    // 6. Xin quyền & quét workspace lần đầu để khởi tạo hồ sơ tri thức dự án
    await runInteractiveWorkspaceScan(targetDir, { rl });
    return stats;
  } finally {
    rl.close();
  }
}
