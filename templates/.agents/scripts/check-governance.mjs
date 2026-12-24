#!/usr/bin/env node
/**
 * Cross-Platform Governance & Harness² c1..c8 Surface Checker (Node.js >= 18).
 * Thay thế hoàn toàn check-governance.sh & check-harness2-surface.py (không cần bash/python3).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ALWAYS_ON_BUDGET_CHARS = 12000;
const THIN_ADAPTER_MAX_LINES = 45;
const MAX_SKILL_LINES = 420;

export function runGovernanceCheck(workspaceRoot) {
  const root = path.resolve(workspaceRoot);
  const errors = [];
  const checks = [];

  const pass = (msg) => checks.push({ ok: true, msg });
  const fail = (msg) => {
    checks.push({ ok: false, msg });
    errors.push(msg);
  };

  // 1. Kiểm tra Harness² c1..c8 cốt lõi
  const requiredPaths = [
    ['c1 AGENTS.md', 'AGENTS.md'],
    ['c3 .agents/rules', '.agents/rules'],
    ['c4 .agents/AGENTS.md', '.agents/AGENTS.md'],
    ['c5 .agents/agents', '.agents/agents'],
    ['c6b .agents/skills', '.agents/skills'],
    ['c7 .agents/scripts/hook-guard.mjs', '.agents/scripts/hook-guard.mjs'],
    ['Harness manifest', '.agents/harness.yaml'],
  ];
  for (const [label, rel] of requiredPaths) {
    if (fs.existsSync(path.join(root, rel))) pass(`${label} tồn tại`);
    else fail(`Thiếu thành phần bắt buộc: ${label} (${rel})`);
  }

  // 2. Vendor adapters phải là adapter mỏng (<= 45 dòng)
  for (const adapter of ['CLAUDE.md', 'GEMINI.md', 'CURSOR.md']) {
    const full = path.join(root, adapter);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/).length;
    if (lines > THIN_ADAPTER_MAX_LINES) {
      fail(`${adapter} quá dày (${lines} > ${THIN_ADAPTER_MAX_LINES} dòng) — cần giữ mỏng theo chuẩn SSOT`);
    } else {
      pass(`${adapter} mỏng (${lines} dòng)`);
    }
  }

  // 3. Mọi rule trong .agents/rules/*.md phải có YAML frontmatter trigger rõ ràng & tính Always-On budget
  const rulesDir = path.join(root, '.agents', 'rules');
  let alwaysOnChars = 0;
  for (const coreFile of ['AGENTS.md', '.agents/AGENTS.md']) {
    const full = path.join(root, coreFile);
    if (fs.existsSync(full)) alwaysOnChars += fs.readFileSync(full, 'utf8').length;
  }

  if (fs.existsSync(rulesDir)) {
    for (const name of fs.readdirSync(rulesDir).filter((f) => f.endsWith('.md')).sort()) {
      const txt = fs.readFileSync(path.join(rulesDir, name), 'utf8');
      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fm || !/^trigger:\s*/m.test(fm[1])) {
        fail(`.agents/rules/${name} thiếu YAML frontmatter 'trigger:'`);
        alwaysOnChars += txt.length;
      } else {
        const isAlwaysOn = /^trigger:\s*always_on\b/m.test(fm[1]);
        if (isAlwaysOn) alwaysOnChars += txt.length;
        pass(`.agents/rules/${name} hợp lệ`);
      }
    }
  }

  if (alwaysOnChars > ALWAYS_ON_BUDGET_CHARS) {
    fail(`Always-On Context vượt trần: ${alwaysOnChars}/${ALWAYS_ON_BUDGET_CHARS} chars`);
  } else {
    pass(`Always-On Context đạt chuẩn: ${alwaysOnChars}/${ALWAYS_ON_BUDGET_CHARS} chars (~${Math.round(alwaysOnChars / 4)} tokens)`);
  }

  // 4. Mọi SKILL.md hợp lệ chuẩn agentskills.io (name, description, <= MAX_SKILL_LINES)
  const skillsDir = path.join(root, '.agents', 'skills');
  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const sm = path.join(skillsDir, entry.name, 'SKILL.md');
      if (!fs.existsSync(sm)) {
        fail(`Skill '${entry.name}' thiếu SKILL.md`);
        continue;
      }
      const txt = fs.readFileSync(sm, 'utf8');
      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const lineCount = txt.split(/\r?\n/).length;
      if (!fm || !/^name:\s*/m.test(fm[1]) || !/^description:\s*/m.test(fm[1])) {
        fail(`Skill '${entry.name}' thiếu name/description trong YAML frontmatter`);
      } else if (lineCount > MAX_SKILL_LINES) {
        fail(`Skill '${entry.name}' dài ${lineCount} dòng (> ${MAX_SKILL_LINES}) — cần đẩy chi tiết sang references/`);
      }
    }
  }

  // 5. Mọi Subagent trong .agents/agents/*.md phải có name, description & maxTurns
  const agentsDir = path.join(root, '.agents', 'agents');
  if (fs.existsSync(agentsDir)) {
    for (const name of fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort()) {
      const txt = fs.readFileSync(path.join(agentsDir, name), 'utf8');
      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fm || !/^name:\s*/m.test(fm[1]) || !/^description:\s*/m.test(fm[1])) {
        fail(`Agent '${name}' thiếu name/description trong frontmatter`);
      } else if (!/^maxTurns:\s*\d+/m.test(fm[1])) {
        fail(`Agent '${name}' thiếu maxTurns (bắt buộc giới hạn chống lặp vô hạn)`);
      }
    }
  }

  return { ok: errors.length === 0, alwaysOnChars, checks, errors };
}

function isDirectExecution(metaUrl) {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(metaUrl));
  } catch {
    return false;
  }
}

if (isDirectExecution(import.meta.url)) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const root = path.resolve(__dirname, '..', '..');
  const res = runGovernanceCheck(root);
  if (res.ok) {
    console.log(`GOVERNANCE OK — Always-On: ${res.alwaysOnChars}/${ALWAYS_ON_BUDGET_CHARS} chars.`);
    process.exit(0);
  } else {
    console.error('GOVERNANCE FAIL:');
    for (const err of res.errors) console.error(`  ✗ ${err}`);
    process.exit(1);
  }
}
