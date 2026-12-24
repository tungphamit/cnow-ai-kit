#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  COLORS,
  KIT_GITHUB_REPO,
  KIT_NAME,
  KIT_VERSION,
  TEMPLATES_DIR,
} from '../lib/constants.mjs';
import { installKit } from '../lib/installer.mjs';
import { runDoctor } from '../lib/doctor.mjs';
import { uninstallKit } from '../lib/uninstaller.mjs';
import { runInteractiveWizard } from '../lib/wizard.mjs';
import { startWebUi } from '../lib/web-ui.mjs';
import {
  checkUpdate,
  handleModelCommand,
  printWorkspaceDiff,
  rollbackLastBackup,
} from '../lib/version-manager.mjs';
import { runContribute } from '../lib/contributor.mjs';
import { loadAllProfiles } from '../lib/profile-composer.mjs';
import { initSpecWorkspace, printSpecStatus } from '../lib/spec-manager.mjs';
import { startMcpStdioServer } from '../lib/mcp-server.mjs';
import { runInteractiveWorkspaceScan } from '../lib/workspace-scanner.mjs';
import {
  DEFAULT_MCP_SERVERS,
  initCodegraphIndex,
  installPlaywrightChromium,
  resolveMcpServerIds,
  runInteractiveMcpSetup,
} from '../lib/mcp-setup.mjs';

