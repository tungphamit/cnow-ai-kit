import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  evaluatePreToolCommand,
  extractPostToolTarget,
} from '../templates/.agents/scripts/hook-guard.mjs';
import { runGovernanceCheck } from '../templates/.agents/scripts/check-governance.mjs';
import {
  buildClaudeRuleFiles,
  buildCursorAdapterFiles,
  buildVscodeAdapterFiles,
  formatSingleGlobPattern,
  mergeVscodeExtensions,
  parseRuleFrontmatter,
} from '../lib/client-adapters.mjs';
import { scanWorkspace } from '../lib/workspace-scanner.mjs';
import { composeRoleSelection } from '../lib/profile-composer.mjs';
import { resolveModelPreset } from '../lib/model-compiler.mjs';
import { handleMcpRequest, searchKnowledge } from '../lib/mcp-server.mjs';
import { PACKAGE_ROOT, TEMPLATES_DIR } from '../lib/constants.mjs';

describe('Cross-Platform Node.js Guardrail Hooks (hook-guard.mjs)', () => {
  it('chặn đúng các lệnh hủy diệt, force-push production, xóa nhánh chính, DROP SQL và đọc .env', () => {
    const blockedCases = [
      'rm -rf /',
      'rm -fr /',
      'rm -r -f /',
      'rm -rf /*',
      'rm -rf ~',
      'rm -rf ~/',
      'git push --force origin main',
      'git push origin main --force',
      'git push origin production -f',
      'git push -f origin production',
      'git branch -D main',
      'git reset --hard HEAD~3',
      'psql -c "DROP TABLE orders;"',
      'mysql -e "TRUNCATE TABLE users"',
      'cat .env.production',
      'head -n 50 .env',
      'cat ".env"',
      'cat .env|grep KEY',
    ];
    for (const cmd of blockedCases) {
      const res = evaluatePreToolCommand(cmd);
      assert.equal(res.blocked, true, `Phải chặn lệnh nguy hiểm: ${cmd}`);
    }
  });

  it('cho phép các lệnh phát triển an toàn đi qua', () => {
    const safeCases = [
      'git status',
      'npm test',
      'git push origin feat/PROJ-101-login',
      'git branch -d feat/old-feature',
      'rm -rf dist/',
      'cat .env.example',
      'head -n 20 .env.sample',
      'cat .env.template',
    ];
    for (const cmd of safeCases) {
      const res = evaluatePreToolCommand(cmd);
      assert.equal(res.blocked, false, `Không được chặn nhầm lệnh an toàn: ${cmd}`);
    }
  });

  it('extractPostToolTarget đọc chuẩn stdin JSON của Claude Code & Antigravity và fallback TOOL_INPUT', () => {
    assert.equal(
      extractPostToolTarget(JSON.stringify({ tool_input: { file_path: '.agents/rules/code-review.md' } })),
      '.agents/rules/code-review.md',
    );
    assert.equal(
      extractPostToolTarget(JSON.stringify({ input: { Path: '/tmp/ws/.agents/harness.yaml' } })),
      '/tmp/ws/.agents/harness.yaml',
    );
    assert.equal(
      extractPostToolTarget('', '.agents/skills/tdd/SKILL.md'),
      '.agents/skills/tdd/SKILL.md',
    );
  });
});

