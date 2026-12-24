import fs from 'node:fs';
import path from 'node:path';
import {
  CLAUDE_HOOK_MARKERS,
  COLORS,
  KIT_NAME,
  KIT_VERSION,
  TEMPLATES_DIR,
  VALID_CLIENTS,
} from './constants.mjs';
import {
  applyExecutablePermissions,
  backupFileIfModified,
  getManagedFileMap,
  normalizePosixPath,
  readManifest,
  removeEmptyDirs,
  renderTemplateContent,
  walkFiles,
  writeBufferFile,
  writeManifest,
} from './fs-utils.mjs';
import { composeRoleSelection, isAgentAssetIncluded } from './profile-composer.mjs';
import {
  applyModelToAgentFrontmatter,
  compileAgentsMd,
  compileClaudeAdapterMd,
  compileGeminiAdapterMd,
  resolveAgentEffort,
  resolveAgentModel,
  resolveModelPreset,
} from './model-compiler.mjs';
import {
  buildAppBundleFiles,
  buildClaudeRuleFiles,
  buildCursorAdapterFiles,
  buildVscodeAdapterFiles,
  mergeVscodeExtensions,
} from './client-adapters.mjs';
import { applyMcpConfigs, DEFAULT_MCP_SERVERS } from './mcp-setup.mjs';

function parseJsonOrJsonc(rawText) {
  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    // Hỗ trợ file cấu hình JSONC (comment //, /* */ và dấu phẩy thừa)
    const stripped = rawText
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
      .replace(/,\s*([}\]])/g, '$1');
    try {
      return { ok: true, data: JSON.parse(stripped) };
    } catch {
      return { ok: false, data: null };
    }
  }
}

export function resolveClientsList(clientsInput = 'all') {
  const rawTokens = Array.isArray(clientsInput)
    ? clientsInput
    : String(clientsInput || 'all').split(',');

  const tokens = [...new Set(rawTokens.map((t) => t.trim().toLowerCase()).filter(Boolean))];
  if (tokens.length === 0) tokens.push('all');

  for (const t of tokens) {
    if (!VALID_CLIENTS.includes(t)) {
      throw new Error(
        `Client/Target không hợp lệ: '${t}'. Hỗ trợ: ${VALID_CLIENTS.join(', ')}`,
      );
    }
  }

  if (tokens.includes('all')) {
    return ['antigravity', 'claude', 'vscode', 'cursor'];
  }
  return tokens;
}

function buildClaudeHooksConfig(workspaceRootPosix) {
  return {
    PreToolUse: [
      {
        matcher: 'Bash',
        hooks: [
          {
            type: 'command',
            command: `node "${workspaceRootPosix}/.agents/scripts/hook-guard.mjs" claude-pre-tool`,
          },
        ],
      },
    ],
    PostToolUse: [
      {
        matcher: 'Edit|Write',
        hooks: [
          {
            type: 'command',
            command: `node "${workspaceRootPosix}/.agents/scripts/hook-guard.mjs" post-tool`,
          },
        ],
      },
    ],
  };
}

function mergeClaudeSettings(targetDir, workspaceRootPosix, options = {}) {
  const { dryRun = false } = options;
  const settingsPath = path.join(targetDir, '.claude', 'settings.json');

  let existing = {};
  if (fs.existsSync(settingsPath)) {
    const parsed = parseJsonOrJsonc(fs.readFileSync(settingsPath, 'utf8'));
    if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null) {
      console.warn(`${COLORS.yellow}⚠ Bỏ qua merge .claude/settings.json do file hiện tại không đúng cú pháp JSON/JSONC (tránh ghi đè mất cấu hình).${COLORS.reset}`);
      return null;
    }
    existing = parsed.data;
  }

  const desiredHooks = buildClaudeHooksConfig(workspaceRootPosix);
  const currentHooks =
    typeof existing.hooks === 'object' && existing.hooks !== null
      ? { ...existing.hooks }
      : {};

  for (const eventName of ['PreToolUse', 'PostToolUse']) {
    const existingList = Array.isArray(currentHooks[eventName]) ? currentHooks[eventName] : [];
    const filtered = existingList.filter((entry) => {
      const serialized = JSON.stringify(entry);
      return !CLAUDE_HOOK_MARKERS.some((m) => serialized.includes(m));
    });
    currentHooks[eventName] = [...filtered, ...desiredHooks[eventName]];
  }

  const merged = { ...existing, hooks: currentHooks };
  if (!dryRun) {
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  }
  return '.claude/settings.json';
}

/**
 * Xây dựng danh sách thao tác ghi file (template file hoặc nội dung biên dịch động).
 */
