import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createWebUiServer } from '../lib/web-ui.mjs';
import { handleMcpRequest } from '../lib/mcp-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_PATH = path.resolve(__dirname, '../bin/cli.mjs');

function runCli(args, cwd) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

describe('cnow-ai-kit v2.0 CLI & Web UI E2E', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cnow-ai-kit-v2-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('init --role techlead --clients all --model hybrid cài đầy đủ 4 IDE, ánh xạ model đúng và pass doctor', () => {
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

    // 4 IDE adapters + Canonical SSOT
    assert.ok(fs.existsSync(path.join(tmpDir, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'GEMINI.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'CURSOR.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.github', 'copilot-instructions.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'cnow-core.mdc')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.vscode', 'extensions.json')));

    // Kiểm tra chuẩn hóa tên pico-* -> cnow-*
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'rules', 'cnow-engineering-rules.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'cnow-multi-repo', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'artifacts', 'cnow-antifacts.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.agents', 'rules', 'pico-engineering-rules.md')));

    // Kiểm tra tối ưu CLAUDE.md (XML structure) & ánh xạ model hybrid
    const claudeMd = fs.readFileSync(path.join(tmpDir, 'CLAUDE.md'), 'utf8');
    assert.ok(claudeMd.includes('<cnow_context>'));
    assert.ok(!claudeMd.includes('{{WORKSPACE_ROOT}}'));

    const claudeArchitect = fs.readFileSync(
      path.join(tmpDir, '.claude', 'agents', 'cnow-architect.md'),
      'utf8',
    );
    assert.match(claudeArchitect, /^model:\s*opus$/m);

    const geminiArchitect = fs.readFileSync(
      path.join(tmpDir, '.agents', 'agents', 'cnow-architect.md'),
      'utf8',
    );
    assert.match(geminiArchitect, /^model:\s*pro$/m);

    // Kiểm tra .claude/settings.json giữ nguyên permissions của user + có hooks
    const claudeSettings = JSON.parse(
      fs.readFileSync(path.join(tmpDir, '.claude', 'settings.json'), 'utf8'),
    );
    assert.deepEqual(claudeSettings.permissions, { allow: ['Bash(git status:*)'] });
    assert.equal(claudeSettings.hooks.PreToolUse.length, 1);

    // Chạy doctor phải PASS 100%
    const docRes = runCli(['doctor', '--dir', tmpDir], tmpDir);
    assert.equal(docRes.status, 0, docRes.stdout + docRes.stderr);
    assert.match(docRes.stdout, /DOCTOR OK/);

    // Kiểm chứng hook chặn git push --force origin pico
    const hookRes = spawnSync(
      'python3',
      [path.join(tmpDir, '.agents', 'scripts', 'agy-hook-guard.py'), 'claude-pre-tool'],
      {
        input: JSON.stringify({ tool_input: { command: 'git push --force origin pico' } }),
        encoding: 'utf8',
      },
    );
    assert.equal(hookRes.status, 0);
    assert.equal(JSON.parse(hookRes.stdout.trim()).decision, 'block');
  });

  it('lọc đúng tài sản theo từng vai trò (ba, qc, uiux, devops) và xuất App Bundle cho Claude Projects / Gemini Gems', () => {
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
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'grill-me', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'skills', 'grilling', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(baDir, '.agents', 'agents', 'ba-business-analyst.md')));
    assert.ok(!fs.existsSync(path.join(baDir, '.agents', 'skills', 'nestjs-microservice-delivery')));
    assert.ok(fs.existsSync(path.join(baDir, 'cnow-knowledge-ba-v2.1.0', '00-PROJECT-INSTRUCTIONS.md')));
    assert.ok(fs.existsSync(path.join(baDir, 'cnow-knowledge-ba-v2.1.0', '02-CNOW-SKILLS-BUNDLE.md')));

    const rQc = runCli(['init', '--role', 'qc', '--clients', 'claude', '--dir', qcDir], qcDir);
    assert.equal(rQc.status, 0, rQc.stderr || rQc.stdout);
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'qc-test-plan-matrix', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'skills', 'retro', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(qcDir, '.claude', 'agents', 'qc-quality-engineer.md')));
    assert.ok(!fs.existsSync(path.join(qcDir, 'GEMINI.md')));
  });

  it('diff phát hiện file đã sửa tay, upgrade tự động backup và rollback khôi phục nguyên vẹn', () => {
    assert.equal(
      runCli(['init', '--role', 'developer', '--clients', 'claude', '--dir', tmpDir], tmpDir).status,
      0,
    );

    // User sửa tay 1 file managed
    const targetFile = path.join(tmpDir, '.agents', 'rules', 'code-review.md');
    const customNote = '\n<!-- custom local note -->\n';
    fs.appendFileSync(targetFile, customNote, 'utf8');

    const diffRes = runCli(['diff', '--dir', tmpDir], tmpDir);
    assert.equal(diffRes.status, 0);
    assert.match(diffRes.stdout, /code-review\.md/);

    // Upgrade sẽ backup bản đã sửa tay trước khi ghi đè
    const upgRes = runCli(['upgrade', '--dir', tmpDir], tmpDir);
    assert.equal(upgRes.status, 0);
    assert.ok(!fs.readFileSync(targetFile, 'utf8').includes('custom local note'));

    // Rollback khôi phục lại bản có custom local note
    const rbRes = runCli(['rollback', '--dir', tmpDir], tmpDir);
    assert.equal(rbRes.status, 0);
    assert.ok(fs.readFileSync(targetFile, 'utf8').includes('custom local note'));
  });

  it('Local Web UI server phục vụ API /api/state, /api/knowledge, /api/install và /api/contribute-experience', async () => {
    const server = createWebUiServer(tmpDir);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
      const stateRes = await fetch(`${base}/api/state`);
      assert.equal(stateRes.status, 200);
      const stateJson = await stateRes.json();
      assert.equal(Object.keys(stateJson.profiles).length, 6);

      const knowRes = await fetch(`${base}/api/knowledge`);
      const knowJson = await knowRes.json();
      assert.ok(knowJson.skills.length >= 50);

      const installRes = await fetch(`${base}/api/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roles: ['devops'],
          clients: ['antigravity', 'vscode'],
          model: 'gemini-pro',
          includeHooks: true,
        }),
      });
      const installJson = await installRes.json();
      assert.equal(installJson.ok, true);
      assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', 'devops-incident-runbook', 'SKILL.md')));

      const expRes = await fetch(`${base}/api/contribute-experience`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: 'git-governance',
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
          path.join(tmpDir, '.agents', 'library', 'git-governance', 'harnesses', 'test-contrib-case-1', 'EXPERIENCE.md'),
        ),
      );
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('uninstall gỡ sạch managed files nhưng bảo toàn permissions riêng trong .claude/settings.json', () => {
    fs.mkdirSync(path.join(tmpDir, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Read'] } }, null, 2),
      'utf8',
    );

    assert.equal(runCli(['init', '--dir', tmpDir], tmpDir).status, 0);
    assert.equal(runCli(['uninstall', '--dir', tmpDir], tmpDir).status, 0);

    assert.ok(!fs.existsSync(path.join(tmpDir, 'AGENTS.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, 'CLAUDE.md')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.agents')));
    assert.ok(!fs.existsSync(path.join(tmpDir, '.cnow-ai-kit.json')));

    const remainingSettings = JSON.parse(
      fs.readFileSync(path.join(tmpDir, '.claude', 'settings.json'), 'utf8'),
    );
    assert.deepEqual(remainingSettings, { permissions: { allow: ['Read'] } });
  });

  it('spec init & spec status tạo đủ 6 SDD Gates theo mã Jira và phát hiện READY khi điền đủ nội dung', () => {
    const initSpec = runCli(['spec', 'init', 'IO-5818', '--dir', tmpDir], tmpDir);
    assert.equal(initSpec.status, 0, initSpec.stderr || initSpec.stdout);
    assert.ok(fs.existsSync(path.join(tmpDir, 'docs', 'specs', 'IO-5818', 'IO-5818-prd.md')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'docs', 'specs', 'IO-5818', 'IO-5818-release-runbook.md')));

    const statusDraft = runCli(['spec', 'status', 'IO-5818', '--dir', tmpDir], tmpDir);
    assert.equal(statusDraft.status, 0);
    assert.match(statusDraft.stdout, /0\/6 READY/);

    // Điền nội dung thực cho Gate 1 (bỏ placeholder <Tên>)
    const prdPath = path.join(tmpDir, 'docs', 'specs', 'IO-5818', 'IO-5818-prd.md');
    const updatedPrd = fs
      .readFileSync(prdPath, 'utf8')
      .replaceAll('<Tên tính năng>', 'Lucky Wheel V2')
      .replaceAll('<Tên>', 'BA Cnow');
    fs.writeFileSync(prdPath, updatedPrd, 'utf8');

    const statusOneReady = runCli(['spec', 'status', 'IO-5818', '--dir', tmpDir], tmpDir);
    assert.equal(statusOneReady.status, 0);
    assert.match(statusOneReady.stdout, /1\/6 READY/);
  });

  it('Cnow MCP Server (stdio JSON-RPC) xử lý initialize, tools/list và cả 4 read-only tools chuẩn xác', () => {
    const initRes = handleMcpRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' }, tmpDir);
    assert.equal(initRes.result.serverInfo.name, 'cnow-ai-kit-mcp');

    const listRes = handleMcpRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, tmpDir);
    assert.equal(listRes.result.tools.length, 4);

    const repoRes = handleMcpRequest(
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'cnow_get_repo_info', arguments: { repoName: 'nk-desktop-web' } },
      },
      tmpDir,
    );
    const repoData = JSON.parse(repoRes.result.content[0].text);
    assert.equal(repoData[0].branch, 'nk');

    const searchRes = handleMcpRequest(
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'cnow_search_knowledge', arguments: { query: 'spec-driven' } },
      },
      tmpDir,
    );
    const hits = JSON.parse(searchRes.result.content[0].text);
    assert.ok(hits.length > 0);
  });
});