describe('Multi-IDE Path-Scoped Rule Compiler (client-adapters.mjs)', () => {
  const roleSelection = composeRoleSelection('developer');
  const preset = resolveModelPreset('auto');

  it('parseRuleFrontmatter tách chuẩn trigger, description, paths và body', () => {
    const parsed = parseRuleFrontmatter(`---
trigger: model_decision
description: "Test rule"
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# Body Content
Hello world`);
    assert.equal(parsed.trigger, 'model_decision');
    assert.equal(parsed.description, 'Test rule');
    assert.deepEqual(parsed.paths, ['**/*.ts', '**/*.tsx']);
    assert.match(parsed.body, /^# Body Content/);
  });

  it('Claude Code xuất single-string paths (brace expansion) giữ đủ 100% globs và không rơi pattern', () => {
    assert.equal(formatSingleGlobPattern(['a/**']), 'a/**');
    assert.equal(formatSingleGlobPattern(['docs/specs/**', 'docs/plans/**']), '{docs/specs/**,docs/plans/**}');
    const files = buildClaudeRuleFiles(roleSelection);
    assert.ok(files.length >= 4);
    for (const f of files) {
      assert.ok(f.destRel.startsWith('.claude/rules/'));
      assert.match(f.content, /^---\npaths: ".+"\n---/);
      assert.doesNotMatch(f.content, /^trigger:/m);
    }
    const testRule = files.find((f) => f.destRel.endsWith('testing-rules.md'));
    assert.ok(testRule && testRule.content.includes('**/test/**') && testRule.content.includes('**/__tests__/**'));
    const sddRule = files.find((f) => f.destRel.endsWith('spec-driven-development.md'));
    assert.ok(sddRule && sddRule.content.includes('docs/plans/**'));
    // git-workflow.md & code-review.md không có paths -> không được xuất vào .claude/rules/
    assert.ok(!files.some((f) => f.destRel.endsWith('git-workflow.md')));
    assert.ok(!files.some((f) => f.destRel.endsWith('code-review.md')));
  });

  it('Cursor biên dịch toàn bộ rules SSOT ra .cursor/rules/*.mdc với alwaysApply: false', () => {
    const files = buildCursorAdapterFiles(roleSelection, preset, '/tmp/demo');
    const ruleMdcs = files.filter((f) => f.destRel.startsWith('.cursor/rules/') && !f.destRel.endsWith('global-core.mdc'));
    assert.ok(ruleMdcs.length >= 8);
    for (const f of ruleMdcs) {
      assert.match(f.content, /alwaysApply: false/);
    }
    const engRule = ruleMdcs.find((f) => f.destRel.endsWith('engineering-rules.mdc'));
    assert.ok(engRule);
    assert.match(engRule.content, /globs:/);
  });

  it('VS Code biên dịch động .github/instructions/*.instructions.md từ SSOT có applyTo:', () => {
    const files = buildVscodeAdapterFiles(roleSelection, preset);
    const instrFiles = files.filter((f) => f.destRel.startsWith('.github/instructions/'));
    assert.ok(instrFiles.length >= 4);
    for (const f of instrFiles) {
      assert.match(f.content, /^---\napplyTo: ".+"\n---/);
    }
  });

  it('mergeVscodeExtensions hỗ trợ JSONC comments và không ghi đè phá hỏng file JSON lỗi cú pháp', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jsonc-test-'));
    try {
      const extFile = path.join(tmp, '.vscode', 'extensions.json');
      fs.mkdirSync(path.dirname(extFile), { recursive: true });
      // Case 1: JSONC có comment + trailing comma -> vẫn bảo toàn extension cũ
      fs.writeFileSync(extFile, '{\n  // Custom extension\n  "recommendations": ["my.custom-ext",],\n}\n');
      assert.equal(mergeVscodeExtensions(tmp), '.vscode/extensions.json');
      const merged = JSON.parse(fs.readFileSync(extFile, 'utf8'));
      assert.ok(merged.recommendations.includes('my.custom-ext'));
      assert.ok(merged.recommendations.includes('github.copilot'));

      // Case 2: JSON hỏng hoàn toàn -> từ chối ghi đè, giữ nguyên nội dung gốc
      const broken = '{ broken json :::';
      fs.writeFileSync(extFile, broken);
      assert.equal(mergeVscodeExtensions(tmp), null);
      assert.equal(fs.readFileSync(extFile, 'utf8'), broken);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('runGovernanceCheck kiểm chứng đúng workspace hợp lệ và phát hiện lỗi thiếu thành phần', () => {
    const emptyTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gov-fail-'));
    try {
      const failRes = runGovernanceCheck(emptyTmp);
      assert.equal(failRes.ok, false);
      assert.ok(failRes.errors.length > 0);
    } finally {
      fs.rmSync(emptyTmp, { recursive: true, force: true });
    }
  });

  it('scanWorkspace đọc codegraph.json exclude và phân tầng kiến trúc repo (Shared Core / Backend API / Frontend Web)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-layer-'));
    try {
      fs.writeFileSync(path.join(tmp, 'codegraph.json'), JSON.stringify({ exclude: ['experimental-app/'] }));
      fs.mkdirSync(path.join(tmp, 'core'), { recursive: true });
      fs.writeFileSync(path.join(tmp, 'core', 'package.json'), JSON.stringify({ name: 'shared-core', dependencies: { typescript: '^5.0.0' } }));
      fs.mkdirSync(path.join(tmp, 'orders-api'), { recursive: true });
      fs.writeFileSync(path.join(tmp, 'orders-api', 'package.json'), JSON.stringify({ name: 'orders-api', dependencies: { '@nestjs/core': '^10.0.0' } }));
      fs.mkdirSync(path.join(tmp, 'admin-web'), { recursive: true });
      fs.writeFileSync(path.join(tmp, 'admin-web', 'package.json'), JSON.stringify({ name: 'admin-web', dependencies: { next: '^15.0.0', react: '^19.0.0' } }));
      fs.mkdirSync(path.join(tmp, 'experimental-app'), { recursive: true });
      fs.writeFileSync(path.join(tmp, 'experimental-app', 'package.json'), JSON.stringify({ name: 'experimental-app' }));

      const prof = scanWorkspace(tmp);
      const byPath = Object.fromEntries(prof.projects.map((p) => [p.path, p]));
      assert.equal(byPath.core.layer, 'Shared Core');
      assert.equal(byPath['orders-api'].layer, 'Backend API');
      assert.equal(byPath['admin-web'].layer, 'Frontend Web');
      assert.equal(byPath['experimental-app'], undefined);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('MCP Server Tokenized Search & Protocol Handling (mcp-server.mjs)', () => {
  it('hỗ trợ tìm kiếm đa từ khóa không liền chuỗi (tokenized weighted scoring)', () => {
    const lockHits = searchKnowledge('distributed lock finally', TEMPLATES_DIR);
    assert.ok(lockHits.length > 0);
    assert.ok(lockHits.some((h) => h.name.includes('architecture-reliability') || h.name.includes('tdd')));

    const pwHits = searchKnowledge('playwright accessibility', TEMPLATES_DIR);
    assert.ok(pwHits.length > 0);
    assert.equal(pwHits[0].name, 'webapp-testing');
  });

  it('xử lý notifications/initialized trả null và protocolVersion 2025-03-26', () => {
    const init = handleMcpRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' }, PACKAGE_ROOT);
    assert.equal(init.result.protocolVersion, '2025-03-26');
    const notif = handleMcpRequest({ jsonrpc: '2.0', method: 'notifications/initialized' }, PACKAGE_ROOT);
    assert.equal(notif, null);
  });
});