export function buildInstallPlan(options = {}) {
  const {
    roleSelection,
    clients,
    preset,
    workspaceRootPosix,
    includeHooks = true,
  } = options;

  const entries = [];
  const hasAntigravity = clients.includes('antigravity');
  const hasClaude = clients.includes('claude');
  const hasVscode = clients.includes('vscode');
  const hasCursor = clients.includes('cursor');
  const hasAppBundle = clients.includes('app-bundle');

  // Nếu chỉ chọn duy nhất `app-bundle`, không làm rác workspace bằng `.agents/`
  const needsWorkspaceCore = hasAntigravity || hasClaude || hasVscode || hasCursor;

  if (needsWorkspaceCore) {
    // Sinh động AGENTS.md theo đúng roleSelection để bảng Skill Router có 0 dead links
    entries.push({
      kind: 'generated',
      destRel: 'AGENTS.md',
      content: compileAgentsMd(roleSelection, preset),
    });

    const agentsDirSrc = path.join(TEMPLATES_DIR, '.agents');
    for (const item of walkFiles(agentsDirSrc, TEMPLATES_DIR)) {
      if (
        !includeHooks &&
        (item.relPath === '.agents/hooks.json' || item.relPath === '.agents/hooks/hooks.json')
      ) {
        continue;
      }
      if (!isAgentAssetIncluded(item.relPath, roleSelection)) {
        continue;
      }

      // Ánh xạ model preset & effort vào subagents `.agents/agents/*.md`
      if (item.relPath.startsWith('.agents/agents/') && item.relPath.endsWith('.md')) {
        const agentFile = path.basename(item.relPath);
        const mappedModel = resolveAgentModel(agentFile, preset, 'gemini');
        const mappedEffort = resolveAgentEffort(agentFile, preset);
        entries.push({
          kind: 'template',
          src: item.fullPath,
          destRel: item.relPath,
          transformText: (text) => applyModelToAgentFrontmatter(text, mappedModel, mappedEffort),
        });
      } else {
        entries.push({ kind: 'template', src: item.fullPath, destRel: item.relPath });
      }
    }

    const recommendedSrc = path.join(TEMPLATES_DIR, 'recommended-plugins.json');
    if (fs.existsSync(recommendedSrc)) {
      entries.push({
        kind: 'template',
        src: recommendedSrc,
        destRel: '.agents/recommended-plugins.json',
      });
    }
  }

  // 1. Gemini Antigravity Adapter
  if (hasAntigravity) {
    entries.push({
      kind: 'generated',
      destRel: 'GEMINI.md',
      content: compileGeminiAdapterMd(roleSelection, preset, workspaceRootPosix),
    });
  }

  // 2. Claude Code Adapter (XML optimized CLAUDE.md + .claude/{skills,agents} + path-scoped .claude/rules)
  if (hasClaude) {
    entries.push({
      kind: 'generated',
      destRel: 'CLAUDE.md',
      content: compileClaudeAdapterMd(roleSelection, preset, workspaceRootPosix),
    });

    for (const subdir of ['skills', 'agents']) {
      const subSrc = path.join(TEMPLATES_DIR, '.agents', subdir);
      for (const item of walkFiles(subSrc, subSrc)) {
        const canonicalRel = `.agents/${subdir}/${item.relPath}`;
        if (!isAgentAssetIncluded(canonicalRel, roleSelection)) continue;

        if (subdir === 'agents' && item.relPath.endsWith('.md')) {
          const agentFile = path.basename(item.relPath);
          const mappedModel = resolveAgentModel(agentFile, preset, 'claude');
          const mappedEffort = resolveAgentEffort(agentFile, preset);
          entries.push({
            kind: 'template',
            src: item.fullPath,
            destRel: `.claude/${subdir}/${item.relPath}`,
            transformText: (text) => applyModelToAgentFrontmatter(text, mappedModel, mappedEffort),
          });
        } else {
          entries.push({
            kind: 'template',
            src: item.fullPath,
            destRel: `.claude/${subdir}/${item.relPath}`,
          });
        }
      }
    }

    for (const f of buildClaudeRuleFiles(roleSelection)) {
      entries.push({ kind: 'generated', destRel: f.destRel, content: f.content });
    }
  }

  // 3. VS Code Adapter
  if (hasVscode) {
    for (const f of buildVscodeAdapterFiles(roleSelection, preset)) {
      entries.push({ kind: 'generated', destRel: f.destRel, content: f.content });
    }
  }

  // 4. Cursor Adapter
  if (hasCursor) {
    for (const f of buildCursorAdapterFiles(roleSelection, preset, workspaceRootPosix)) {
      entries.push({ kind: 'generated', destRel: f.destRel, content: f.content });
    }
  }

  // 5. Web/Desktop App Bundle (Claude Projects / Gemini Gems)
  let appBundleDir = null;
  if (hasAppBundle) {
    const bundle = buildAppBundleFiles(roleSelection, preset);
    appBundleDir = bundle.bundleDir;
    for (const f of bundle.files) {
      entries.push({ kind: 'generated', destRel: f.destRel, content: f.content });
    }
  }

  return { entries, appBundleDir };
}

