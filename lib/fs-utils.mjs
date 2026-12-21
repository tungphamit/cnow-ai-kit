import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  BACKUPS_DIRNAME,
  EXECUTABLE_REL_PATHS,
  MANIFEST_FILENAME,
  TEXT_EXTENSIONS,
  WORKSPACE_PLACEHOLDER,
} from './constants.mjs';

/**
 * Chuẩn hóa đường dẫn dùng forward slash để link file:/// và shell script chạy nhất quán trên macOS/Linux/Windows.
 */
export function normalizePosixPath(fsPath) {
  return path.resolve(fsPath).replace(/\\/g, '/');
}

export function isTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (TEXT_EXTENSIONS.has(ext)) return true;
  const base = path.basename(filePath);
  return base === 'Makefile' || base === 'Dockerfile' || base === '.gitkeep';
}

export function sha256Buffer(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return sha256Buffer(fs.readFileSync(filePath));
}

/**
 * Liệt kê đệ quy toàn bộ file trong thư mục, bỏ qua rác hệ thống (.DS_Store, __pycache__).
 */
export function walkFiles(dirPath, baseDir = dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (
      entry.name === '.DS_Store' ||
      entry.name === '__pycache__' ||
      entry.name === '.pytest_cache' ||
      entry.name.endsWith('.pyc')
    ) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir));
    } else if (stat.isFile()) {
      results.push({
        fullPath,
        relPath: path.relative(baseDir, fullPath).replace(/\\/g, '/'),
      });
    }
  }
  return results;
}

/**
 * Đọc và render nội dung file template (thay {{WORKSPACE_ROOT}} + transform tùy chọn).
 */
export function renderTemplateContent(srcFile, workspaceRootPosix, transformText = null) {
  if (isTextFile(srcFile)) {
    const raw = fs.readFileSync(srcFile, 'utf8');
    let rendered = raw.replaceAll(WORKSPACE_PLACEHOLDER, workspaceRootPosix);
    if (typeof transformText === 'function') {
      rendered = transformText(rendered);
    }
    return { isText: true, buffer: Buffer.from(rendered, 'utf8') };
  }
  return { isText: false, buffer: fs.readFileSync(srcFile) };
}

/**
 * Sao lưu file cục bộ đã bị user chỉnh sửa tay trước khi nâng cấp/ghi đè.
 */
export function backupFileIfModified(targetDir, relPath, previousHash, backupSessionId, options = {}) {
  const { dryRun = false } = options;
  if (!previousHash) return false;

  const destFile = path.join(targetDir, relPath);
  if (!fs.existsSync(destFile)) return false;

  const currentHash = sha256File(destFile);
  if (currentHash === previousHash) return false;

  if (!dryRun) {
    const backupDest = path.join(targetDir, BACKUPS_DIRNAME, backupSessionId, relPath);
    fs.mkdirSync(path.dirname(backupDest), { recursive: true });
    fs.copyFileSync(destFile, backupDest);
  }
  return true;
}

/**
 * Ghi buffer đã render ra đích và trả về SHA-256 hash.
 */
export function writeBufferFile(destFile, buffer, options = {}) {
  const { dryRun = false } = options;
  const hash = sha256Buffer(buffer);
  if (!dryRun) {
    fs.mkdirSync(path.dirname(destFile), { recursive: true });
    fs.writeFileSync(destFile, buffer);
  }
  return hash;
}

/**
 * Cấp quyền thực thi (+x) cho các script Python/Bash trên macOS/Linux.
 */
export function applyExecutablePermissions(targetDir, installedRelPaths, options = {}) {
  if (options.dryRun || process.platform === 'win32') return;

  for (const relPath of installedRelPaths) {
    if (EXECUTABLE_REL_PATHS.has(relPath) || relPath.endsWith('.sh')) {
      const fullPath = path.join(targetDir, relPath);
      if (fs.existsSync(fullPath)) {
        fs.chmodSync(fullPath, 0o755);
      }
    }
  }
}

export function readManifest(targetDir) {
  const manifestPath = path.join(targetDir, MANIFEST_FILENAME);
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return null;
  }
}

export function writeManifest(targetDir, manifest, options = {}) {
  if (options.dryRun) return;
  const manifestPath = path.join(targetDir, MANIFEST_FILENAME);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

/**
 * Chuẩn hóa danh sách file được quản lý từ manifest v1 (mảng string) hoặc v2 (map { relPath: sha256 }).
 */
export function getManagedFileMap(manifest) {
  if (!manifest) return {};
  if (manifest.fileHashes && typeof manifest.fileHashes === 'object') {
    return { ...manifest.fileHashes };
  }
  const map = {};
  for (const relPath of manifest.managedFiles || []) {
    map[relPath] = null;
  }
  return map;
}

export function removeEmptyDirs(dirPath, stopAtDir) {
  const resolvedStop = path.resolve(stopAtDir);
  let current = path.resolve(dirPath);

  while (current !== resolvedStop && current.startsWith(resolvedStop + path.sep)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    const entries = fs.readdirSync(current);
    if (entries.length === 0) {
      fs.rmdirSync(current);
      current = path.dirname(current);
    } else {
      break;
    }
  }
}
