import fs from 'node:fs';
import path from 'node:path';
import { COLORS, MANIFEST_FILENAME } from './constants.mjs';
import { readManifest, removeEmptyDirs } from './fs-utils.mjs';
import { cleanManagedMcpConfigs } from './mcp-setup.mjs';

const CLAUDE_HOOK_MARKER = 'agy-hook-guard.py';
const CLAUDE_POST_HOOK_MARKER = 'check-governance.sh';

function cleanClaudeSettingsHooks(targetDir, dryRun) {
  const settingsPath = path.join(targetDir, '.claude', 'settings.json');
  if (!fs.existsSync(settingsPath)) return false;

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  } catch {
    return false;
  }

  if (!parsed || typeof parsed.hooks !== 'object' || parsed.hooks === null) {
    return false;
  }

  let changed = false;
  for (const eventName of ['PreToolUse', 'PostToolUse']) {
    if (!Array.isArray(parsed.hooks[eventName])) continue;
    const before = parsed.hooks[eventName].length;
    parsed.hooks[eventName] = parsed.hooks[eventName].filter((entry) => {
      const s = JSON.stringify(entry);
      return !s.includes(CLAUDE_HOOK_MARKER) && !s.includes(CLAUDE_POST_HOOK_MARKER);
    });
    if (parsed.hooks[eventName].length !== before) {
      changed = true;
    }
    if (parsed.hooks[eventName].length === 0) {
      delete parsed.hooks[eventName];
    }
  }

  if (Object.keys(parsed.hooks).length === 0) {
    delete parsed.hooks;
  }

  if (changed && !dryRun) {
    if (Object.keys(parsed).length === 0) {
      fs.unlinkSync(settingsPath);
      removeEmptyDirs(path.dirname(settingsPath), targetDir);
    } else {
      fs.writeFileSync(settingsPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
    }
  }

  return changed;
}

export function uninstallKit(targetDir, options = {}) {
  const { dryRun = false } = options;
  const resolved = path.resolve(targetDir);
  const manifest = readManifest(resolved);

  if (!manifest) {
    console.log(
      `${COLORS.yellow}⚠ Không tìm thấy ${MANIFEST_FILENAME} tại ${resolved}. Không có gì để gỡ.${COLORS.reset}`,
    );
    return { removed: 0 };
  }

  let removed = 0;
  for (const relPath of manifest.managedFiles || []) {
    const fullPath = path.join(resolved, relPath);
    if (fs.existsSync(fullPath)) {
      if (!dryRun) {
        fs.unlinkSync(fullPath);
        removeEmptyDirs(path.dirname(fullPath), resolved);
      }
      removed++;
    }
  }

  const cleanedHooks = cleanClaudeSettingsHooks(resolved, dryRun);
  const cleanedMcpFiles = cleanManagedMcpConfigs(resolved, { dryRun });

  const manifestPath = path.join(resolved, MANIFEST_FILENAME);
  if (!dryRun && fs.existsSync(manifestPath)) {
    fs.unlinkSync(manifestPath);
  }

  const prefix = dryRun ? '[DRY-RUN] ' : '';
  console.log(
    `${COLORS.green}✓ ${prefix}Đã gỡ ${removed} file do cnow-ai-kit quản lý.${COLORS.reset}`,
  );
  if (cleanedHooks) {
    console.log('  ✓ Đã gỡ hooks của cnow-ai-kit khỏi .claude/settings.json (giữ nguyên cấu hình khác của user).');
  }
  if (cleanedMcpFiles.length > 0) {
    console.log(`  ✓ Đã gỡ các mục MCP do kit quản lý khỏi: ${cleanedMcpFiles.join(', ')} (giữ nguyên MCP riêng của user).`);
  }
  return { removed, cleanedHooks, cleanedMcpFiles };
}
