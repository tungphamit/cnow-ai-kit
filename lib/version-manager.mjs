import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  BACKUPS_DIRNAME,
  COLORS,
  KIT_GITHUB_REPO,
  KIT_GIT_HTTPS,
  KIT_GIT_SSH,
  KIT_NAME,
  KIT_VERSION,
} from './constants.mjs';
import {
  getManagedFileMap,
  readManifest,
  sha256File,
  walkFiles,
} from './fs-utils.mjs';
import { installKit } from './installer.mjs';
import { loadModelPresets } from './model-compiler.mjs';

function compareSemver(a, b) {
  const pa = String(a).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) {
      return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
    }
  }
  return 0;
}

/**
 * Truy vấn danh sách SemVer tags từ GitHub repo (`tungphamit/cnow-ai-kit`) bằng `git ls-remote` (hỗ trợ cả private repo qua SSH/HTTPS).
 */
export function fetchRemoteReleases() {
  const urls = [KIT_GIT_SSH, KIT_GIT_HTTPS];
  for (const url of urls) {
    const res = spawnSync('git', ['ls-remote', '--tags', '--refs', url], {
      encoding: 'utf8',
      timeout: 8000,
    });
    if (res.status === 0 && res.stdout) {
      const tags = res.stdout
        .split('\n')
        .map((line) => line.trim().split('\t')[1] || '')
        .filter((ref) => ref.startsWith('refs/tags/v'))
        .map((ref) => ref.replace('refs/tags/', ''))
        .sort((a, b) => compareSemver(b, a));
      return { ok: true, remote: url, tags, latest: tags[0] || null };
    }
  }
  return { ok: false, remote: KIT_GITHUB_REPO, tags: [], latest: null };
}

export function checkUpdate(targetDir) {
  const manifest = readManifest(targetDir);
  const currentVersion = manifest?.version || KIT_VERSION;
  const remote = fetchRemoteReleases();

  console.log(`${COLORS.bold}Kiểm tra phiên bản ${KIT_NAME}${COLORS.reset}`);
  console.log(`  Đang cài tại workspace : v${currentVersion}`);
  console.log(`  Phiên bản CLI hiện tại : v${KIT_VERSION}`);

  if (!remote.ok) {
    console.log(
      `  ${COLORS.yellow}⚠ Không thể kết nối tới ${KIT_GITHUB_REPO} (kiểm tra mạng hoặc quyền SSH/GitHub).${COLORS.reset}`,
    );
    return { ok: false, currentVersion, latest: null };
  }

  if (!remote.latest) {
    console.log(`  ${COLORS.cyan}ℹ Chưa có tag SemVer (v*) nào trên GitHub. Đang theo nhánh main.${COLORS.reset}`);
    return { ok: true, currentVersion, latest: null, hasUpdate: false };
  }

  const hasUpdate = compareSemver(remote.latest, currentVersion) > 0;
  if (hasUpdate) {
    console.log(
      `  ${COLORS.green}⬆ Có phiên bản mới: ${remote.latest}${COLORS.reset} (các bản gần nhất: ${remote.tags.slice(0, 5).join(', ')})`,
    );
    console.log(
      `  Chạy lệnh nâng cấp: ${COLORS.bold}npx github:${KIT_GITHUB_REPO}#${remote.latest} upgrade${COLORS.reset}`,
    );
  } else {
    console.log(`  ${COLORS.green}✓ Bạn đang dùng phiên bản mới nhất (${remote.latest}).${COLORS.reset}`);
  }
  return { ok: true, currentVersion, latest: remote.latest, tags: remote.tags, hasUpdate };
}

/**
 * So sánh hash SHA-256 trên ổ đĩa với `.cnow-ai-kit.json` để phát hiện file đã sửa tay, bị thiếu, hoặc file kiến thức mới tạo.
 */
export function inspectWorkspaceDiff(targetDir) {
  const resolved = path.resolve(targetDir);
  const manifest = readManifest(resolved);
  if (!manifest) {
    return { installed: false, modified: [], missing: [], untrackedKnowledge: [] };
  }

  const managedMap = getManagedFileMap(manifest);
  const modified = [];
  const missing = [];

  for (const [relPath, expectedHash] of Object.entries(managedMap)) {
    const fullPath = path.join(resolved, relPath);
    if (!fs.existsSync(fullPath)) {
      missing.push(relPath);
      continue;
    }
    if (expectedHash) {
      const actualHash = sha256File(fullPath);
      if (actualHash !== expectedHash) {
        modified.push(relPath);
      }
    }
  }

  // Quét các file mới người dùng hoặc AI Agent vừa tạo thêm trong `.agents/{skills,rules,library,agents}`
  const untrackedKnowledge = [];
  for (const sub of ['skills', 'rules', 'library', 'agents']) {
    const subDir = path.join(resolved, '.agents', sub);
    for (const item of walkFiles(subDir, resolved)) {
      if (!(item.relPath in managedMap)) {
        untrackedKnowledge.push(item.relPath);
      }
    }
  }

  return {
    installed: true,
    version: manifest.version,
    roles: manifest.roles || ['all'],
    clients: manifest.clients || [manifest.target || 'all'],
    modelPreset: manifest.modelPreset || 'auto',
    modified: modified.sort(),
    missing: missing.sort(),
    untrackedKnowledge: untrackedKnowledge.sort(),
  };
}

