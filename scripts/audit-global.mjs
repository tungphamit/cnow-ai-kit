#!/usr/bin/env node
/**
 * Zero-Leak Global Audit (`npm run audit:global`):
 * Đảm bảo toàn bộ tài sản Global SSOT (`templates/`, `profiles/`, `lib/`, `models/`)
 * 100% Project-Agnostic: KHÔNG chứa tên thương hiệu/đối tác, tên repo cụ thể,
 * mã ticket dự án cũ, đường dẫn cá nhân hay secret.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS, PACKAGE_ROOT } from '../lib/constants.mjs';
import { isTextFile, walkFiles } from '../lib/fs-utils.mjs';

const SCAN_DIRS = ['bin', 'templates', 'profiles', 'lib', 'models', 'docs'];

// Loại trừ thư viện tham khảo upstream bên thứ 3 (như data CSS/template nguyên gốc của ui-ux-pro-max / superpowers)
const EXCLUDED_PATH_FRAGMENTS = [
  'templates/.agents/skills/ui-ux-pro-max/data/',
  'templates/.agents/skills/ui-ux-pro-max/references/',
  'templates/.agents/skills/planning-with-files/scripts/',
  'templates/.agents/skills/writing-skills/references/',
  'templates/.agents/skills/systematic-debugging/',
  'templates/.agents/skills/using-superpowers/references/',
  'docs/plans/',
];

const FORBIDDEN_PATTERNS = [
  { name: 'Thương hiệu Pico / Nguyễn Kim / Cnow đặc thù', regex: /\b(nguyễn kim|nguyenkim|pico\s+retail|pico-engineering|pico-antifacts|pico-multi-repo|cnow-engineering-suite|cnow-workspace-doctor|cnow-multi-repo|cnow-architect|ba-cnow-domain-glossary|gitlab cnow|cnow it|cnow core|tại cnow(?!-ai-kit)|của cnow(?!-ai-kit))\b/i },
  { name: 'Skill đặc thù storefront cũ', regex: /\b(storefront-visual-cwv|storefront-uiux-a11y|storefront-seo-audit|storefront-load-test)\b/i },
  { name: 'Đối tác cụ thể (TCB/Payoo/OnePay/MSB/GHTK/Odoo/VNPT/MobiFone/Viettel/VietGuys)', regex: /\b(techcombank|payoo|onepay|ghtk|odoo|vnpt|mobifone|viettel|vietguys|nexg)\b/i },
  { name: 'Repo nội bộ Cnow (ecom-*/nk-*/cnow-web)', regex: /\b(ecom-admin|ecom-finance|ecom-ecommerce|ecom-marketing|ecom-catalog|ecom-inventory|ecom-invoice|ecom-market|ecom-worker|ecom-auth|ecom-iam|ecom-statistic|ecom-desktop-web|ecom-mobile-web|nk-desktop-web|nk-mobile-web|cnow-web)\b/i },
  { name: 'Mã Jira dự án cũ (IO-XXXX / IO-5xxx)', regex: /\bIO-(?:XXXX|\d{3,5})\b/ },
  { name: 'Đường dẫn máy cá nhân (/Users/<name>)', regex: /\/Users\/[a-zA-Z0-9._-]+/ },
  { name: 'Secret / API Token', regex: /\b(sk-[a-zA-Z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35})\b/ },
];

export function runGlobalAudit(rootDir = PACKAGE_ROOT) {
  const violations = [];
  let scannedFiles = 0;

  for (const dirName of SCAN_DIRS) {
    const absDir = path.join(rootDir, dirName);
    if (!fs.existsSync(absDir)) continue;
    for (const f of walkFiles(absDir, rootDir)) {
      if (EXCLUDED_PATH_FRAGMENTS.some((frag) => f.relPath.includes(frag))) continue;
      if (!isTextFile(f.fullPath)) continue;
      scannedFiles++;
      const text = fs.readFileSync(f.fullPath, 'utf8');
      const lines = text.split(/\r?\n/);
      for (const rule of FORBIDDEN_PATTERNS) {
        for (let i = 0; i < lines.length; i++) {
          const m = lines[i].match(rule.regex);
          if (m) {
            violations.push({
              file: f.relPath,
              line: i + 1,
              rule: rule.name,
              match: m[0],
            });
          }
        }
      }
    }
  }

  // Kiểm tra ngân sách Always-On & chất lượng templates v4.0 (chống Context Rot theo ETH Zurich & Anthropic)
  const tplAgents = path.join(rootDir, 'templates', 'AGENTS.md');
  const tplDotAgents = path.join(rootDir, 'templates', '.agents', 'AGENTS.md');
  const tplRulesDir = path.join(rootDir, 'templates', '.agents', 'rules');
  let alwaysOnChars = 0;
  if (fs.existsSync(tplAgents)) alwaysOnChars += fs.readFileSync(tplAgents, 'utf8').length;
  if (fs.existsSync(tplDotAgents)) alwaysOnChars += fs.readFileSync(tplDotAgents, 'utf8').length;
  if (fs.existsSync(tplRulesDir)) {
    for (const f of fs.readdirSync(tplRulesDir).filter((n) => n.endsWith('.md'))) {
      const txt = fs.readFileSync(path.join(tplRulesDir, f), 'utf8');
      const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fm || !/^trigger:\s*/m.test(fm[1])) {
        violations.push({ file: `templates/.agents/rules/${f}`, line: 1, rule: 'Rule thiếu frontmatter trigger', match: f });
        alwaysOnChars += txt.length;
      } else if (/^trigger:\s*always_on\b/m.test(fm[1])) {
        alwaysOnChars += txt.length;
      }
    }
  }
  if (alwaysOnChars > 8000) {
    violations.push({
      file: 'templates/AGENTS.md',
      line: 1,
      rule: 'Always-On Context vượt trần v4.0 Hybrid (<= 8000 chars)',
      match: `${alwaysOnChars} chars`,
    });
  }

  return { ok: violations.length === 0, scannedFiles, alwaysOnChars, violations };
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
  const res = runGlobalAudit();
  if (!res.ok) {
    console.error(`${COLORS.red}${COLORS.bold}✗ GLOBAL AUDIT FAILED (${res.violations.length} vi phạm trên ${res.scannedFiles} files):${COLORS.reset}`);
    for (const v of res.violations.slice(0, 40)) {
      console.error(`  - ${v.file}:${v.line} [${v.rule}] → "${v.match}"`);
    }
    process.exit(1);
  }
  console.log(`${COLORS.green}${COLORS.bold}✓ GLOBAL AUDIT OK${COLORS.reset} — Đã quét ${res.scannedFiles} files, 0 rò rỉ, Always-On=${res.alwaysOnChars}/8000 chars.`);
}
