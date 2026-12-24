import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createWebUiServer } from '../lib/web-ui.mjs';
import { handleMcpRequest } from '../lib/mcp-server.mjs';
import { resolveMcpServerIds } from '../lib/mcp-setup.mjs';
import { KIT_VERSION } from '../lib/constants.mjs';
import { runGlobalAudit } from '../scripts/audit-global.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_PATH = path.resolve(__dirname, '../bin/cli.mjs');

function runCli(args, cwd) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

describe('cnow-ai-kit v4.0 Global Project-Agnostic Kit & Workspace Discovery E2E', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'global-ai-kit-v3-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('audit:global xác nhận 0 rò rỉ thông tin đặc thù dự án cũ, đường dẫn cá nhân hay secret', () => {
    const res = runGlobalAudit();
    assert.equal(res.ok, true, JSON.stringify(res.violations, null, 2));
    assert.ok(res.scannedFiles >= 100);
  });

  it('init --role techlead --clients all --model hybrid cài đặt trung lập 100%, ánh xạ model đúng và pass doctor', () => {
    fs.mkdirSync(path.join(tmpDir, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Bash(git status:*)'] } }, null, 2),
      'utf8',
    );

    const initRes = runCli(
      ['init', '--role', 'techlead', '--clients', 'all', '--model', 'hybrid', '--dir', tmpDir],
      tmpDir,
    );
    assert.equal(initRes.status, 0, initRes.stderr || initRes.stdout);

    // 4 IDE adapters + Canonical SSOT (tên file trung lập 100%)
    assert.ok(fs.existsSync(path.join(tmpDir, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'GEMINI.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'CURSOR.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.github', 'copilot-instructions.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'global-core.mdc')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.vscode', 'extensions.json')));

    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'rules', 'engineering-rules.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'rules', 'governance-ssot.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'workspace-onboarding', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'codebase-design-review', 'SKILL.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'backend-api-engineering', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'artifacts', 'anti-patterns.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.agents', 'rules', 'cnow-engineering-rules.md')));

    // Kiểm tra tối ưu CLAUDE.md (XML + First-Run Discovery) & ánh xạ model hybrid
    const claudeMd = fs.readFileSync(path.join(tmpDir, 'CLAUDE.md'), 'utf8');
    assert.ok(claudeMd.includes('<workspace_context>'));
    assert.ok(claudeMd.includes('workspace-profile.md'));
    assert.ok(!claudeMd.includes('{{WORKSPACE_ROOT}}'));

    const claudeArchitect = fs.readFileSync(
      path.join(tmpDir, '.claude', 'agents', 'systems-architect.md'),
      'utf8',
    );
    assert.match(claudeArchitect, /^model:\s*opus$/m);

    const geminiArchitect = fs.readFileSync(
      path.join(tmpDir, '.agents', 'agents', 'systems-architect.md'),
      'utf8',
    );
    assert.match(geminiArchitect, /^model:\s*pro$/m);

    // Giữ nguyên permissions riêng của user + gắn hooks
    const claudeSettings = JSON.parse(
      fs.readFileSync(path.join(tmpDir, '.claude', 'settings.json'), 'utf8'),
    );
    assert.deepEqual(claudeSettings.permissions, { allow: ['Bash(git status:*)'] });
    assert.equal(claudeSettings.hooks.PreToolUse.length, 1);

    // Doctor PASS 100% (kể cả khi chưa scan, chỉ cảnh báo gợi ý scan)
    const docRes = runCli(['doctor', '--dir', tmpDir], tmpDir);
    assert.equal(docRes.status, 0, docRes.stdout + docRes.stderr);
    assert.match(docRes.stdout, /DOCTOR OK/);

    // Hook Node.js chặn force push lên main
    const hookRes = spawnSync(
      process.execPath,
      [path.join(tmpDir, '.agents', 'scripts', 'hook-guard.mjs'), 'claude-pre-tool'],
      {
        input: JSON.stringify({ tool_input: { command: 'git push --force origin main' } }),
        encoding: 'utf8',
      },
    );
    assert.equal(hookRes.status, 0);
    assert.equal(JSON.parse(hookRes.stdout.trim()).decision, 'block');
  });

  it('Workspace Scanner hỗ trợ Standard & Deep Scan (README, topDirs, Prisma/ORM, API/OpenAPI) và tuyệt đối bỏ qua .env/secrets', () => {
    // Dựng giả lập 1 workspace dự án hoàn toàn mới (không phải Cnow) gồm 3 sub-projects + ORM/API + file .env bí mật
    const apiDir = path.join(tmpDir, 'billing-api');
    const webDir = path.join(tmpDir, 'portal-web');
    const mlDir = path.join(tmpDir, 'analytics-py');
    fs.mkdirSync(path.join(apiDir, 'prisma'), { recursive: true });
    fs.mkdirSync(path.join(apiDir, 'src', 'billing'), { recursive: true });
    fs.mkdirSync(path.join(webDir, 'app'), { recursive: true });
    fs.mkdirSync(path.join(mlDir, 'routers'), { recursive: true });

    fs.writeFileSync(
      path.join(apiDir, 'package.json'),
      JSON.stringify({
        name: 'billing-api',
        description: 'Core subscription billing API',
        engines: { node: '>=22' },
        scripts: { build: 'tsc', test: 'vitest run' },
        dependencies: { fastify: '^5.1.0', prisma: '^6.2.0', ioredis: '^5.4.1' },
        devDependencies: { typescript: '^5.7.0', vitest: '^3.0.0' },
      }),
    );
    fs.writeFileSync(path.join(apiDir, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n');
    fs.writeFileSync(
      path.join(apiDir, 'prisma', 'schema.prisma'),
      'datasource db {\n  provider = "postgresql"\n}\nmodel User {\n  id Int @id\n}\nmodel Invoice {\n  id Int @id\n}\n',
    );
    fs.writeFileSync(
      path.join(apiDir, 'src', 'billing', 'billing.controller.ts'),
      "@Controller('billing')\nexport class BillingController {}\n",
    );
    fs.writeFileSync(path.join(apiDir, 'openapi.yaml'), 'openapi: 3.1.0\ninfo:\n  title: Billing API\n');
    fs.writeFileSync(path.join(apiDir, '.env'), 'SECRET_API_KEY=SUPER_TOP_SECRET_VALUE_999\n');
    fs.writeFileSync(path.join(apiDir, '.env.production'), 'DB_PASSWORD=ULTRA_SECRET_PROD_PASS_888\n');

    fs.writeFileSync(
      path.join(webDir, 'package.json'),
      JSON.stringify({
        name: 'portal-web',
        scripts: { dev: 'next dev', build: 'next build', lint: 'eslint .' },
        dependencies: { next: '^15.2.0', react: '^19.0.0', tailwindcss: '^4.0.0' },
      }),
    );
    fs.writeFileSync(path.join(webDir, 'README.md'), '# Portal Web\nCustomer self-service dashboard.\n');
    fs.writeFileSync(path.join(webDir, 'Dockerfile'), 'FROM node:22-alpine\n');

    fs.writeFileSync(
      path.join(mlDir, 'pyproject.toml'),
      '[project]\nname = "analytics-py"\nrequires-python = ">=3.12"\ndependencies = ["fastapi>=0.115.0", "pydantic>=2.9.0"]\n',
    );
    fs.writeFileSync(path.join(mlDir, '.python-version'), '3.12.4\n');
    fs.writeFileSync(
      path.join(mlDir, 'models.py'),
      'from sqlalchemy.orm import DeclarativeBase\nclass AnalyticsEvent(DeclarativeBase):\n    pass\n',
    );
    fs.writeFileSync(path.join(mlDir, 'routers', 'metrics_router.py'), '# metrics router\n');

    // Chạy init --no-scan xác minh KHÔNG tạo workspace-profile
    const noScanRes = runCli(
      ['init', '--role', 'developer', '--clients', 'antigravity', '--no-scan', '--dir', tmpDir],
      tmpDir,
    );
    assert.equal(noScanRes.status, 0, noScanRes.stderr || noScanRes.stdout);
    const profileJsonPath = path.join(tmpDir, '.agents', 'workspace', 'workspace-profile.json');
    const profileMdPath = path.join(tmpDir, '.agents', 'workspace', 'workspace-profile.md');
    assert.ok(!fs.existsSync(profileJsonPath));

    // Chạy init --scan --deep --yes (mô phỏng người dùng cấp quyền quét sâu)
    const initScan = runCli(
      ['init', '--role', 'developer', '--clients', 'antigravity', '--scan', '--deep', '--yes', '--dir', tmpDir],
      tmpDir,
    );
    assert.equal(initScan.status, 0, initScan.stderr || initScan.stdout);

    assert.ok(fs.existsSync(profileJsonPath));
    assert.ok(fs.existsSync(profileMdPath));

    const profile = JSON.parse(fs.readFileSync(profileJsonPath, 'utf8'));
    assert.equal(profile.workspaceType, 'multi-repo');
    assert.equal(profile.scanMode, 'deep');
    assert.equal(profile.summary.projectCount, 3);
    assert.ok(profile.summary.languages.includes('TypeScript'));
    assert.ok(profile.summary.languages.includes('Python'));
    assert.ok(profile.summary.frameworks.includes('Fastify'));
    assert.ok(profile.summary.frameworks.includes('Next.js'));
    assert.ok(profile.summary.frameworks.includes('FastAPI'));
    assert.ok(profile.summary.orms.includes('Prisma'));
    assert.ok(profile.summary.orms.includes('SQLAlchemy'));
    assert.ok(profile.summary.apiStyles.includes('OpenAPI / REST'));
    assert.ok(profile.summary.apiStyles.includes('App Router (File-based)'));

    const apiProj = profile.projects.find((p) => p.name === 'billing-api');
    assert.equal(apiProj.description, 'Core subscription billing API');
    assert.ok(apiProj.topDirs.includes('prisma'));
    assert.ok(apiProj.topDirs.includes('src'));
    assert.ok(apiProj.architecture.dbProviders.includes('postgresql'));
    assert.ok(apiProj.architecture.models.includes('User'));
    assert.ok(apiProj.architecture.models.includes('Invoice'));
    assert.ok(apiProj.architecture.apiSpecs.includes('openapi.yaml'));
    assert.ok(apiProj.architecture.apiEndpoints.some((e) => e.includes('BillingController')));

    const webProj = profile.projects.find((p) => p.name === 'portal-web');
    assert.match(webProj.description, /Portal Web/);

    // Xác minh tuyệt đối KHÔNG đọc hay rò rỉ nội dung file .env / .env.production
    const rawJson = fs.readFileSync(profileJsonPath, 'utf8');
    const rawMd = fs.readFileSync(profileMdPath, 'utf8');
    assert.ok(!rawJson.includes('SUPER_TOP_SECRET_VALUE_999'));
    assert.ok(!rawMd.includes('SUPER_TOP_SECRET_VALUE_999'));
    assert.ok(!rawJson.includes('ULTRA_SECRET_PROD_PASS_888'));
    assert.ok(!rawMd.includes('ULTRA_SECRET_PROD_PASS_888'));
    assert.ok(rawMd.includes('^5.1.0'));
    assert.ok(rawMd.includes('>=0.115.0'));
    assert.ok(rawMd.includes('Kiến Trúc Dữ Liệu (ORM/Schema) & API Surface'));

    // Chạy check-governance.mjs trực tiếp bằng Node.js trên dự án mới phải PASS 100%
    const govRes = spawnSync(process.execPath, [path.join(tmpDir, '.agents', 'scripts', 'check-governance.mjs')], {
      cwd: tmpDir,
      encoding: 'utf8',
    });
    assert.equal(govRes.status, 0, govRes.stdout + govRes.stderr);
    assert.match(govRes.stdout, /GOVERNANCE OK/);
  });

  it('lọc đúng tài sản theo vai trò (ba, qc) và xuất App Bundle trung lập cho Claude Projects / Gemini Gems', () => {
    const baDir = path.join(tmpDir, 'ba-ws');
    const qcDir = path.join(tmpDir, 'qc-ws');
    fs.mkdirSync(baDir, { recursive: true });
    fs.mkdirSync(qcDir, { recursive: true });

    const rBa = runCli(
      ['init', '--role', 'ba', '--clients', 'antigravity,app-bundle', '--dir', baDir],
      baDir,
    );
    assert.equal(rBa.status, 0, rBa.stderr || rBa.stdout);
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'ba-prd-spec', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'ba-domain-glossary', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'ba-product-discovery', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'ba-acceptance-criteria', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'workspace-onboarding', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'grill-me', 'SKILL.md')));
    // Optional skills không nạp mặc định để tránh Skill Shadowing
    assert.ok(!fs.existsSync(path.join(baDir, '.agents', 'skills', 'ba-jtbd-requirements')));
    assert.ok(!fs.existsSync(path.join(baDir, '.agents', 'skills', 'backend-api-engineering')));
    assert.ok(fs.existsSync(path.join(baDir, `ai-knowledge-ba-v${KIT_VERSION}`, '00-PROJECT-INSTRUCTIONS.md')));
    assert.ok(fs.existsSync(path.join(baDir, `ai-knowledge-ba-v${KIT_VERSION}`, '02-SKILLS-BUNDLE.md')));
    // App Bundle cho BA phải đóng gói ĐẦY ĐỦ cả optionalSkills (JTBD, User Story Mapping, BPMN)
    const baBundleSkills = fs.readFileSync(
      path.join(baDir, `ai-knowledge-ba-v${KIT_VERSION}`, '02-SKILLS-BUNDLE.md'),
      'utf8',
    );
    assert.ok(baBundleSkills.includes('ba-jtbd-requirements'));
    assert.ok(baBundleSkills.includes('ba-user-story-mapping'));
    assert.ok(baBundleSkills.includes('ba-process-modeling-bpmn'));

    const rQc = runCli(['init', '--role', 'qc', '--clients', 'claude', '--dir', qcDir], qcDir);
    assert.equal(rQc.status, 0, rQc.stderr || rQc.stdout);
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'qc-test-plan-matrix', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'webapp-testing', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'webapp-testing', 'scripts', 'with_server.py')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'qa-exploratory-testing', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'qa-bug-triage-report', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'qa-security-owasp-audit', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'verify', 'SKILL.md')));
    assert.ok(!fs.existsSync(path.join(qcDir, '.claude', 'skills', 'web-quality-audit')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'agents', 'qa-debugger.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.agents', 'rules', 'codegraph.md')));
    assert.ok(!fs.existsSync(path.join(qcDir, 'GEMINI.md')));

    // Kiểm tra Developer profile có sẵn grill-me/brainstorm & Gate 0 Jira/BA-PM-PO trong cả 3 Developer subagents
    const devDir = path.join(tmpDir, 'dev-ws');
    fs.mkdirSync(devDir, { recursive: true });
    const rDev = runCli(['init', '--role', 'developer', '--clients', 'antigravity', '--dir', devDir], devDir);
    assert.equal(rDev.status, 0, rDev.stderr || rDev.stdout);
    const grillContent = fs.readFileSync(path.join(devDir, '.agents', 'skills', 'grill-me', 'SKILL.md'), 'utf8');
    assert.match(grillContent, /Developer Intake/);
    assert.match(grillContent, /\[BLOCKING\]/);
    const agentsMd = fs.readFileSync(path.join(devDir, 'AGENTS.md'), 'utf8');
    assert.match(agentsMd, /code-reviewer/);
    assert.match(agentsMd, /fresh[- ]context/i);
    assert.match(agentsMd, /systems-architect/);
    for (const agentFile of ['backend-engineer.md', 'frontend-engineer.md', 'integration-specialist.md']) {
      const ag = fs.readFileSync(path.join(devDir, '.agents', 'agents', agentFile), 'utf8');
      assert.match(ag, /grill-me/);
      assert.match(ag, /BA, PM, PO/);
    }
  });

  it('diff phát hiện file đã sửa tay, upgrade tự động backup và rollback khôi phục nguyên vẹn', () => {
    assert.equal(
      runCli(['init', '--role', 'developer', '--clients', 'claude', '--dir', tmpDir], tmpDir).status,
      0,
    );

    const targetFile = path.join(tmpDir, '.agents', 'rules', 'code-review.md');
    const customNote = '\n<!-- custom local note -->\n';
    fs.appendFileSync(targetFile, customNote, 'utf8');

    const diffRes = runCli(['diff', '--dir', tmpDir], tmpDir);
    assert.equal(diffRes.status, 0);
    assert.match(diffRes.stdout, /code-review\.md/);

    const upgRes = runCli(['upgrade', '--dir', tmpDir], tmpDir);
    assert.equal(upgRes.status, 0);
    assert.ok(!fs.readFileSync(targetFile, 'utf8').includes('custom local note'));

    const rbRes = runCli(['rollback', '--dir', tmpDir], tmpDir);
    assert.equal(rbRes.status, 0);
    assert.ok(fs.readFileSync(targetFile, 'utf8').includes('custom local note'));
  });

  it('Local Web UI server phục vụ /api/state, /api/scan-preview, /api/scan (bắt buộc consent & exclude), /api/install, /api/knowledge và /api/contribute-experience', async () => {
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({ name: 'demo-saas', dependencies: { express: '^4.21.0' } }),
    );
    const ignoredLabDir = path.join(tmpDir, 'ignored-lab');
    fs.mkdirSync(ignoredLabDir, { recursive: true });
    fs.writeFileSync(
      path.join(ignoredLabDir, 'package.json'),
      JSON.stringify({ name: 'ignored-lab', dependencies: { react: '^19.0.0' } }),
    );
    const server = createWebUiServer(tmpDir);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
      // Kiểm chứng HTML Web UI v4.0 và cú pháp JS inline
      const htmlRes = await fetch(`${base}/`);
      assert.equal(htmlRes.status, 200);
      const html = await htmlRes.text();
      assert.ok(html.includes(`v${KIT_VERSION}`));
      assert.ok(html.includes('optionalSkillsCheck'));
      assert.ok(html.includes('scanExcludeInput'));
      assert.ok(html.includes('modelDetailBox'));
      assert.ok(html.includes('knowledgeSubtabs'));
      const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
      assert.ok(scriptMatch, 'Phải có khối <script> hợp lệ');
      assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));

      const stateRes = await fetch(`${base}/api/state`);
      assert.equal(stateRes.status, 200);
      const stateJson = await stateRes.json();
      assert.equal(Object.keys(stateJson.profiles).length, 6);
      assert.equal(stateJson.workspaceProfile, null);
      assert.equal(stateJson.kitStats.skillsCount, 47);
      assert.equal(stateJson.kitStats.rulesCount, 10);
      assert.equal(stateJson.kitStats.agentsCount, 9);
      assert.ok(stateJson.kitStats.alwaysOnChars > 0 && stateJson.kitStats.alwaysOnChars <= 8000);
      assert.ok(stateJson.mcpCatalog['jira-cloud']);
      assert.ok(stateJson.mcpCatalog.playwright);
      assert.ok(stateJson.mcpCatalog['chrome-devtools']);
      assert.ok(stateJson.mcpCatalog.codegraph);
      assert.equal(typeof stateJson.mcpStatus.codegraphInstalled, 'boolean');

      // Kiểm thử cấu hình MCP qua API /api/mcp-setup (kèm CodeGraph)
      const mcpSetupRes = await fetch(`${base}/api/mcp-setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servers: ['playwright', 'chrome-devtools', 'jira-server', 'codegraph'],
          clients: ['claude', 'vscode'],
        }),
      });
      assert.equal(mcpSetupRes.status, 200);
      const mcpSetupJson = await mcpSetupRes.json();
      assert.equal(mcpSetupJson.ok, true);
      const claudeMcp = JSON.parse(fs.readFileSync(path.join(tmpDir, '.mcp.json'), 'utf8'));
      assert.equal(claudeMcp.mcpServers['jira-atlassian'].command, 'uvx');
      assert.equal(claudeMcp.mcpServers.playwright.args[1], '@playwright/mcp@latest');
      assert.deepEqual(claudeMcp.mcpServers.codegraph.args, ['-y', '@colbymchenry/codegraph', 'serve', '--mcp', '--no-telemetry']);
      const vscodeMcp = JSON.parse(fs.readFileSync(path.join(tmpDir, '.vscode', 'mcp.json'), 'utf8'));
      assert.equal(vscodeMcp.servers['chrome-devtools'].type, 'stdio');
      assert.equal(vscodeMcp.servers.codegraph.type, 'stdio');

      // Chặn scan nếu thiếu consentGranted: true
      const deniedScan = await fetch(`${base}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consentGranted: false }),
      });
      assert.equal(deniedScan.status, 400);

      // Cho phép scan khi có consentGranted: true + hỗ trợ exclude thư mục
      const okScan = await fetch(`${base}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consentGranted: true, ticketPrefix: 'SAAS', exclude: 'ignored-lab' }),
      });
      assert.equal(okScan.status, 200);
      const scanJson = await okScan.json();
      assert.equal(scanJson.ok, true);
      assert.equal(scanJson.profile.workspaceName, 'demo-saas');
      assert.equal(scanJson.profile.conventions.ticketPrefix, 'SAAS');
      assert.ok(!scanJson.profile.projects.some((p) => p.name === 'ignored-lab'));

      const knowRes = await fetch(`${base}/api/knowledge`);
      const knowJson = await knowRes.json();
      assert.equal(knowJson.skills.length, 47);
      assert.equal(knowJson.ruleDetails.length, 10);
      assert.ok(knowJson.ruleDetails.every((r) => r.name && r.trigger));
      assert.equal(knowJson.agents.length, 9);
      const reviewer = knowJson.agents.find((a) => a.name === 'code-reviewer');
      assert.ok(reviewer.disallowedTools.includes('Write'));
      assert.equal(reviewer.maxTurns, 12);
      const qaAgent = knowJson.agents.find((a) => a.name === 'qa-debugger');
      assert.equal(qaAgent.isolation, 'worktree');

      // Chặn 1-click install+scan nếu thiếu consentGranted
      const deniedInstallScan = await fetch(`${base}/api/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roles: ['devops'],
          clients: ['antigravity'],
          scan: { enabled: true, consentGranted: false },
        }),
      });
      assert.equal(deniedInstallScan.status, 400);

      // Cho phép 1-click install + deep scan khi consentGranted: true
      const installRes = await fetch(`${base}/api/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roles: ['devops'],
          clients: ['antigravity', 'vscode'],
          model: 'gemini-pro',
          includeHooks: true,
          scan: { enabled: true, consentGranted: true, deep: true, ticketPrefix: 'OPS' },
        }),
      });
      const installJson = await installRes.json();
      assert.equal(installJson.ok, true);
      assert.equal(installJson.scanSkipped, false);
      assert.equal(installJson.workspaceProfile.scanMode, 'deep');
      assert.equal(installJson.workspaceProfile.conventions.ticketPrefix, 'OPS');
      assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'devops-incident-runbook', 'SKILL.md')));

      const expRes = await fetch(`${base}/api/contribute-experience`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: 'devops-git',
          taskSlug: 'test-contrib-case-1',
          cue: 'Khi gặp lỗi test đóng góp',
          lesson: 'Luôn kiểm tra đủ 3 trường cue/lesson/evidence',
          evidence: 'E2E automated test PASS',
        }),
      });
      const expJson = await expRes.json();
      assert.equal(expJson.ok, true);
      assert.ok(
        fs.existsSync(
          path.join(tmpDir, '.agents', 'library', 'devops-git', 'harnesses', 'test-contrib-case-1', 'EXPERIENCE.md'),
        ),
      );
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('uninstall gỡ sạch managed files & managed MCP entries nhưng bảo toàn permissions và custom MCP riêng của user', () => {
    fs.mkdirSync(path.join(tmpDir, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Read'] } }, null, 2),
      'utf8',
    );
    fs.writeFileSync(
      path.join(tmpDir, '.mcp.json'),
      JSON.stringify({ mcpServers: { 'my-custom-mcp': { command: 'node', args: ['custom.js'] } } }, null, 2),
      'utf8',
    );

    assert.equal(runCli(['init', '--dir', tmpDir], tmpDir).status, 0);

    // Xác minh init tự merge MCP (playwright, chrome-devtools, atlassian) mà vẫn giữ my-custom-mcp + có hướng dẫn MCP-SETUP-GUIDE.md
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'docs', 'MCP-SETUP-GUIDE.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.cursor', 'mcp.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.vscode', 'mcp.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'mcp-config.antigravity.example.json')));
    const mergedMcp = JSON.parse(fs.readFileSync(path.join(tmpDir, '.mcp.json'), 'utf8'));
    assert.ok(mergedMcp.mcpServers['my-custom-mcp']);
    assert.ok(mergedMcp.mcpServers.playwright);
    assert.ok(mergedMcp.mcpServers['chrome-devtools']);
    assert.equal(mergedMcp.mcpServers.atlassian.url, 'https://mcp.atlassian.com/v2/mcp');

    assert.equal(runCli(['uninstall', '--dir', tmpDir], tmpDir).status, 0);

    assert.ok(!fs.existsSync(path.join(tmpDir, 'AGENTS.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, 'CLAUDE.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.agents')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.cnow-ai-kit.json')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.cursor', 'mcp.json')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.vscode', 'mcp.json')));

    const remainingMcp = JSON.parse(fs.readFileSync(path.join(tmpDir, '.mcp.json'), 'utf8'));
    assert.deepEqual(remainingMcp, {
      mcpServers: { 'my-custom-mcp': { command: 'node', args: ['custom.js'] } },
    });

    const remainingSettings = JSON.parse(
      fs.readFileSync(path.join(tmpDir, '.claude', 'settings.json'), 'utf8'),
    );
    assert.deepEqual(remainingSettings, { permissions: { allow: ['Read'] } });

    // Kiểm tra resolveMcpServerIds([]) trả rỗng (không rơi về default khi Web UI bỏ tick hết)
    assert.deepEqual(resolveMcpServerIds([]), []);
    assert.ok(resolveMcpServerIds(null).includes('playwright'));

    // Kiểm tra lệnh mcp-setup CLI (kèm codegraph + --dry-run --init-codegraph) & đồng bộ manifest
    const noMcpDir = path.join(tmpDir, 'no-mcp-ws');
    fs.mkdirSync(noMcpDir, { recursive: true });
    assert.equal(runCli(['init', '--role', 'developer', '--no-mcp', '--dir', noMcpDir], noMcpDir).status, 0);
    assert.ok(fs.existsSync(path.join(noMcpDir, '.agents', 'rules', 'codegraph.md')));
    assert.ok(!fs.existsSync(path.join(noMcpDir, '.mcp.json')));

    // Tạo sẵn custom MCP để xác minh uninstall chỉ gỡ key kit quản lý (gồm codegraph)
    fs.writeFileSync(
      path.join(noMcpDir, '.mcp.json'),
      JSON.stringify({ mcpServers: { 'team-custom-mcp': { command: 'node', args: ['srv.js'] } } }, null, 2),
    );
    assert.equal(
      runCli(['mcp-setup', '--servers', 'playwright,chrome-devtools,jira-server,codegraph', '--clients', 'claude,cursor', '--dir', noMcpDir], noMcpDir).status,
      0,
    );
    const setupMcp = JSON.parse(fs.readFileSync(path.join(noMcpDir, '.mcp.json'), 'utf8'));
    assert.equal(setupMcp.mcpServers['jira-atlassian'].command, 'uvx');
    assert.equal(setupMcp.mcpServers.codegraph.command, 'npx');
    assert.ok(setupMcp.mcpServers.codegraph.args.includes('--no-telemetry'));
    assert.ok(setupMcp.mcpServers['team-custom-mcp']);
    assert.ok(fs.existsSync(path.join(noMcpDir, '.cursor', 'mcp.json')));

    // Xác minh .cnow-ai-kit.json đã đồng bộ mcpServers sau mcp-setup
    const syncedManifest = JSON.parse(fs.readFileSync(path.join(noMcpDir, '.cnow-ai-kit.json'), 'utf8'));
    assert.ok(syncedManifest.mcpServers.includes('codegraph'));

    // Xác minh init --init-codegraph tự thêm codegraph khi không truyền --mcp
    const initCgDir = path.join(tmpDir, 'init-cg-ws');
    fs.mkdirSync(initCgDir, { recursive: true });
    const dryInitCg = runCli(['init', '--role', 'devops', '--init-codegraph', '--dry-run', '--no-scan', '--dir', initCgDir], initCgDir);
    assert.equal(dryInitCg.status, 0);
    assert.match(dryInitCg.stdout, /telemetry off.*init --yes --local-only/);

    // Uninstall gỡ sạch key codegraph nhưng bảo toàn team-custom-mcp
    assert.equal(runCli(['uninstall', '--dir', noMcpDir], noMcpDir).status, 0);
    const leftMcp = JSON.parse(fs.readFileSync(path.join(noMcpDir, '.mcp.json'), 'utf8'));
    assert.deepEqual(leftMcp, { mcpServers: { 'team-custom-mcp': { command: 'node', args: ['srv.js'] } } });
  });

  it('spec init & spec status hoạt động với mã ticket bất kỳ (VD: PROJ-101) và nhận diện READY khi điền đủ nội dung', () => {
    const initSpec = runCli(['spec', 'init', 'PROJ-101', '--dir', tmpDir], tmpDir);
    assert.equal(initSpec.status, 0, initSpec.stderr || initSpec.stdout);
    assert.ok(fs.existsSync(path.join(tmpDir, 'docs', 'specs', 'PROJ-101', 'PROJ-101-prd.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'docs', 'specs', 'PROJ-101', 'PROJ-101-release-runbook.md')));

    const statusDraft = runCli(['spec', 'status', 'PROJ-101', '--dir', tmpDir], tmpDir);
    assert.equal(statusDraft.status, 0);
    assert.match(statusDraft.stdout, /0\/6 READY/);

    const prdPath = path.join(tmpDir, 'docs', 'specs', 'PROJ-101', 'PROJ-101-prd.md');
    const updatedPrd = fs
      .readFileSync(prdPath, 'utf8')
      .replaceAll('<Tên Tính Năng / Yêu Cầu>', 'Order Webhook Sync')
      .replaceAll('...', 'Đã chốt chi tiết');
    fs.writeFileSync(prdPath, updatedPrd, 'utf8');

    const statusOneReady = runCli(['spec', 'status', 'PROJ-101', '--dir', tmpDir], tmpDir);
    assert.equal(statusOneReady.status, 0);
    assert.match(statusOneReady.stdout, /1\/6 READY/);
  });

  it('MCP Server đọc động workspace-profile (nhắc scan nếu chưa quét, trả dữ liệu sau khi quét) và phục vụ đủ 4 tools', () => {
    const initRes = handleMcpRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' }, tmpDir);
    assert.equal(initRes.result.serverInfo.name, 'cnow-ai-kit-mcp');

    const listRes = handleMcpRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, tmpDir);
    assert.equal(listRes.result.tools.length, 4);

    // Trước khi scan -> scanned: false + scanPreview
    const beforeScan = handleMcpRequest(
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'workspace_get_profile', arguments: {} } },
      tmpDir,
    );
    const beforeData = JSON.parse(beforeScan.result.content[0].text);
    assert.equal(beforeData.scanned, false);
    assert.ok(Array.isArray(beforeData.scanPreview.allowedFiles));

    // Sau khi scan một repo Go -> đọc động trả về đúng stack Go
    fs.writeFileSync(path.join(tmpDir, 'go.mod'), 'module example.com/orders\n\ngo 1.23\nrequire github.com/gin-gonic/gin v1.10.0\n');
    assert.equal(runCli(['scan', '--yes', '--dir', tmpDir], tmpDir).status, 0);

    const afterScan = handleMcpRequest(
      { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'workspace_get_profile', arguments: {} } },
      tmpDir,
    );
    const afterData = JSON.parse(afterScan.result.content[0].text);
    assert.equal(afterData.workspaceType, 'single-repo');
    assert.ok(afterData.summary.languages.includes('Go'));
    assert.ok(afterData.summary.frameworks.includes('Gin'));

    const searchRes = handleMcpRequest(
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'kit_search_knowledge', arguments: { query: 'workspace-onboarding' } },
      },
      tmpDir,
    );
    const searchData = JSON.parse(searchRes.result.content[0].text);
    assert.ok(searchData.hits.length > 0);
  });
});