/**
 * Thực thi cài đặt hoặc cập nhật cnow-ai-kit v4.0 vào thư mục đích.
 */
export function installKit(targetDir, options = {}) {
  const {
    role = 'all',
    clients: clientsArg,
    target, // tương thích ngược v1.0
    model = 'auto',
    dryRun = false,
    includeHooks = true,
    includeOptionalSkills = false,
    includeMcp = true,
    mcpServers = null,
    isUpdate = false,
    roleExplicit = false,
    clientsExplicit = false,
    modelExplicit = false,
    silent = false,
  } = options;

  const resolvedTargetDir = path.resolve(targetDir);
  const workspaceRootPosix = normalizePosixPath(resolvedTargetDir);
  const previousManifest = readManifest(resolvedTargetDir);
  const previousHashes = getManagedFileMap(previousManifest);

  const effectiveRoleInput =
    isUpdate && !roleExplicit && previousManifest?.roles ? previousManifest.roles : role;
  const effectiveClientsInput =
    isUpdate && !clientsExplicit && (previousManifest?.clients || previousManifest?.target)
      ? previousManifest.clients || previousManifest.target
      : clientsArg || target || 'all';
  const effectiveModelInput =
    isUpdate && !modelExplicit && previousManifest?.modelPreset
      ? previousManifest.modelPreset
      : model;

  const effectiveOptionalSkills =
    includeOptionalSkills || (isUpdate && Boolean(previousManifest?.includeOptionalSkills));
  const roleSelection = composeRoleSelection(effectiveRoleInput, {
    includeOptionalSkills: effectiveOptionalSkills,
  });
  const clients = resolveClientsList(effectiveClientsInput);
  const preset = resolveModelPreset(effectiveModelInput);

  const { entries, appBundleDir } = buildInstallPlan({
    roleSelection,
    clients,
    preset,
    workspaceRootPosix,
    includeHooks,
  });

  const backupSessionId = new Date().toISOString().replace(/[:.]/g, '-');
  const fileHashes = {};
  const backedUpFiles = [];

  for (const entry of entries) {
    const destFull = path.join(resolvedTargetDir, entry.destRel);
    const prevHash = previousHashes[entry.destRel];
    if (backupFileIfModified(resolvedTargetDir, entry.destRel, prevHash, backupSessionId, { dryRun })) {
      backedUpFiles.push(entry.destRel);
    }

    let buffer;
    if (entry.kind === 'template') {
      buffer = renderTemplateContent(entry.src, workspaceRootPosix, entry.transformText).buffer;
    } else {
      buffer = Buffer.from(entry.content, 'utf8');
    }

    fileHashes[entry.destRel] = writeBufferFile(destFull, buffer, { dryRun });
  }

  const installedFiles = Object.keys(fileHashes).sort();

  // Dọn các file cũ do kit quản lý nhưng không còn trong profile/version mới
  const removedFiles = [];
  const newSet = new Set(installedFiles);
  for (const oldRel of Object.keys(previousHashes)) {
    if (!newSet.has(oldRel)) {
      removedFiles.push(oldRel);
      if (!dryRun) {
        const oldFull = path.join(resolvedTargetDir, oldRel);
        if (fs.existsSync(oldFull)) {
          backupFileIfModified(
            resolvedTargetDir,
            oldRel,
            previousHashes[oldRel],
            backupSessionId,
            { dryRun },
          );
          fs.unlinkSync(oldFull);
          removeEmptyDirs(path.dirname(oldFull), resolvedTargetDir);
        }
      }
    }
  }

  let claudeSettingsMerged = false;
  if (clients.includes('claude') && includeHooks) {
    mergeClaudeSettings(resolvedTargetDir, workspaceRootPosix, { dryRun });
    claudeSettingsMerged = true;
  }

  let vscodeExtMerged = false;
  if (clients.includes('vscode')) {
    mergeVscodeExtensions(resolvedTargetDir, { dryRun });
    vscodeExtMerged = true;
  }

  let mcpResult = { selectedIds: [], updatedFiles: [] };
  const hasWorkspaceClients = clients.some((c) => c !== 'app-bundle');
  const effectiveMcpServers =
    mcpServers !== null
      ? mcpServers
      : isUpdate && Array.isArray(previousManifest?.mcpServers)
        ? previousManifest.mcpServers
        : DEFAULT_MCP_SERVERS;
  if (includeMcp && hasWorkspaceClients) {
    mcpResult = applyMcpConfigs(resolvedTargetDir, {
      servers: effectiveMcpServers,
      clients,
      dryRun,
    });
  }

  applyExecutablePermissions(resolvedTargetDir, installedFiles, { dryRun });

  const manifest = {
    schemaVersion: 2,
    kit: KIT_NAME,
    version: KIT_VERSION,
    roles: roleSelection.roles,
    clients,
    target: clients.join(','), // giữ tương thích ngược với công cụ cũ
    modelPreset: preset.id,
    hooksEnabled: includeHooks,
    includeOptionalSkills: effectiveOptionalSkills,
    mcpManaged: includeMcp && hasWorkspaceClients,
    mcpServers: mcpResult.selectedIds,
    mcpFiles: mcpResult.updatedFiles,
    claudeSettingsManaged: claudeSettingsMerged,
    vscodeExtensionsManaged: vscodeExtMerged,
    workspaceRoot: workspaceRootPosix,
    installedAt: previousManifest?.installedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastBackupId: backedUpFiles.length > 0 ? backupSessionId : previousManifest?.lastBackupId || null,
    managedFiles: installedFiles,
    fileHashes,
  };

  writeManifest(resolvedTargetDir, manifest, { dryRun });

  const stats = {
    version: KIT_VERSION,
    roles: roleSelection.roles,
    clients,
    modelPreset: preset.id,
    totalFiles: installedFiles.length,
    removedFiles: removedFiles.length,
    backedUpFiles,
    appBundleDir,
    claudeSettingsMerged,
    vscodeExtMerged,
    mcpServers: mcpResult.selectedIds,
    mcpFiles: mcpResult.updatedFiles,
    dryRun,
  };

  if (!silent) {
    printInstallSummary(resolvedTargetDir, stats);
  }
  return stats;
}

