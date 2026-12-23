#!/usr/bin/env node
/**
 * Selective Sync (v3.0):
 * Từ v3.0.0, `templates/` của cnow-ai-kit là Global SSOT độc lập (Project-Agnostic).
 * Script này KHÔNG ghi đè toàn bộ `.agents/` từ workspace Cnow nữa, mà chỉ đồng bộ có chọn lọc
 * các upstream generic skills (`systematic-debugging`, `using-superpowers`, `writing-skills`,
 * `graphify`, `planning-with-files`) rồi tự chạy `audit-global.mjs` xác nhận 0 rò rỉ.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { COLORS, TEMPLATES_DIR } from '../lib/constants.mjs';
import { runGlobalAudit } from './audit-global.mjs';

const SELECTIVE_GENERIC_SKILLS = [
  'systematic-debugging',
  'using-superpowers',
  'writing-skills',
  'graphify',
  'planning-with-files',
];

function parseSourceArg() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--source');
  if (idx !== -1 && args[idx + 1]) return path.resolve(args[idx + 1]);
  return path.resolve(os.homedir(), 'cnow');
}

function main() {
  const sourceRoot = parseSourceArg();
  const srcSkillsRoot = path.join(sourceRoot, '.agents', 'skills');
  if (!fs.existsSync(srcSkillsRoot)) {
    console.error(`${COLORS.red}✗ Không tìm thấy ${srcSkillsRoot}${COLORS.reset}`);
    process.exit(1);
  }

  let synced = 0;
  for (const skill of SELECTIVE_GENERIC_SKILLS) {
    const src = path.join(srcSkillsRoot, skill);
    const dst = path.join(TEMPLATES_DIR, '.agents', 'skills', skill);
    if (!fs.existsSync(src)) continue;
    fs.rmSync(dst, { recursive: true, force: true });
    fs.cpSync(src, dst, { recursive: true });
    synced++;
  }

  console.log(`${COLORS.green}✓ Đã đồng bộ có chọn lọc ${synced} generic upstream skills.${COLORS.reset}`);
  const audit = runGlobalAudit();
  if (!audit.ok) {
    console.error(`${COLORS.red}✗ Phát hiện ${audit.violations.length} vi phạm Global Audit!${COLORS.reset}`);
    for (const v of audit.violations.slice(0, 20)) {
      console.error(`  - ${v.file}:${v.line} [${v.rule}] → "${v.match}"`);
    }
    process.exit(1);
  }
  console.log(`${COLORS.green}✓ Global Audit PASS (${audit.scannedFiles} files sạch 100%).${COLORS.reset}`);
}

main();