export function printWorkspaceDiff(targetDir) {
  const diff = inspectWorkspaceDiff(targetDir);
  if (!diff.installed) {
    console.log(`${COLORS.yellow}⚠ Workspace chưa cài cnow-ai-kit.${COLORS.reset}`);
    return diff;
  }

  console.log(`${COLORS.bold}Cnow AI Kit Diff — v${diff.version} (${diff.roles.join(', ')})${COLORS.reset}`);
  console.log(`  Đã chỉnh sửa cục bộ : ${diff.modified.length}`);
  for (const f of diff.modified) console.log(`    ${COLORS.yellow}M${COLORS.reset} ${f}`);

  console.log(`  Bị xóa cục bộ       : ${diff.missing.length}`);
  for (const f of diff.missing) console.log(`    ${COLORS.red}D${COLORS.reset} ${f}`);

  console.log(`  Kiến thức mới tạo   : ${diff.untrackedKnowledge.length}`);
  for (const f of diff.untrackedKnowledge) console.log(`    ${COLORS.green}+${COLORS.reset} ${f}`);

  if (diff.modified.length + diff.untrackedKnowledge.length > 0) {
    console.log(
      `\n${COLORS.cyan}Gợi ý:${COLORS.reset} Dùng lệnh '${COLORS.bold}contribute${COLORS.reset}' để đóng góp bài học/skill mới về repo ${KIT_GITHUB_REPO}.`,
    );
  }
  return diff;
}

/**
 * Khôi phục các file đã sao lưu từ lần nâng cấp gần nhất trong `.cnow-ai-kit-backups/`.
 */
export function rollbackLastBackup(targetDir, options = {}) {
  const { dryRun = false } = options;
  const resolved = path.resolve(targetDir);
  const backupsRoot = path.join(resolved, BACKUPS_DIRNAME);

  if (!fs.existsSync(backupsRoot)) {
    console.log(`${COLORS.yellow}⚠ Không tìm thấy bản sao lưu nào trong ${BACKUPS_DIRNAME}/${COLORS.reset}`);
    return { restored: 0, backupId: null };
  }

  const sessions = fs
    .readdirSync(backupsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
    .reverse();

  if (sessions.length === 0) {
    console.log(`${COLORS.yellow}⚠ Thư mục ${BACKUPS_DIRNAME}/ đang rỗng.${COLORS.reset}`);
    return { restored: 0, backupId: null };
  }

  const latestSession = sessions[0];
  const sessionDir = path.join(backupsRoot, latestSession);
  const files = walkFiles(sessionDir, sessionDir);

  for (const item of files) {
    if (!dryRun) {
      const dest = path.join(resolved, item.relPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(item.fullPath, dest);
    }
  }

  const prefix = dryRun ? '[DRY-RUN] ' : '';
  console.log(
    `${COLORS.green}✓ ${prefix}Đã khôi phục ${files.length} file từ bản sao lưu ${latestSession}${COLORS.reset}`,
  );
  return { restored: files.length, backupId: latestSession };
}

/**
 * Quản lý model preset: liệt kê hoặc áp dụng model preset mới ngay lập tức lên workspace.
 */
export function handleModelCommand(targetDir, subcommand, value) {
  const presetsConfig = loadModelPresets();

  if (!subcommand || subcommand === 'list') {
    console.log(`${COLORS.bold}Danh sách Model AI Presets (${KIT_NAME} v${KIT_VERSION})${COLORS.reset}\n`);
    for (const [id, info] of Object.entries(presetsConfig.presets)) {
      console.log(`  ${COLORS.cyan}${id.padEnd(15)}${COLORS.reset} ${info.label}`);
      console.log(`                  ${COLORS.dim}${info.description}${COLORS.reset}`);
    }
    return 0;
  }

  if (subcommand === 'set') {
    if (!value || !presetsConfig.presets[value]) {
      console.error(
        `${COLORS.red}✗ Model preset không hợp lệ: '${value || ''}'. Dùng 'model list' để xem danh sách.${COLORS.reset}`,
      );
      return 1;
    }
    installKit(targetDir, {
      isUpdate: true,
      model: value,
      modelExplicit: true,
    });
    return 0;
  }

  console.error(`${COLORS.red}✗ Lệnh model không hợp lệ: '${subcommand}'. Hỗ trợ: list | set <preset>${COLORS.reset}`);
  return 1;
}
