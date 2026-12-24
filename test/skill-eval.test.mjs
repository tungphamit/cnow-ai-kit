import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TEMPLATES_DIR } from '../lib/constants.mjs';
import { composeRoleSelection } from '../lib/profile-composer.mjs';
import {
  compileAgentsMd,
  compileClaudeAdapterMd,
  compileGeminiAdapterMd,
  resolveAgentEffort,
  resolveAgentModel,
  resolveModelPreset,
} from '../lib/model-compiler.mjs';
import { searchKnowledge } from '../lib/mcp-server.mjs';

const FORBIDDEN_DUPLICATE_SKILLS = [
  'brainstorming',
  'grilling',
  'test-driven-development',
  'systematic-debugging',
  'code-review-assistant',
  'single-flow-task-execution',
  'squash-branch',
  'git-branch-squash',
  'playwright-e2e-automation',
  'graphify',
];

describe('Skill Hygiene, Subagent Least-Privilege & Trigger Routing Eval (v4.0)', () => {
  it('100% skills đạt chuẩn agentskills.io (0 trùng lặp, <= 420 dòng, description <= 185 chars)', () => {
    const skillsDir = path.join(TEMPLATES_DIR, '.agents', 'skills');
    const dirs = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory());
    assert.ok(dirs.length >= 35 && dirs.length <= 50, `Số lượng canonical skills hợp lý: ${dirs.length}`);

    for (const dup of FORBIDDEN_DUPLICATE_SKILLS) {
      assert.ok(!fs.existsSync(path.join(skillsDir, dup)), `Không được tồn tại skill trùng/lỗi thời: ${dup}`);
    }

    for (const d of dirs) {
      const sm = path.join(skillsDir, d.name, 'SKILL.md');
      assert.ok(fs.existsSync(sm), `Thiếu SKILL.md cho ${d.name}`);
      const txt = fs.readFileSync(sm, 'utf8');
      const lines = txt.split(/\r?\n/).length;
      assert.ok(lines <= 420, `Skill ${d.name} quá dài (${lines} dòng > 420)`);

      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      assert.ok(fm, `Skill ${d.name} thiếu YAML frontmatter`);
      const nameM = fm[1].match(/^name:\s*(.+)$/m);
      const descM = fm[1].match(/^description:\s*(.+)$/m);
      assert.ok(nameM && descM, `Skill ${d.name} thiếu name hoặc description`);
      const nameVal = nameM[1].trim().replace(/^["']|["']$/g, '');
      const descVal = descM[1].trim().replace(/^["']|["']$/g, '');
      assert.equal(nameVal, d.name, `name '${nameVal}' không khớp thư mục '${d.name}'`);
      assert.ok(descVal.length <= 185, `description của ${d.name} quá dài (${descVal.length} > 185 chars)`);
    }
  });

  it('9/9 subagents tuân thủ Least Privilege (maxTurns, disallowedTools cho read-only, isolation cho qa-debugger)', () => {
    const agentsDir = path.join(TEMPLATES_DIR, '.agents', 'agents');
    const files = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md'));
    assert.equal(files.length, 9);

    for (const f of files) {
      const txt = fs.readFileSync(path.join(agentsDir, f), 'utf8');
      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      assert.ok(fm, `${f} thiếu frontmatter`);
      assert.match(fm[1], /^maxTurns:\s*\d+/m, `${f} thiếu maxTurns`);
    }

    for (const ro of ['code-reviewer.md', 'systems-architect.md']) {
      const txt = fs.readFileSync(path.join(agentsDir, ro), 'utf8');
      assert.match(txt, /disallowedTools:\s*\[Write,\s*Edit\]/, `${ro} phải chặn Write/Edit`);
    }

    const qa = fs.readFileSync(path.join(agentsDir, 'qa-debugger.md'), 'utf8');
    assert.match(qa, /isolation:\s*worktree/, 'qa-debugger.md phải bật isolation: worktree');
  });

  it('Hybrid 3-Tier: AGENTS.md có <important if> + Skill Router, Core Skills có Anti-Rationalization và mỗi role mặc định <= 12 Core Skills', () => {
    const agentsMd = fs.readFileSync(path.join(TEMPLATES_DIR, 'AGENTS.md'), 'utf8');
    assert.match(agentsMd, /<important if="/);
    assert.match(agentsMd, /Skill Router/);

    for (const coreSkill of ['debug', 'tdd', 'code-review', 'brainstorm', 'verify']) {
      const txt = fs.readFileSync(path.join(TEMPLATES_DIR, '.agents', 'skills', coreSkill, 'SKILL.md'), 'utf8');
      assert.match(txt, /Anti-Rationalization/i, `${coreSkill} phải có bảng Anti-Rationalization`);
    }

    // Chống Skill Shadowing (SkillsBench 2026): mỗi role mặc định chỉ cài 6–12 Core Skills & 0 dead router links
    const allDiskSkills = new Set(
      fs.readdirSync(path.join(TEMPLATES_DIR, '.agents', 'skills'), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name),
    );
    const autoPreset = resolveModelPreset('auto');
    for (const role of ['ba', 'uiux', 'developer', 'techlead', 'qc', 'devops']) {
      const coreSel = composeRoleSelection(role, { includeOptionalSkills: false });
      assert.ok(
        coreSel.skills.size >= 6 && coreSel.skills.size <= 12,
        `Role '${role}' mặc định phải trong khoảng 6–12 Core Skills, thực tế: ${coreSel.skills.size}`,
      );
      const compiledAgents = compileAgentsMd(coreSel, autoPreset);
      const routerSection = compiledAgents.split('## 4. Skill Router')[1] || '';
      const routerSkills = [...routerSection.matchAll(/`([a-z0-9-]+)`/g)]
        .map((m) => m[1])
        .filter((s) => allDiskSkills.has(s));
      for (const rs of routerSkills) {
        assert.ok(coreSel.skills.has(rs), `Dead router link ở role '${role}': '${rs}' không thuộc Core Skills`);
      }

      // Kiểm tra giọng văn chuẩn model 12/2026: không dùng ALL-CAPS gắt (BẮT BUỘC / TUYỆT ĐỐI / CẤM)
      for (const doc of [
        compiledAgents,
        compileClaudeAdapterMd(coreSel, autoPreset, '/tmp/demo'),
        compileGeminiAdapterMd(coreSel, autoPreset, '/tmp/demo'),
      ]) {
        assert.doesNotMatch(doc, /\b(BẮT BUỘC|TUYỆT ĐỐI|CẤM)\b/);
      }

      const fullSel = composeRoleSelection(role, { includeOptionalSkills: true });
      assert.ok(
        fullSel.skills.has('*') || fullSel.skills.size > coreSel.skills.size,
        `Role '${role}' với --all-skills phải mở rộng thêm optionalSkills`,
      );
    }

    // Kiểm tra 4 file CSV tinh tuyển offline của ui-ux-pro-max
    const uiRefs = path.join(TEMPLATES_DIR, '.agents', 'skills', 'ui-ux-pro-max', 'references');
    for (const csv of ['colors.csv', 'typography.csv', 'ux-guidelines.csv', 'ui-reasoning.csv']) {
      assert.ok(fs.existsSync(path.join(uiRefs, csv)), `Thiếu reference CSV ${csv} của ui-ux-pro-max`);
    }

    // Kiểm tra presets model 12/2026 (Gemini 4 Neon/Carbon, Claude 5.6, GPT-6.3 Astra) & effort
    for (const pid of ['gemini-neon', 'gemini-carbon', 'claude-5.6', 'gpt-6.3-astra', 'hybrid']) {
      const p = resolveModelPreset(pid);
      assert.equal(resolveAgentEffort('code-reviewer.md', p), 'high');
      assert.equal(resolveAgentEffort('qa-debugger.md', p), 'high');
      assert.equal(resolveAgentEffort('backend-engineer.md', p), 'medium');
    }
    const hybrid = resolveModelPreset('hybrid');
    assert.equal(resolveAgentModel('qa-debugger.md', hybrid, 'gemini'), 'pro');
    assert.equal(resolveAgentModel('qa-debugger.md', hybrid, 'claude'), 'sonnet');
    const neon = resolveModelPreset('gemini-neon');
    assert.equal(resolveAgentModel('systems-architect.md', neon, 'gemini'), 'Gemini Neon (High)');
    const carbon = resolveModelPreset('gemini-carbon');
    assert.equal(resolveAgentModel('systems-architect.md', carbon, 'gemini'), 'Gemini Carbon (High)');
    const astra = resolveModelPreset('gpt-6.3-astra');
    assert.equal(resolveAgentModel('systems-architect.md', astra, 'openai'), 'gpt-6.3-astra');
  });

  it('Skill Trigger Eval Suite: 18 truy vấn thực tế định tuyến đúng canonical skill trong Top 3', () => {
    const evalCases = [
      ['grill-me popup frontier', 'grill-me'],
      ['brainstorm ticket jira', 'brainstorm'],
      ['tdd red green refactor', 'tdd'],
      ['debug root cause tracing', 'debug'],
      ['code-review 5 chieu', 'code-review'],
      ['playwright with_server e2e', 'webapp-testing'],
      ['wcag mobile-first design tokens', 'ui-ux-pro-max'],
      ['safe squash worktree finish-branch', 'finish-branch'],
      ['git worktree isolated', 'worktree'],
      ['write-plan bite-sized', 'write-plan'],
      ['execute-plan single-flow', 'execute-plan'],
      ['prd spec requirement', 'ba-prd-spec'],
      ['owasp security rbac idor', 'qa-security-owasp-audit'],
      ['ci cd pipeline docker', 'devops-ci-cd'],
      ['database indexing full scan', 'database-indexing-optimization'],
      ['presigned url s3 multipart', 'cloud-storage-s3'],
      ['webhook hmac idempotency', 'payment-webhook-reliability'],
      ['workspace-onboarding scan manifest', 'workspace-onboarding'],
    ];

    for (const [query, expected] of evalCases) {
      const hits = searchKnowledge(query, TEMPLATES_DIR);
      const top3 = hits.slice(0, 3).map((h) => h.name);
      assert.ok(
        top3.includes(expected),
        `Query "${query}" kỳ vọng '${expected}' trong Top 3, nhưng nhận được: [${top3.join(', ')}]`,
      );
    }
  });
});