function printHelp() {
  console.log(`
${COLORS.bold}${KIT_NAME} v${KIT_VERSION}${COLORS.reset}
Chuẩn AI Governance Global (Project-Agnostic), Skills, Rules, Harness² & Workspace Auto-Discovery cho 6 vị trí IT.
Hỗ trợ ${COLORS.cyan}Claude Code, Gemini Antigravity, VS Code, Cursor & App Bundle (Claude Projects / Gemini Gems)${COLORS.reset}.

${COLORS.bold}Cách dùng:${COLORS.reset}
  npx github:${KIT_GITHUB_REPO} <command> [options]

${COLORS.bold}Commands:${COLORS.reset}
  init          Cài đặt theo vai trò/AI tool/model (tự hỏi lựa chọn quét dự án khi chạy terminal; hỗ trợ --scan, --deep, --no-scan)
  scan          Xin quyền & quét workspace (Standard hoặc --deep thêm ORM/Schema & API) để nạp hồ sơ ghi nhớ dự án
  ui            Mở Local Web UI trực quan trên trình duyệt (1-click cài đặt + chọn quét dự án & nạp dữ liệu)
  wizard        Mở Interactive CLI Wizard chọn từng bước trên terminal (kèm bước xin quyền quét workspace)
  update        Cập nhật lên phiên bản hiện tại (alias: upgrade) — giữ nguyên role/client/model cũ
  check-update  Kiểm tra bản phát hành mới nhất (SemVer tags) trên GitHub
  diff          Xem các file đã chỉnh sửa cục bộ & kiến thức mới tạo chưa đóng góp
  rollback      Khôi phục file đã sửa tay từ bản sao lưu trước lần upgrade gần nhất
  model         Quản lý Model AI Preset (model list | model set <preset>)
  contribute    Kiểm toán & mở Pull Request đóng góp bài học/skill mới lên GitHub
  spec          Quản lý quy trình SDD theo mã Ticket (spec init PROJ-101 | spec status PROJ-101)
  mcp-setup     Cấu hình & cài đặt MCP Servers (Jira Cloud/Server, Playwright + Chromium, Chrome DevTools, CodeGraph) cho các IDE/CLI
  mcp           Chạy Workspace Read-Only MCP Server (stdio JSON-RPC cho Claude Code & Antigravity)
  doctor        Kiểm tra sức khỏe cài đặt, hồ sơ workspace, Harness² c1..c8 và trạng thái MCP/Playwright/Chrome
  list          Liệt kê 6 Role Profiles, Skills, Rules, Subagents & Experience Domains
  uninstall     Gỡ sạch các file do ${KIT_NAME} quản lý (bảo toàn cấu hình riêng của user)

${COLORS.bold}Options:${COLORS.reset}
  --role <ba|uiux|developer|techlead|qc|devops|all>   Chọn 1 hoặc ghép nhiều vai trò (VD: developer,qc)
  --clients <antigravity|claude|vscode|cursor|app-bundle|all>  Chọn công cụ AI (alias: --target)
  --model <auto|hybrid|gemini-neon|gemini-carbon|claude-5.6|gpt-6.3-astra|claude-opus|claude-sonnet|claude-haiku|gemini-pro|gemini-flash>
  --dir <path>                 Thư mục workspace đích (mặc định: thư mục hiện tại)
  --exclude <dirs>             Danh sách thư mục bỏ qua khi chạy scan (phân tách dấu phẩy; tự động đọc thêm từ codegraph.json & .cnow-scan-ignore)
  -i, --interactive            Chạy Interactive Wizard khi dùng lệnh init
  --scan                       Bắt buộc chạy bước hỏi/quét dự án & nạp dữ liệu sau khi init
  --no-scan                    Bỏ qua hoàn toàn bước hỏi quét dự án sau khi init
  --deep                       Bật chế độ quét sâu (thêm cấu trúc ORM/Schema & Kiến trúc API, vẫn bỏ qua .env/secrets)
  -y, --yes                    Xác nhận cấp quyền quét workspace không hỏi lại (dùng cho CI/non-interactive)
  --port <number>              Cổng cho lệnh ui (mặc định: 4310)
  --no-open                    Không tự mở trình duyệt khi chạy lệnh ui
  --push                       Tự động push nhánh & mở PR khi chạy contribute
  --title "<text>"             Tiêu đề PR/commit cho lệnh contribute
  --no-hooks                   Bỏ qua cài đặt PreToolUse/PostToolUse hooks
  --all-skills                 Cài thêm toàn bộ Optional Skill Packs (mặc định chỉ cài 6–12 Core Skills/role chống Skill Shadowing)
  --no-mcp                     Bỏ qua tự động tạo/merge file cấu hình MCP (.mcp.json, .cursor/mcp.json, .vscode/mcp.json)
  --mcp <list>                 Chọn danh sách MCP khi init/mcp-setup: playwright,chrome-devtools,jira-cloud,jira-server,codegraph,all,none
  --install-chromium           Tải & cài sẵn trình duyệt Chromium cho Playwright (npx -y playwright install chromium)
  --init-codegraph             Tắt telemetry & khởi tạo chỉ mục CodeGraph (.codegraph/) cho workspace khi chọn MCP codegraph
  --dry-run                    Xem trước thay đổi mà không ghi file
  -v, --version                Hiển thị phiên bản
  -h, --help                   Hiển thị hướng dẫn
`);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const positional = [];
  const opts = {
    role: 'all',
    roleExplicit: false,
    clients: 'all',
    clientsExplicit: false,
    model: 'auto',
    modelExplicit: false,
    dir: process.cwd(),
    dryRun: false,
    includeHooks: true,
    includeOptionalSkills: false,
    includeMcp: true,
    mcpServers: null,
    installChromium: false,
    initCodegraph: false,
    interactive: false,
    runScan: false,
    noScan: false,
    deep: false,
    exclude: [],
    autoConsent: false,
    port: 4310,
    autoOpen: true,
    pushPr: false,
    title: 'docs: contribute new engineering knowledge',
  };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === '-h' || token === '--help') return { command: 'help' };
    if (token === '-v' || token === '--version') return { command: 'version' };
    if (token === '--dry-run') { opts.dryRun = true; continue; }
    if (token === '--no-hooks') { opts.includeHooks = false; continue; }
    if (token === '--all-skills') { opts.includeOptionalSkills = true; continue; }
    if (token === '--no-mcp') { opts.includeMcp = false; continue; }
    if (token === '--install-chromium') { opts.installChromium = true; continue; }
    if (token === '--init-codegraph') { opts.initCodegraph = true; continue; }
    if (token === '-i' || token === '--interactive') { opts.interactive = true; continue; }
    if (token === '--scan') { opts.runScan = true; continue; }
    if (token === '--no-scan') { opts.noScan = true; continue; }
    if (token === '--deep') { opts.deep = true; continue; }
    if (token === '-y' || token === '--yes') { opts.autoConsent = true; continue; }
    if (token === '--no-open') { opts.autoOpen = false; continue; }
    if (token === '--push') { opts.pushPr = true; continue; }

    const readVal = (flag) => {
      if (token === flag && args[i + 1]) return args[++i];
      if (token.startsWith(`${flag}=`)) return token.slice(flag.length + 1);
      return null;
    };

    const roleVal = readVal('--role');
    if (roleVal !== null) { opts.role = roleVal; opts.roleExplicit = true; continue; }

    const clientVal = readVal('--clients') ?? readVal('--target');
    if (clientVal !== null) { opts.clients = clientVal; opts.clientsExplicit = true; continue; }

    const modelVal = readVal('--model');
    if (modelVal !== null) { opts.model = modelVal; opts.modelExplicit = true; continue; }

    const dirVal = readVal('--dir');
    if (dirVal !== null) { opts.dir = path.resolve(dirVal); continue; }

    const portVal = readVal('--port');
    if (portVal !== null) { opts.port = parseInt(portVal, 10) || 4310; continue; }

    const titleVal = readVal('--title');
    if (titleVal !== null) { opts.title = titleVal; continue; }

    const mcpVal = readVal('--mcp') ?? readVal('--servers');
    if (mcpVal !== null) { opts.mcpServers = mcpVal; continue; }

    const excludeVal = readVal('--exclude');
    if (excludeVal !== null) {
      opts.exclude = excludeVal.split(',').map((s) => s.trim()).filter(Boolean);
      continue;
    }

    if (!token.startsWith('-')) positional.push(token);
  }

  return {
    command: positional[0] || 'help',
    subargs: positional.slice(1),
    ...opts,
  };
}

