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

function printHelp() {
  console.log(`
${COLORS.bold}${KIT_NAME} v${KIT_VERSION}${COLORS.reset}
Chuẩn AI Governance, Skills, Rules, Harness² & Kho Kiến Thức cho toàn bộ 6 vị trí IT tại Cnow.
Hỗ trợ ${COLORS.cyan}Claude Code, Gemini Antigravity, VS Code, Cursor & App Bundle (Claude Projects / Gemini Gems)${COLORS.reset}.

${COLORS.bold}Cách dùng:${COLORS.reset}
  npx github:${KIT_GITHUB_REPO} <command> [options]

${COLORS.bold}Commands:${COLORS.reset}
  init          Cài đặt theo vai trò, nền tảng AI và model preset (thêm -i để mở Wizard)
  ui            Mở Local Web UI trực quan trên trình duyệt (rất tiện cho BA / QC / UIUX)
  wizard        Mở Interactive CLI Wizard chọn từng bước trên terminal
  update        Cập nhật lên phiên bản hiện tại (alias: upgrade) — giữ nguyên role/client/model cũ
  check-update  Kiểm tra bản phát hành mới nhất (SemVer tags) trên GitHub
  diff          Xem các file đã chỉnh sửa cục bộ & kiến thức mới tạo chưa đóng góp
  rollback      Khôi phục file đã sửa tay từ bản sao lưu trước lần upgrade gần nhất
  model         Quản lý Model AI Preset (model list | model set <preset>)
  contribute    Kiểm toán & mở Pull Request đóng góp bài học/skill mới lên GitHub
  spec          Quản lý quy trình SDD theo Jira (spec init IO-XXXX | spec status IO-XXXX)
  mcp           Chạy Cnow Read-Only MCP Server (stdio JSON-RPC cho Claude Code & Antigravity)
  doctor        Kiểm tra sức khỏe cài đặt, Harness² c1..c8 và danh sách MCP/Plugins khuyến nghị
  list          Liệt kê 6 Role Profiles, Skills, Rules, Subagents & Experience Domains
  uninstall     Gỡ sạch các file do ${KIT_NAME} quản lý (bảo toàn cấu hình riêng của user)

${COLORS.bold}Options:${COLORS.reset}
  --role <ba|uiux|developer|techlead|qc|devops|all>   Chọn 1 hoặc ghép nhiều vai trò (VD: developer,qc)
  --clients <antigravity|claude|vscode|cursor|app-bundle|all>  Chọn công cụ AI (alias: --target)
  --model <auto|hybrid|claude-opus|claude-sonnet|claude-haiku|gemini-pro|gemini-flash>
  --dir <path>                 Thư mục workspace đích (mặc định: thư mục hiện tại)
  -i, --interactive            Chạy Interactive Wizard khi dùng lệnh init
  --port <number>              Cổng cho lệnh ui (mặc định: 4310)
  --no-open                    Không tự mở trình duyệt khi chạy lệnh ui
  --push                       Tự động push nhánh & mở PR khi chạy contribute
  --title "<text>"             Tiêu đề PR/commit cho lệnh contribute
  --no-hooks                   Bỏ qua cài đặt PreToolUse/PostToolUse hooks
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
    interactive: false,
    port: 4310,
    autoOpen: true,
    pushPr: false,
    title: 'docs: contribute new cnow knowledge',
  };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === '-h' || token === '--help') return { command: 'help' };
    if (token === '-v' || token === '--version') return { command: 'version' };
    if (token === '--dry-run') { opts.dryRun = true; continue; }
    if (token === '--no-hooks') { opts.includeHooks = false; continue; }
    if (token === '-i' || token === '--interactive') { opts.interactive = true; continue; }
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

  console.log(`${COLORS.bold}${KIT_NAME} v${KIT_VERSION} — Danh mục chuẩn chung toàn khối IT Cnow${COLORS.reset}\n`);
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
      case 'init':
        if (opts.interactive) {
          await runInteractiveWizard(opts.dir);
        } else {
          installKit(opts.dir, { ...opts, isUpdate: false });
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
          console.error(`${COLORS.red}✗ Cách dùng: spec init <IO-XXXX> [--role <role>] | spec status <IO-XXXX>${COLORS.reset}`);
          process.exitCode = 1;
        }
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
