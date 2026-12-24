import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PACKAGE_ROOT = path.resolve(__dirname, '..');
export const TEMPLATES_DIR = path.join(PACKAGE_ROOT, 'templates');
export const PROFILES_DIR = path.join(PACKAGE_ROOT, 'profiles');
export const MODELS_PRESETS_PATH = path.join(PACKAGE_ROOT, 'models', 'presets.json');
export const KIT_EXTENSIONS_DIR = path.join(PACKAGE_ROOT, 'kit-extensions');

const pkgJson = JSON.parse(
  fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'),
);

export const KIT_NAME = pkgJson.name;
export const KIT_VERSION = pkgJson.version;
export const KIT_GITHUB_REPO = 'tungphamit/cnow-ai-kit';
export const KIT_GIT_SSH = `git@github.com:${KIT_GITHUB_REPO}.git`;
export const KIT_GIT_HTTPS = `https://github.com/${KIT_GITHUB_REPO}.git`;

export const WORKSPACE_PLACEHOLDER = '{{WORKSPACE_ROOT}}';
export const MANIFEST_FILENAME = '.cnow-ai-kit.json';
export const BACKUPS_DIRNAME = '.cnow-ai-kit-backups';

export const VALID_ROLES = ['ba', 'uiux', 'developer', 'techlead', 'qc', 'devops', 'all'];
export const VALID_CLIENTS = ['antigravity', 'claude', 'vscode', 'cursor', 'app-bundle', 'all'];
export const VALID_TARGETS = VALID_CLIENTS;

export const TEXT_EXTENSIONS = new Set([
  '.md',
  '.mdc',
  '.json',
  '.yaml',
  '.yml',
  '.sh',
  '.py',
  '.txt',
  '.mjs',
  '.js',
  '.ts',
  '.svg',
]);

export const EXECUTABLE_REL_PATHS = new Set([
  '.agents/scripts/hook-guard.mjs',
  '.agents/scripts/check-governance.mjs',
  '.agents/skills/webapp-testing/scripts/with_server.py',
]);

export const CLAUDE_HOOK_MARKERS = [
  'hook-guard.mjs',
  'agy-hook-guard.py',
  'check-governance.sh',
  'check-governance.mjs',
];

export const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};
