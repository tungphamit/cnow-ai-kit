#!/usr/bin/env node
/**
 * Cross-Platform Guardrail Hook cho AI Coding Agent (Node.js >= 18, không cần python3/bash).
 * - pre-tool / claude-pre-tool: chặn lệnh shell hủy diệt, force-push production, xóa nhánh chính, DROP SQL, in .env.
 * - post-tool: đọc chuẩn stdin JSON (kèm fallback TOOL_INPUT) và tự kiểm tra governance drift khi sửa `.agents/`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const DANGEROUS_PATTERNS = [
  {
    id: 'destructive-rm',
    regex: /\brm\s+(?:-[a-zA-Z]*(?:r[a-zA-Z]*f|f[a-zA-Z]*r)[a-zA-Z]*|(?:-[rRf]|--recursive|--force)\s+(?:-[rRf]|--recursive|--force))\s+["']?(?:\/(?:\*|\s|$)|~(?:\/|\s|$)|\$HOME(?:\/|\s|$)|\.\.(?:\/|\s|$))/,
    reason: 'Chặn lệnh xóa đệ quy nguy hiểm ở thư mục gốc/home/cha.',
  },
  {
    id: 'force-push-protected',
    regex: /\bgit\s+push\b[^\n]*(?:(?:\s--force\b|\s-f\b)[^\n]*\b(main|master|production|prod|release)\b|\b(main|master|production|prod|release)\b[^\n]*(?:\s--force\b|\s-f\b))/i,
    reason: 'Chặn git push --force/-f lên nhánh production/main.',
  },
  {
    id: 'delete-protected-branch',
    regex: /\bgit\s+branch\s+-[a-zA-Z]*D[a-zA-Z]*\s+(main|master|production|prod)\b/i,
    reason: 'Chặn xóa cứng nhánh bảo vệ (main/master/production).',
  },
  {
    id: 'hard-reset-history',
    regex: /\bgit\s+reset\s+--hard\s+HEAD~/,
    reason: 'Chặn git reset --hard làm mất commit khi chưa được xác nhận.',
  },
  {
    id: 'destructive-sql',
    regex: /\b(DROP\s+(DATABASE|TABLE)|TRUNCATE\s+TABLE)\b/i,
    reason: 'Chặn câu lệnh SQL hủy diệt (DROP DATABASE/TABLE, TRUNCATE TABLE).',
  },
  {
    id: 'secret-file-dump',
    // Chặn đọc/quét trực tiếp .env / .env.local / .env.production... nhưng cho phép file mẫu (.env.example, .env.sample, .env.template, .env.dist)
    regex: /\b(cat|head|tail|less|more|type|grep|rg|sed|awk|bat)\b[^\n;|&]*[\s"'][^\s;|&"']*\.env(?:\.(?!example\b|sample\b|template\b|dist\b)[a-zA-Z0-9_-]+)?(["'\s;|&]|$)/,
    reason: 'Chặn đọc/in trực tiếp file .env chứa bí mật ra terminal.',
  },
];

export function evaluatePreToolCommand(command) {
  const cmd = String(command || '');
  for (const rule of DANGEROUS_PATTERNS) {
    if (rule.regex.test(cmd)) {
      return { blocked: true, id: rule.id, reason: `[Guardrail] ${rule.reason}` };
    }
  }
  return { blocked: false, id: null, reason: null };
}

export function extractPostToolTarget(stdinRaw, envToolInput = '') {
  const raw = String(stdinRaw || '').trim();
  if (raw) {
    try {
      const payload = JSON.parse(raw);
      const ti = payload?.tool_input || payload?.input || payload || {};
      const candidate =
        ti.file_path || ti.filePath || ti.path || ti.Path || ti.TargetFile || '';
      if (candidate) return String(candidate);
    } catch {
      // Fallback sang chuỗi thô nếu không phải JSON
      return raw;
    }
  }
  return String(envToolInput || '');
}

function readStdinSync() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function runMain() {
  const mode = process.argv[2] || 'pre-tool';
  const stdinRaw = readStdinSync();

  if (mode === 'post-tool') {
    const target = extractPostToolTarget(stdinRaw, process.env.TOOL_INPUT || '');
    if (/\.agents\/(rules|skills|agents|harness\.yaml)/.test(target.replace(/\\/g, '/'))) {
      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      const checker = path.join(__dirname, 'check-governance.mjs');
      if (fs.existsSync(checker)) {
        const res = spawnSync(process.execPath, [checker], {
          cwd: path.resolve(__dirname, '..', '..'),
          stdio: 'pipe',
          encoding: 'utf8',
        });
        if (res.status !== 0) {
          process.stdout.write(
            JSON.stringify({
              decision: 'block',
              reason: 'Governance Drift: Chạy `node .agents/scripts/check-governance.mjs` để xem chi tiết lỗi.',
            }) + '\n',
          );
        }
      }
    }
    return;
  }

  // pre-tool / claude-pre-tool
  if (!stdinRaw.trim()) return;
  let cmd = '';
  try {
    const payload = JSON.parse(stdinRaw);
    const ti = payload?.tool_input || payload?.input || {};
    cmd = String(ti.command || ti.CommandLine || '');
  } catch {
    return;
  }
  const verdict = evaluatePreToolCommand(cmd);
  if (verdict.blocked) {
    process.stdout.write(JSON.stringify({ decision: 'block', reason: verdict.reason }) + '\n');
  }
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
  runMain();
}