function printInstallSummary(targetDir, stats) {
  const prefix = stats.dryRun ? '[DRY-RUN] ' : '';
  console.log('');
  console.log(
    `${COLORS.green}${COLORS.bold}✓ ${prefix}Đã cài đặt ${KIT_NAME} v${stats.version}${COLORS.reset}`,
  );
  console.log(`  Workspace : ${targetDir}`);
  console.log(`  Roles     : ${stats.roles.join(', ')}`);
  console.log(`  Clients   : ${stats.clients.join(', ')}`);
  console.log(`  Model     : ${stats.modelPreset}`);
  console.log(
    `  Files     : ${stats.totalFiles} files${stats.removedFiles > 0 ? ` (đã dọn ${stats.removedFiles} file cũ)` : ''}`,
  );
  if (stats.backedUpFiles.length > 0) {
    console.log(
      `  ${COLORS.yellow}⚠ Backup    : Đã sao lưu ${stats.backedUpFiles.length} file bạn đã sửa tay vào .cnow-ai-kit-backups/${COLORS.reset}`,
    );
  }
  if (stats.mcpServers?.length > 0) {
    console.log(
      `  MCP Config: ${stats.mcpServers.join(', ')} (${stats.mcpFiles.join(', ')})`,
    );
  }
  if (stats.appBundleDir) {
    console.log(
      `  App Bundle: ${stats.appBundleDir}/ (kéo thả vào Claude Projects hoặc Gemini Gems)`,
    );
  }
  console.log('');
  console.log(`${COLORS.cyan}Bước tiếp theo:${COLORS.reset}`);
  console.log(`  1. Cấp quyền & quét workspace để AI nạp package/version dự án: ${COLORS.bold}npx github:tungphamit/${KIT_NAME} scan${COLORS.reset}`);
  console.log(`  2. Tùy chỉnh MCP (Jira Cloud/Server, Playwright + Chromium, Chrome DevTools, CodeGraph): ${COLORS.bold}npx github:tungphamit/${KIT_NAME} mcp-setup${COLORS.reset}`);
  console.log(`  3. Kiểm tra sức khỏe workspace & MCP: ${COLORS.bold}npx github:tungphamit/${KIT_NAME} doctor${COLORS.reset}`);
  console.log(`  4. Xem hướng dẫn kết nối Jira/Playwright/Chrome DevTools/CodeGraph: ${COLORS.bold}.agents/docs/MCP-SETUP-GUIDE.md${COLORS.reset}`);
}