function listAssets() {
  const profiles = loadAllProfiles();
  const skillsDir = path.join(TEMPLATES_DIR, '.agents', 'skills');
  const rulesDir = path.join(TEMPLATES_DIR, '.agents', 'rules');
  const agentsDir = path.join(TEMPLATES_DIR, '.agents', 'agents');
  const libraryDir = path.join(TEMPLATES_DIR, '.agents', 'library');

  const skills = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];
  const rules = fs.existsSync(rulesDir)
    ? fs.readdirSync(rulesDir).filter((f) => f.endsWith('.md')).sort()
    : [];
  const agents = fs.existsSync(agentsDir)
    ? fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort()
    : [];
  const domains = fs.existsSync(libraryDir)
    ? fs.readdirSync(libraryDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];

  console.log(`${COLORS.bold}${KIT_NAME} v${KIT_VERSION} — Danh mục Global Project-Agnostic AI Engineering Kit${COLORS.reset}\n`);
  console.log(`${COLORS.cyan}6 Role Profiles:${COLORS.reset}`);
  for (const p of Object.values(profiles)) {
    console.log(`  - ${p.id.padEnd(10)} (${p.shortName}) → Artifact: ${p.handoffArtifact}`);
  }
  console.log(`\n${COLORS.cyan}Rules (${rules.length}):${COLORS.reset} ${rules.join(', ')}`);
  console.log(`\n${COLORS.cyan}Subagents (${agents.length}):${COLORS.reset} ${agents.join(', ')}`);
  console.log(`\n${COLORS.cyan}Harness² Experience Domains (${domains.length}):${COLORS.reset} ${domains.join(', ')}`);
  console.log(`\n${COLORS.cyan}Skills (${skills.length}):${COLORS.reset}`);
  for (const s of skills) {
    console.log(`  - ${s}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv);

  try {
    switch (opts.command) {
      case 'help':
        printHelp();
        return;
      case 'version':
        console.log(`${KIT_NAME} v${KIT_VERSION}`);
        return;
      case 'list':
        listAssets();
        return;
      case 'wizard':
        await runInteractiveWizard(opts.dir);
        return;
      case 'ui':
        await startWebUi(opts.dir, { port: opts.port, autoOpen: opts.autoOpen });
        return;
      case 'scan':
        await runInteractiveWorkspaceScan(opts.dir, {
          dryRun: opts.dryRun,
          autoConsent: opts.autoConsent,
          deep: opts.deep,
          exclude: opts.exclude,
        });
        return;
      case 'init':
        if (opts.interactive) {
          await runInteractiveWizard(opts.dir);
        } else {
          let effectiveMcpServers = opts.mcpServers;
          if (opts.initCodegraph) {
            if (!opts.includeMcp) {
              console.warn(`${COLORS.yellow}⚠ Cờ --init-codegraph bị bỏ qua vì có --no-mcp.${COLORS.reset}`);
            } else {
              const base = effectiveMcpServers !== null ? resolveMcpServerIds(effectiveMcpServers) : [...DEFAULT_MCP_SERVERS];
              if (!base.includes('codegraph')) base.push('codegraph');
              effectiveMcpServers = base;
            }
          }
          const initStats = installKit(opts.dir, { ...opts, mcpServers: effectiveMcpServers, isUpdate: false });
          if (opts.installChromium && initStats.mcpServers?.includes('playwright')) {
            const cr = installPlaywrightChromium({ dryRun: opts.dryRun });
            if (!cr.ok) {
              console.error(`${COLORS.yellow}⚠ Không thể cài tự động Chromium (${cr.error}). Chạy thủ công: npx -y playwright install chromium${COLORS.reset}`);
            }
          }
          if (opts.initCodegraph && initStats.mcpServers?.includes('codegraph')) {
            const cg = initCodegraphIndex(opts.dir, { dryRun: opts.dryRun });
            if (!cg.ok) {
              console.error(`${COLORS.yellow}⚠ Không thể khởi tạo CodeGraph tự động (${cg.error}). Chạy thủ công: npx -y @colbymchenry/codegraph init --local-only${COLORS.reset}`);
            }
          }
          if (!opts.noScan) {
            if (opts.runScan) {
              await runInteractiveWorkspaceScan(opts.dir, {
                dryRun: opts.dryRun,
                autoConsent: opts.autoConsent,
                deep: opts.deep,
                exclude: opts.exclude,
              });
            } else if (process.stdin.isTTY && !opts.dryRun) {
              await runInteractiveWorkspaceScan(opts.dir, {
                dryRun: opts.dryRun,
                deep: opts.deep,
                exclude: opts.exclude,
              });
            }
          }
        }
        return;
      case 'update':
      case 'upgrade':
        installKit(opts.dir, { ...opts, isUpdate: true });
        return;
      case 'check-update':
        checkUpdate(opts.dir);
        return;
      case 'diff':
        printWorkspaceDiff(opts.dir);
        return;
      case 'rollback':
        rollbackLastBackup(opts.dir, { dryRun: opts.dryRun });
        return;
      case 'model':
        process.exitCode = handleModelCommand(opts.dir, opts.subargs[0], opts.subargs[1]);
        return;
      case 'contribute': {
        const res = runContribute(opts.dir, { title: opts.title, pushPr: opts.pushPr });
        process.exitCode = res.ok ? 0 : 1;
        return;
      }
      case 'spec': {
        const action = opts.subargs[0];
        const jiraId = opts.subargs[1];
        if (action === 'init' && jiraId) {
          initSpecWorkspace(opts.dir, jiraId, { role: opts.role });
        } else if (action === 'status' && jiraId) {
          printSpecStatus(opts.dir, jiraId);
        } else {
          console.error(`${COLORS.red}✗ Cách dùng: spec init <TICKET-ID> [--role <role>] | spec status <TICKET-ID>${COLORS.reset}`);
          process.exitCode = 1;
        }
        return;
      }
      case 'mcp-setup': {
        const mcpClients = opts.clientsExplicit ? opts.clients.split(',') : ['antigravity', 'claude', 'vscode', 'cursor'];
        await runInteractiveMcpSetup(opts.dir, {
          clients: mcpClients,
          serversExplicit: opts.mcpServers,
          installChromium: opts.installChromium,
          initCodegraph: opts.initCodegraph,
          dryRun: opts.dryRun,
        });
        return;
      }
      case 'mcp':
        startMcpStdioServer(opts.dir);
        return;
      case 'doctor':
        process.exitCode = runDoctor(opts.dir);
        return;
      case 'uninstall':
        uninstallKit(opts.dir, opts);
        return;
      default:
        console.error(`${COLORS.red}✗ Lệnh không hợp lệ: '${opts.command}'${COLORS.reset}`);
        printHelp();
        process.exitCode = 1;
    }
  } catch (err) {
    console.error(`${COLORS.red}✗ Lỗi: ${err.message}${COLORS.reset}`);
    process.exitCode = 1;
  }
}

main();
