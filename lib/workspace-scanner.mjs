import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { COLORS, KIT_NAME, KIT_VERSION } from './constants.mjs';
import { normalizePosixPath } from './fs-utils.mjs';

export const WORKSPACE_PROFILE_DIR_REL = '.agents/workspace';
export const WORKSPACE_PROFILE_JSON_REL = '.agents/workspace/workspace-profile.json';
export const WORKSPACE_PROFILE_MD_REL = '.agents/workspace/workspace-profile.md';

export const GLOBAL_LIBRARY_DOMAINS = [
  { id: 'backend', title: 'Backend & API Engineering', desc: 'Microservices, REST/GraphQL, Queue/Async, Concurrency, Idempotency' },
  { id: 'frontend', title: 'Frontend & Web Performance', desc: 'SPA/SSR, UI/UX, State, Core Web Vitals, Accessibility, CDN Cache' },
  { id: 'database', title: 'Database & Data Storage', desc: 'Schema, Indexing, Query Tuning, Migrations, Transactions, Caching, S3' },
  { id: 'security-integration', title: 'Security & 3rd-Party Integrations', desc: 'Auth/RBAC, HMAC Webhooks, Payment/External APIs, Secrets Hygiene' },
  { id: 'testing-qa', title: 'Testing, QA & Debugging', desc: 'TDD, Integration/E2E, Unhappy Paths, Root-Cause Debugging, Regression' },
  { id: 'devops-git', title: 'DevOps, CI/CD & Git Governance', desc: 'Branching, Worktrees, Containers, Pipelines, Release Runbooks' },
];

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.nuxt',
  '.turbo',
  '.angular',
  '.venv',
  'venv',
  'env',
  'dist',
  'build',
  'out',
  'coverage',
  'target',
  'vendor',
  '.agents',
  '.claude',
  '.cursor',
  '.vscode',
  '.github',
  '.worktrees',
  '.codegraph',
  'graphify-out',
  '.cnow-ai-kit-backups',
  '__pycache__',
  '.cache',
  '.pytest_cache',
  '.mypy_cache',
  'tmp',
  'temp',
  'logs',
]);

const SECRET_FILE_REGEX = /(^\.env(\.|$)|\.pem$|\.key$|\.p12$|\.pfx$|credentials|secrets|id_rsa|id_ed25519)/i;

const MANIFEST_FILES = [
  'package.json',
  'pyproject.toml',
  'requirements.txt',
  'go.mod',
  'Cargo.toml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'composer.json',
];

const NOTABLE_TOP_DIRS = new Set([
  'src',
  'apps',
  'packages',
  'services',
  'libs',
  'modules',
  'api',
  'server',
  'client',
  'web',
  'mobile',
  'frontend',
  'backend',
  'prisma',
  'migrations',
  'alembic',
  'db',
  'database',
  'infra',
  'k8s',
  'helm',
  'terraform',
  'scripts',
  'tests',
  'test',
  'docs',
]);

const FRAMEWORK_SIGNATURES = [
  ['next', 'Next.js'],
  ['react', 'React'],
  ['@angular/core', 'Angular'],
  ['vue', 'Vue'],
  ['nuxt', 'Nuxt'],
  ['svelte', 'Svelte'],
  ['@nestjs/core', 'NestJS'],
  ['express', 'Express'],
  ['fastify', 'Fastify'],
  ['hono', 'Hono'],
  ['tailwindcss', 'Tailwind CSS'],
  ['typescript', 'TypeScript'],
  ['mongoose', 'Mongoose'],
  ['prisma', 'Prisma'],
  ['@prisma/client', 'Prisma'],
  ['typeorm', 'TypeORM'],
  ['drizzle-orm', 'Drizzle ORM'],
  ['ioredis', 'Redis (ioredis)'],
  ['redis', 'Redis'],
  ['amqplib', 'RabbitMQ'],
  ['bullmq', 'BullMQ'],
  ['bull', 'Bull'],
  ['@tanstack/react-query', 'TanStack Query'],
  ['zod', 'Zod'],
  ['vitest', 'Vitest'],
  ['jest', 'Jest'],
  ['@playwright/test', 'Playwright'],
  ['ng-zorro-antd', 'Ng-Zorro'],
  ['turbo', 'Turborepo'],
];

const INTERESTING_SCRIPTS = [
  'dev',
  'start',
  'build',
  'test',
  'lint',
  'typecheck',
  'check-types',
  'format',
];

export function previewScanScope(targetDir, options = {}) {
  const resolved = path.resolve(targetDir);
  const deep = Boolean(options.deep);
  const standardFiles = [
    ...MANIFEST_FILES,
    'README.md (chỉ tiêu đề & đoạn mô tả ngắn đầu trang)',
    'Cây thư mục cấp 1 (src/, apps/, packages/, services/, prisma/, ...)',
    'tsconfig.json, pnpm-workspace.yaml, turbo.json, nx.json',
    '.nvmrc, .node-version, .python-version',
    'Dockerfile, docker-compose.yml, .gitlab-ci.yml, .github/workflows/*.yml',
    'git branch/remote metadata (chỉ-đọc)',
  ];
  const deepFiles = [
    'ORM & DB Schemas: prisma/schema.prisma, *.schema.ts, *.entity.ts, *.model.ts, models.py, drizzle.config.*',
    'API Specs & Architecture: openapi/swagger.{yml,json}, *.graphql, *.proto, *.controller.ts, routes/, routers/, app/ hoặc pages/',
  ];
  return {
    targetDir: resolved,
    maxDepth: 2,
    scanMode: deep ? 'deep' : 'standard',
    allowedFiles: deep ? [...standardFiles, ...deepFiles] : standardFiles,
    deepAllowedFiles: deepFiles,
    blockedPatterns: [
      '.env / .env.* (tuyệt đối không đọc bí mật)',
      '*.pem, *.key, *.p12, credentials*, secrets*, id_rsa*',
      'node_modules/, .venv/, dist/, build/, .next/, .git/objects/',
    ],
  };
}

function isBlockedSecretFilename(filePath) {
  const base = path.basename(filePath);
  return SECRET_FILE_REGEX.test(base);
}

function safeReadText(filePath, maxBytes = 128 * 1024) {
  if (isBlockedSecretFilename(filePath)) return null;
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > maxBytes) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function safeReadJson(filePath) {
  const text = safeReadText(filePath);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function sanitizeRemoteHost(remoteUrl) {
  if (!remoteUrl) return null;
  const cleaned = remoteUrl.trim();
  const sshMatch = cleaned.match(/^[^@]+@([^:]+):/);
  if (sshMatch) return sshMatch[1];
  try {
    const u = new URL(cleaned);
    return u.host || null;
  } catch {
    return null;
  }
}

function detectGitInfo(dir) {
  const gitMarker = path.join(dir, '.git');
  if (!fs.existsSync(gitMarker)) {
    return { isGitRepo: false, currentBranch: null, defaultBranch: null, remoteHost: null };
  }
  const runGit = (args) => {
    try {
      return execFileSync('git', ['-C', dir, ...args], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 3000,
      }).trim();
    } catch {
      return '';
    }
  };
  const currentBranch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']) || null;
  const originHead = runGit(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']);
  const defaultBranch = originHead ? originHead.replace(/^origin\//, '') : currentBranch;
  const remoteUrl = runGit(['remote', 'get-url', 'origin']);
  return {
    isGitRepo: true,
    currentBranch,
    defaultBranch,
    remoteHost: sanitizeRemoteHost(remoteUrl),
  };
}

function detectPackageManager(dir, pkgJson) {
  if (pkgJson?.packageManager) return String(pkgJson.packageManager);
  if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(dir, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(dir, 'bun.lockb')) || fs.existsSync(path.join(dir, 'bun.lock'))) return 'bun';
  if (fs.existsSync(path.join(dir, 'package-lock.json'))) return 'npm';
  if (fs.existsSync(path.join(dir, 'poetry.lock'))) return 'poetry';
  if (fs.existsSync(path.join(dir, 'uv.lock'))) return 'uv';
  if (fs.existsSync(path.join(dir, 'requirements.txt')) || fs.existsSync(path.join(dir, 'pyproject.toml'))) return 'pip';
  if (fs.existsSync(path.join(dir, 'go.mod'))) return 'go';
  if (fs.existsSync(path.join(dir, 'Cargo.toml'))) return 'cargo';
  if (fs.existsSync(path.join(dir, 'pom.xml'))) return 'maven';
  if (fs.existsSync(path.join(dir, 'build.gradle')) || fs.existsSync(path.join(dir, 'build.gradle.kts'))) return 'gradle';
  if (fs.existsSync(path.join(dir, 'composer.json'))) return 'composer';
  return null;
}

/**
 * Trích mô tả ngắn an toàn từ package.json hoặc đoạn mở đầu README.md (không đọc bí mật).
 */
function extractProjectSummary(projectDir, pkgJson) {
  const pkgDesc = typeof pkgJson?.description === 'string' ? pkgJson.description.trim() : '';
  let readmeSummary = '';
  for (const fname of ['README.md', 'readme.md', 'README.MD']) {
    const full = path.join(projectDir, fname);
    const text = safeReadText(full, 8 * 1024);
    if (!text) continue;
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('![') && !l.startsWith('[!') && !l.startsWith('```') && !l.startsWith('---') && !l.startsWith('<!--'));
    const heading = lines.find((l) => l.startsWith('#'))?.replace(/^#+\s*/, '') || '';
    const body = lines.find((l) => !l.startsWith('#') && !l.startsWith('|') && !l.startsWith('>')) || '';
    readmeSummary = [heading, body].filter(Boolean).join(' — ').slice(0, 180);
    break;
  }
  return pkgDesc || readmeSummary || null;
}

/**
 * Liệt kê cấu trúc thư mục cấp 1 nổi bật (và thư mục con trong apps/ hoặc packages/).
 */
function detectTopDirectories(projectDir) {
  const dirs = [];
  let entries;
  try {
    entries = fs.readdirSync(projectDir, { withFileTypes: true });
  } catch {
    return dirs;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
    if (!NOTABLE_TOP_DIRS.has(entry.name)) continue;

    if (entry.name === 'apps' || entry.name === 'packages' || entry.name === 'services') {
      try {
        const sub = fs
          .readdirSync(path.join(projectDir, entry.name), { withFileTypes: true })
          .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !IGNORED_DIRS.has(d.name))
          .map((d) => `${entry.name}/${d.name}`)
          .sort()
          .slice(0, 8);
        if (sub.length > 0) {
          dirs.push(...sub);
          continue;
        }
      } catch {
        // Fallback chỉ ghi thư mục cha
      }
    }
    dirs.push(entry.name);
  }
  return dirs.sort().slice(0, 16);
}

/**
 * Quét sâu cấu trúc ORM/Schema & Kiến trúc API (chỉ chạy khi người dùng chọn Deep Scan).
 * Chỉ đọc danh sách tệp cấu trúc, tên model/entity/controller/route; tuyệt đối bỏ qua .env/secrets.
 */
function inspectDeepArchitecture(projectDir) {
  const orms = new Set();
  const dbProviders = new Set();
  const models = new Set();
  const schemaFiles = [];
  const apiSpecs = [];
  const apiStyles = new Set();
  const apiEndpoints = new Set();

  // Kiểm tra cấu trúc Next.js App/Pages Router nhanh
  if (fs.existsSync(path.join(projectDir, 'app')) || fs.existsSync(path.join(projectDir, 'src', 'app'))) {
    apiStyles.add('App Router (File-based)');
  }
  if (fs.existsSync(path.join(projectDir, 'pages')) || fs.existsSync(path.join(projectDir, 'src', 'pages'))) {
    apiStyles.add('Pages Router');
  }

  let visitedFiles = 0;
  const MAX_FILES = 250;
  const MAX_DEPTH = 4;

  const walk = (current, depth) => {
    if (visitedFiles >= MAX_FILES || depth > MAX_DEPTH) return;
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (visitedFiles >= MAX_FILES) return;
      const fullPath = path.join(current, entry.name);
      const rel = path.relative(projectDir, fullPath).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
        if (entry.name === 'routes' || entry.name === 'routers') {
          apiStyles.add(`REST (${rel}/)`);
        }
        walk(fullPath, depth + 1);
        continue;
      }

      if (!entry.isFile() || isBlockedSecretFilename(entry.name)) continue;
      visitedFiles++;
      const lower = entry.name.toLowerCase();

      // 1. Prisma schema
      if (lower === 'schema.prisma') {
        orms.add('Prisma');
        schemaFiles.push(rel);
        const content = safeReadText(fullPath, 128 * 1024) || '';
        const provMatch = content.match(/provider\s*=\s*"([^"]+)"/);
        if (provMatch) dbProviders.add(provMatch[1]);
        for (const m of content.matchAll(/^\s*model\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/gm)) {
          models.add(m[1]);
        }
        continue;
      }

      // 2. Drizzle config / schema
      if (lower.startsWith('drizzle.config.')) {
        orms.add('Drizzle ORM');
        schemaFiles.push(rel);
        continue;
      }

      // 3. Mongoose / TypeORM / Model files (TS/JS)
      if (/\.(schema|entity|model)\.(ts|js|mjs)$/.test(lower)) {
        schemaFiles.push(rel);
        const content = safeReadText(fullPath, 64 * 1024) || '';
        if (/@Schema\(|mongoose|new Schema\(/i.test(content)) orms.add('Mongoose');
        if (/@Entity\(|typeorm/i.test(content)) orms.add('TypeORM');
        if (/pgTable\(|mysqlTable\(|sqliteTable\(/i.test(content)) orms.add('Drizzle ORM');
        for (const m of content.matchAll(/(?:export\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)/g)) {
          models.add(m[1]);
        }
        continue;
      }

      // 4. Python ORM models (SQLAlchemy / Django / Pydantic)
      if (lower === 'models.py' || lower.endsWith('_model.py') || lower.endsWith('_models.py')) {
        schemaFiles.push(rel);
        const content = safeReadText(fullPath, 64 * 1024) || '';
        if (/sqlalchemy|DeclarativeBase|Column\(|Mapped\[/i.test(content)) orms.add('SQLAlchemy');
        if (/django\.db|models\.Model/i.test(content)) orms.add('Django ORM');
        for (const m of content.matchAll(/^class\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/gm)) {
          models.add(m[1]);
        }
        continue;
      }

      // 5. OpenAPI / Swagger / GraphQL / Protobuf specs
      if (/^(openapi|swagger)\.(ya?ml|json)$/.test(lower)) {
        apiSpecs.push(rel);
        apiStyles.add('OpenAPI / REST');
        continue;
      }
      if (/\.(graphql|gql)$/.test(lower)) {
        apiSpecs.push(rel);
        apiStyles.add('GraphQL');
        continue;
      }
      if (lower.endsWith('.proto')) {
        apiSpecs.push(rel);
        apiStyles.add('gRPC / Protobuf');
        continue;
      }

      // 6. NestJS Controllers / FastAPI Routers / Route handlers
      if (/\.controller\.(ts|js)$/.test(lower)) {
        apiStyles.add('NestJS REST Controllers');
        const content = safeReadText(fullPath, 32 * 1024) || '';
        const ctrl = content.match(/@Controller\(\s*['"`]([^'"`]*)['"`]\s*\)/);
        const cls = content.match(/export\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
        apiEndpoints.add(ctrl ? `${cls?.[1] || entry.name} (/${ctrl[1].replace(/^\//, '')})` : (cls?.[1] || rel));
        continue;
      }
      if (/router.*\.py$|routes?\.(ts|js|mjs|py|go)$/.test(lower)) {
        apiStyles.add('REST Routes');
        apiEndpoints.add(rel);
      }
    }
  };

  walk(projectDir, 0);

  return {
    orms: [...orms].sort(),
    dbProviders: [...dbProviders].sort(),
    models: [...models].sort().slice(0, 30),
    schemaFiles: schemaFiles.sort().slice(0, 20),
    apiStyles: [...apiStyles].sort(),
    apiSpecs: apiSpecs.sort().slice(0, 15),
    apiEndpoints: [...apiEndpoints].sort().slice(0, 25),
  };
}

function inspectProjectDir(projectDir, rootDir, options = {}) {
  const { deep = false } = options;
  const relPath = path.relative(rootDir, projectDir).replace(/\\/g, '/') || '.';
  const pkgJson = safeReadJson(path.join(projectDir, 'package.json'));
  const pyproject = safeReadText(path.join(projectDir, 'pyproject.toml'));
  const reqTxt = safeReadText(path.join(projectDir, 'requirements.txt'));
  const goMod = safeReadText(path.join(projectDir, 'go.mod'));
  const cargoToml = safeReadText(path.join(projectDir, 'Cargo.toml'));
  const pomXml = safeReadText(path.join(projectDir, 'pom.xml'));
  const gradleText =
    safeReadText(path.join(projectDir, 'build.gradle')) ||
    safeReadText(path.join(projectDir, 'build.gradle.kts'));
  const composerJson = safeReadJson(path.join(projectDir, 'composer.json'));

  const languages = new Set();
  const frameworks = [];
  const runtimeVersions = {};
  const scripts = {};

  const nvmrc = safeReadText(path.join(projectDir, '.nvmrc')) || safeReadText(path.join(projectDir, '.node-version'));
  if (nvmrc) runtimeVersions.node = nvmrc.trim().split(/\r?\n/)[0];
  const pyVer = safeReadText(path.join(projectDir, '.python-version'));
  if (pyVer) runtimeVersions.python = pyVer.trim().split(/\r?\n/)[0];

  if (pkgJson) {
    languages.add(
      fs.existsSync(path.join(projectDir, 'tsconfig.json')) || pkgJson.devDependencies?.typescript || pkgJson.dependencies?.typescript
        ? 'TypeScript'
        : 'JavaScript',
    );
    if (pkgJson.engines?.node && !runtimeVersions.node) {
      runtimeVersions.node = String(pkgJson.engines.node);
    }
    const allDeps = {
      ...(pkgJson.dependencies || {}),
      ...(pkgJson.devDependencies || {}),
    };
    const seenFw = new Set();
    for (const [dep, label] of FRAMEWORK_SIGNATURES) {
      if (allDeps[dep] && !seenFw.has(label)) {
        seenFw.add(label);
        frameworks.push({ name: label, package: dep, version: String(allDeps[dep]) });
      }
    }
    for (const key of INTERESTING_SCRIPTS) {
      if (pkgJson.scripts?.[key]) {
        scripts[key] = String(pkgJson.scripts[key]);
      }
    }
  }

  if (pyproject || reqTxt) {
    languages.add('Python');
    const combinedPy = `${pyproject || ''}\n${reqTxt || ''}`;
    const pyReqMatch = combinedPy.match(/requires-python\s*=\s*["']([^"']+)["']/);
    if (pyReqMatch && !runtimeVersions.python) runtimeVersions.python = pyReqMatch[1];
    for (const [pkg, label] of [
      ['fastapi', 'FastAPI'],
      ['django', 'Django'],
      ['flask', 'Flask'],
      ['pytest', 'Pytest'],
      ['sqlalchemy', 'SQLAlchemy'],
      ['pydantic', 'Pydantic'],
    ]) {
      const m = combinedPy.match(
        new RegExp(
          `(?:^\\s*["']?|["'])${pkg}(?:\\[[^\\]]+\\])?\\s*(?:=\\s*["']([^"']+)["']|([=<>~^!]+\\s*[0-9][^"',\\s\\]]*))?(?=["',\\s\\]]|$)`,
          'im',
        ),
      );
      if (m) frameworks.push({ name: label, package: pkg, version: (m[1] || m[2] || '*').trim() });
    }
  }

  if (goMod) {
    languages.add('Go');
    const goVerMatch = goMod.match(/^go\s+([0-9.]+)/m);
    if (goVerMatch) runtimeVersions.go = goVerMatch[1];
    for (const [mod, label] of [
      ['github.com/gin-gonic/gin', 'Gin'],
      ['github.com/gofiber/fiber', 'Fiber'],
      ['github.com/labstack/echo', 'Echo'],
    ]) {
      const m = goMod.match(new RegExp(`${mod.replace(/\./g, '\\.')}\\s+(v[0-9][^\\s]*)`));
      if (m) frameworks.push({ name: label, package: mod, version: m[1] });
    }
  }

  if (cargoToml) {
    languages.add('Rust');
    for (const [crate, label] of [
      ['axum', 'Axum'],
      ['actix-web', 'Actix Web'],
      ['tokio', 'Tokio'],
    ]) {
      const m = cargoToml.match(new RegExp(`^${crate}\\s*=\\s*(?:["']([^"']+)["']|\\{[^}]*version\\s*=\\s*["']([^"']+)["'])`, 'm'));
      if (m) frameworks.push({ name: label, package: crate, version: m[1] || m[2] || '*' });
    }
  }

  if (pomXml || gradleText) {
    languages.add('Java/Kotlin');
    const javaText = `${pomXml || ''}\n${gradleText || ''}`;
    if (/spring-boot/i.test(javaText)) {
      frameworks.push({ name: 'Spring Boot', package: 'spring-boot', version: 'detected' });
    }
  }

  if (composerJson) {
    languages.add('PHP');
    const phpDeps = { ...(composerJson.require || {}), ...(composerJson['require-dev'] || {}) };
    if (phpDeps.php) runtimeVersions.php = String(phpDeps.php);
    if (phpDeps['laravel/framework']) {
      frameworks.push({ name: 'Laravel', package: 'laravel/framework', version: String(phpDeps['laravel/framework']) });
    }
    if (phpDeps['symfony/framework-bundle']) {
      frameworks.push({ name: 'Symfony', package: 'symfony/framework-bundle', version: String(phpDeps['symfony/framework-bundle']) });
    }
  }

  const ciSystems = [];
  if (fs.existsSync(path.join(projectDir, '.github', 'workflows'))) ciSystems.push('GitHub Actions');
  if (fs.existsSync(path.join(projectDir, '.gitlab-ci.yml'))) ciSystems.push('GitLab CI');

  const hasDocker =
    fs.existsSync(path.join(projectDir, 'Dockerfile')) ||
    fs.existsSync(path.join(projectDir, 'docker-compose.yml')) ||
    fs.existsSync(path.join(projectDir, 'docker-compose.yaml'));

  const isMonorepoRoot =
    fs.existsSync(path.join(projectDir, 'pnpm-workspace.yaml')) ||
    fs.existsSync(path.join(projectDir, 'turbo.json')) ||
    fs.existsSync(path.join(projectDir, 'nx.json')) ||
    Array.isArray(pkgJson?.workspaces) ||
    Array.isArray(pkgJson?.workspaces?.packages);

  const git = detectGitInfo(projectDir);
  const pyNameMatch = pyproject?.match(/^\s*name\s*=\s*["']([^"']+)["']/m);
  const name = pkgJson?.name || composerJson?.name || pyNameMatch?.[1] || path.basename(projectDir);
  const description = extractProjectSummary(projectDir, pkgJson);
  const topDirs = detectTopDirectories(projectDir);
  const architecture = deep ? inspectDeepArchitecture(projectDir) : null;

  return {
    name,
    path: relPath,
    description,
    topDirs,
    languages: [...languages],
    packageManager: detectPackageManager(projectDir, pkgJson),
    runtimeVersions,
    frameworks,
    scripts,
    git,
    hasDocker,
    ciSystems,
    isMonorepoRoot,
    architecture,
    hasManifest: Boolean(pkgJson || pyproject || reqTxt || goMod || cargoToml || pomXml || gradleText || composerJson),
  };
}

/**
 * Nạp danh sách thư mục loại trừ từ `codegraph.json`, `.cnow-scan-ignore` và cờ `--exclude`.
 */
export function loadWorkspaceExcludes(rootDir, extraExcludes = []) {
  const excludedNames = new Set();
  const excludedPrefixes = [];

  const addPattern = (raw) => {
    const cleaned = String(raw || '').trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
    if (!cleaned || cleaned.startsWith('#')) return;
    if (!cleaned.includes('*')) {
      excludedPrefixes.push(cleaned);
      if (!cleaned.includes('/')) excludedNames.add(cleaned);
    } else {
      const m = cleaned.match(/^\*\*\/([^*?/]+)(?:\/\*\*)?$/);
      if (m) excludedNames.add(m[1]);
    }
  };

  const cgPath = path.join(rootDir, 'codegraph.json');
  const cgJson = safeReadJson(cgPath);
  if (Array.isArray(cgJson?.exclude)) {
    for (const p of cgJson.exclude) addPattern(p);
  }

  const ignoreFile = path.join(rootDir, '.cnow-scan-ignore');
  if (fs.existsSync(ignoreFile)) {
    for (const line of safeReadText(ignoreFile, 32 * 1024).split(/\r?\n/)) {
      addPattern(line);
    }
  }

  for (const ex of Array.isArray(extraExcludes) ? extraExcludes : []) {
    addPattern(ex);
  }

  return { excludedNames, excludedPrefixes: [...new Set(excludedPrefixes)] };
}

/**
 * Phân tầng kiến trúc repo dựa trên tên, framework và cấu trúc manifest.
 */
export function classifyProjectLayer(project) {
  const nameLower = `${project.name || ''} ${project.path || ''}`.toLowerCase();
  const fws = new Set((project.frameworks || []).map((f) => f.name));

  const frontendFws = ['Next.js', 'Angular', 'React', 'Vue', 'Nuxt', 'Svelte', 'Astro', 'Vite', 'Ng-Zorro'];
  const backendFws = ['NestJS', 'Express', 'Fastify', 'FastAPI', 'Django', 'Flask', 'Gin', 'Fiber', 'Spring Boot', 'Laravel', 'Axum', 'Actix'];

  const hasFrontend = frontendFws.some((fw) => fws.has(fw));
  const hasBackend = backendFws.some((fw) => fws.has(fw));
  const hasQueue = fws.has('Bull') || fws.has('RabbitMQ') || /\b(worker|consumer|cron|job|queue)\b/.test(nameLower);

  if (/(^|[/-])(core|shared|common|sdk|contracts|packages)($|[/-])/.test(nameLower) && !hasFrontend) {
    return 'Shared Core';
  }
  if (hasFrontend && !hasBackend) return 'Frontend Web';
  if (hasQueue && !hasBackend && !hasFrontend) return 'Worker / Queue';
  if (/\bworker\b/.test(nameLower)) return 'Worker / Queue';
  if (hasBackend) return 'Backend API';
  if (hasFrontend) return 'Frontend Web';
  return 'Infra / Tooling';
}

function hasAnyManifestOrGit(dir) {
  if (fs.existsSync(path.join(dir, '.git'))) return true;
  return MANIFEST_FILES.some((f) => fs.existsSync(path.join(dir, f)));
}

function discoverProjectDirs(rootDir, maxDepth = 2, excludes = { excludedNames: new Set(), excludedPrefixes: [] }) {
  const discovered = [];
  const seen = new Set();

  const isExcluded = (absPath, entryName) => {
    if (excludes.excludedNames.has(entryName)) return true;
    const rel = normalizePosixPath(path.relative(rootDir, absPath));
    return excludes.excludedPrefixes.some((pref) => rel === pref || rel.startsWith(`${pref}/`));
  };

  const walk = (current, depth) => {
    const resolved = path.resolve(current);
    if (seen.has(resolved)) return;

    const isRoot = depth === 0;
    const isCandidate = hasAnyManifestOrGit(resolved);
    if (isCandidate && (!isRoot || MANIFEST_FILES.some((f) => fs.existsSync(path.join(resolved, f))) || fs.existsSync(path.join(resolved, '.git')))) {
      seen.add(resolved);
      discovered.push(resolved);
    }

    if (depth >= maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(resolved, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
      const childPath = path.join(resolved, entry.name);
      if (isExcluded(childPath, entry.name)) continue;
      walk(childPath, depth + 1);
    }
  };

  walk(rootDir, 0);
  return discovered;
}

/**
 * Quét workspace (chỉ gọi sau khi người dùng cấp quyền rõ ràng).
 */
export function scanWorkspace(targetDir, options = {}) {
  const {
    maxDepth = 2,
    projectName = null,
    ticketPrefix = null,
    defaultBranchNote = null,
    consentGranted = true,
    deep = false,
    exclude = [],
  } = options;

  const resolvedRoot = path.resolve(targetDir);
  const excludes = loadWorkspaceExcludes(resolvedRoot, exclude);
  const dirs = discoverProjectDirs(resolvedRoot, maxDepth, excludes);
  const allProjects = dirs
    .map((d) => {
      const proj = inspectProjectDir(d, resolvedRoot, { deep });
      return { ...proj, layer: classifyProjectLayer(proj) };
    })
    .filter((p) => p.hasManifest || p.git.isGitRepo);

  const rootProject = allProjects.find((p) => p.path === '.') || null;
  const childProjects = allProjects.filter((p) => p.path !== '.');
  const childGitRepos = childProjects.filter((p) => p.git.isGitRepo);

  let workspaceType = 'empty';
  if (rootProject?.isMonorepoRoot) {
    workspaceType = 'monorepo';
  } else if (childGitRepos.length >= 2 || (!rootProject && childProjects.length >= 2)) {
    workspaceType = 'multi-repo';
  } else if (allProjects.length >= 1) {
    workspaceType = 'single-repo';
  }

  const allLanguages = [...new Set(allProjects.flatMap((p) => p.languages))].sort();
  const allFrameworks = [...new Set(allProjects.flatMap((p) => p.frameworks.map((f) => f.name)))].sort();
  const allBranches = [...new Set(allProjects.map((p) => p.git.defaultBranch).filter(Boolean))].sort();
  const allOrms = [...new Set(allProjects.flatMap((p) => p.architecture?.orms || []))].sort();
  const allApiStyles = [...new Set(allProjects.flatMap((p) => p.architecture?.apiStyles || []))].sort();
  const rootDescription = rootProject?.description || extractProjectSummary(resolvedRoot, null);

  return {
    schemaVersion: 2,
    generatedBy: `${KIT_NAME} v${KIT_VERSION}`,
    consentGranted: Boolean(consentGranted),
    scanMode: deep ? 'deep' : 'standard',
    scannedAt: new Date().toISOString(),
    workspaceName: projectName || rootProject?.name || path.basename(resolvedRoot),
    workspaceDescription: rootDescription,
    workspaceRoot: normalizePosixPath(resolvedRoot),
    workspaceType,
    conventions: {
      ticketPrefix: ticketPrefix || null,
      defaultBranches: defaultBranchNote ? [defaultBranchNote] : allBranches,
      excludedDirs: excludes.excludedPrefixes,
    },
    summary: {
      projectCount: allProjects.length,
      languages: allLanguages,
      frameworks: allFrameworks,
      orms: allOrms,
      apiStyles: allApiStyles,
    },
    projects: allProjects.map(({ hasManifest, ...rest }) => rest),
  };
}

export function renderWorkspaceProfileMarkdown(profile) {
  const lines = [
    `# Workspace Profile — ${profile.workspaceName}`,
    '',
    `_Scanned at: ${profile.scannedAt} · Mode: \`${profile.scanMode || 'standard'}\` · Type: \`${profile.workspaceType}\` · Projects: \`${profile.summary.projectCount}\` · Generated by \`${profile.generatedBy}\`_`,
    '',
    '> Tài liệu này được tạo tự động sau khi người dùng cấp quyền quét workspace. AI Agent đọc file này theo nhu cầu (On-Demand) để nắm chính xác cấu trúc repo, package, version, lệnh build/test, nhánh Git và kiến trúc dữ liệu/API của dự án hiện tại — không cần đoán thủ công.',
    '',
    '## 1. Tổng Quan Workspace',
    `- **Loại workspace**: \`${profile.workspaceType}\` (Chế độ quét: \`${profile.scanMode || 'standard'}\`)`,
  ];

  if (profile.workspaceDescription) {
    lines.push(`- **Mô tả dự án**: ${profile.workspaceDescription}`);
  }

  lines.push(
    `- **Ngôn ngữ phát hiện**: ${profile.summary.languages.length ? profile.summary.languages.map((l) => `\`${l}\``).join(', ') : '_(chưa phát hiện)_'}`,
    `- **Frameworks / Thư viện chính**: ${profile.summary.frameworks.length ? profile.summary.frameworks.map((f) => `\`${f}\``).join(', ') : '_(chưa phát hiện)_'}`,
    `- **Nhánh Git mặc định**: ${profile.conventions?.defaultBranches?.length ? profile.conventions.defaultBranches.map((b) => `\`${b}\``).join(', ') : '_(chưa phát hiện)_'}`,
    `- **Quy ước mã Ticket**: ${profile.conventions?.ticketPrefix ? `\`${profile.conventions.ticketPrefix}-XXXX\`` : '_(chưa cấu hình — hỏi người dùng khi cần)_'}`,
  );

  if (profile.summary.orms?.length) {
    lines.push(`- **ORM / Data Layer**: ${profile.summary.orms.map((o) => `\`${o}\``).join(', ')}`);
  }
  if (profile.summary.apiStyles?.length) {
    lines.push(`- **Kiến trúc API**: ${profile.summary.apiStyles.map((a) => `\`${a}\``).join(', ')}`);
  }

  if (profile.conventions?.excludedDirs?.length) {
    lines.push(`- **Thư mục đã loại trừ (codegraph.json / ignore)**: ${profile.conventions.excludedDirs.slice(0, 12).map((d) => `\`${d}\``).join(', ')}`);
  }

  lines.push('', '## 2. Bản Đồ Dự Án / Packages Trong Workspace', '');

  if (profile.projects.length === 0) {
    lines.push('_(Chưa phát hiện file manifest nào trong workspace — hãy bổ sung hoặc chạy lại lệnh `scan` sau khi khởi tạo mã nguồn.)_');
  } else {
    lines.push('| Dự án | Tầng | Đường dẫn | Ngôn ngữ & Runtime | Package Manager | Stack & Version Chính | Cây thư mục chính | Nhánh Git | Lệnh chính |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    for (const p of profile.projects) {
      const rtBits = Object.entries(p.runtimeVersions || {}).map(([k, v]) => `${k} ${v}`);
      const langStr = [...p.languages, ...rtBits].join(', ') || '-';
      const fwStr = p.frameworks.slice(0, 6).map((f) => `${f.name} \`${f.version}\``).join(', ') || '-';
      const dirStr = p.topDirs?.length ? p.topDirs.slice(0, 6).map((d) => `\`${d}\``).join(', ') : '-';
      const branchStr = p.git?.defaultBranch ? `\`${p.git.defaultBranch}\`` : '-';
      const scriptKeys = Object.keys(p.scripts || {});
      const scriptStr = scriptKeys.length ? scriptKeys.map((k) => `\`${k}\``).join(', ') : '-';
      const descNote = p.description ? `<br/>_${p.description.replace(/\|/g, '/')}_` : '';
      lines.push(`| **${p.name}**${descNote} | \`${p.layer || '-'}\` | \`${p.path}\` | ${langStr} | \`${p.packageManager || '-'}\` | ${fwStr} | ${dirStr} | ${branchStr} | ${scriptStr} |`);
    }
  }

  const deepProjects = profile.projects.filter(
    (p) =>
      p.architecture &&
      (p.architecture.orms.length ||
        p.architecture.models.length ||
        p.architecture.schemaFiles.length ||
        p.architecture.apiStyles.length ||
        p.architecture.apiSpecs.length ||
        p.architecture.apiEndpoints.length),
  );

  if (profile.scanMode === 'deep' || deepProjects.length > 0) {
    lines.push('', '## 3. Kiến Trúc Dữ Liệu (ORM/Schema) & API Surface (Deep Scan)', '');
    if (deepProjects.length === 0) {
      lines.push('_(Không phát hiện tệp ORM/Schema hay OpenAPI/Controller chuẩn nào trong độ sâu quét.)_');
    } else {
      lines.push('| Dự án | ORM & DB | Models / Entities | Schema Files | Kiến trúc API & Specs | Controllers / Routes |');
      lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
      for (const p of deepProjects) {
        const arch = p.architecture;
        const ormStr = [...arch.orms, ...arch.dbProviders.map((d) => `db:${d}`)].map((x) => `\`${x}\``).join(', ') || '-';
        const modelStr = arch.models.slice(0, 10).map((m) => `\`${m}\``).join(', ') || '-';
        const schemaStr = arch.schemaFiles.slice(0, 5).map((f) => `\`${f}\``).join(', ') || '-';
        const apiStr = [...arch.apiStyles, ...arch.apiSpecs].slice(0, 6).map((a) => `\`${a}\``).join(', ') || '-';
        const epStr = arch.apiEndpoints.slice(0, 6).map((e) => `\`${e}\``).join(', ') || '-';
        lines.push(`| **${p.name}** | ${ormStr} | ${modelStr} | ${schemaStr} | ${apiStr} | ${epStr} |`);
      }
    }
  }

  lines.push(
    '',
    '## 4. Cập Nhật Hồ Sơ',
    `- Chạy lại \`npx github:tungphamit/${KIT_NAME} scan\` (hoặc \`scan --deep\`) bất kỳ lúc nào sau khi thêm repo mới, đổi ORM schema hoặc nâng cấp phiên bản package.`,
    '- Ghi nhận bài học thực chiến phát sinh trong dự án này vào `.agents/library/<domain>/` bằng kỹ năng `/learn` hoặc `/retro`.',
    '',
  );

  return lines.join('\n');
}

export function ensureEmptyGlobalLibrary(targetDir, { dryRun = false } = {}) {
  const libRoot = path.join(targetDir, '.agents', 'library');
  const created = [];
  const readmePath = path.join(libRoot, 'README.md');

  if (!fs.existsSync(readmePath)) {
    const readmeLines = [
      '# Experience Library (Harness² — Project Local Memory)',
      '',
      'Thư mục này lưu trữ các bài học thực nghiệm (Experience Library `R`) được tích lũy **riêng cho dự án này** thông qua `/learn` và `/retro`.',
      '',
      '## 6 Miền Kỹ Thuật Phổ Quát',
      ...GLOBAL_LIBRARY_DOMAINS.map((d, i) => `${i + 1}. [\`${d.id}\`](./${d.id}/INDEX.md) — **${d.title}**: ${d.desc}`),
      '',
    ].join('\n');
    if (!dryRun) {
      fs.mkdirSync(libRoot, { recursive: true });
      fs.writeFileSync(readmePath, readmeLines, 'utf8');
    }
    created.push('.agents/library/README.md');
  }

  for (const domain of GLOBAL_LIBRARY_DOMAINS) {
    const domainIndex = path.join(libRoot, domain.id, 'INDEX.md');
    if (!fs.existsSync(domainIndex)) {
      const content = [
        `# Library — ${domain.id}`,
        '',
        `> ${domain.title}: ${domain.desc}`,
        '',
        '_(empty — chưa có bài học nào cho dự án này; dùng `/learn` sau khi xử lý sự cố hoặc chốt quyết định kỹ thuật quan trọng.)_',
        '',
      ].join('\n');
      if (!dryRun) {
        fs.mkdirSync(path.dirname(domainIndex), { recursive: true });
        fs.writeFileSync(domainIndex, content, 'utf8');
      }
      created.push(`.agents/library/${domain.id}/INDEX.md`);
    }
  }

  return created;
}

export function writeWorkspaceProfile(targetDir, profile, options = {}) {
  const { dryRun = false } = options;
  const resolvedRoot = path.resolve(targetDir);
  const jsonPath = path.join(resolvedRoot, WORKSPACE_PROFILE_JSON_REL);
  const mdPath = path.join(resolvedRoot, WORKSPACE_PROFILE_MD_REL);
  const mdContent = renderWorkspaceProfileMarkdown(profile);

  if (!dryRun) {
    fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
    fs.writeFileSync(jsonPath, JSON.stringify(profile, null, 2) + '\n', 'utf8');
    fs.writeFileSync(mdPath, mdContent, 'utf8');
  }

  const libraryFiles = ensureEmptyGlobalLibrary(resolvedRoot, { dryRun });

  return {
    jsonPath,
    mdPath,
    profile,
    libraryFiles,
  };
}

export function readWorkspaceProfile(targetDir) {
  const jsonPath = path.join(path.resolve(targetDir), WORKSPACE_PROFILE_JSON_REL);
  if (!fs.existsSync(jsonPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Phỏng vấn xin quyền tương tác trên CLI với lựa chọn mức quét (Standard / Deep / Bỏ qua).
 */
export async function runInteractiveWorkspaceScan(targetDir, options = {}) {
  const { rl: externalRl = null, dryRun = false, autoConsent = false, deep = false, exclude = [] } = options;
  const resolvedRoot = path.resolve(targetDir);
  const scope = previewScanScope(resolvedRoot, { deep });

  if (autoConsent) {
    const profile = scanWorkspace(resolvedRoot, { consentGranted: true, deep, exclude });
    const res = writeWorkspaceProfile(resolvedRoot, profile, { dryRun });
    printScanSummary(profile, dryRun);
    return res;
  }

  const rl = externalRl || readline.createInterface({ input, output });
  try {
    console.log(`\n${COLORS.bold}${COLORS.cyan}=== Lựa Chọn Quét Dự Án & Nạp Dữ Liệu Workspace ===${COLORS.reset}`);
    console.log(`  Thư mục quét    : ${scope.targetDir} (độ sâu tối đa: ${scope.maxDepth})`);
    console.log(`  Cam kết bảo mật : ${COLORS.green}KHÔNG đọc .env*, *.key, *.pem, secrets*, node_modules, dist, .next${COLORS.reset}`);
    console.log('');
    console.log(`   [1] ${COLORS.bold}Quét tiêu chuẩn (Recommended)${COLORS.reset} — Manifest, package/version, scripts, Git, mô tả README & cây thư mục`);
    console.log(`   [2] ${COLORS.bold}Quét sâu (Deep)${COLORS.reset}               — Như mức [1] + cấu trúc ORM/Schema (Prisma/Mongoose/SQLAlchemy...) & Kiến trúc API`);
    console.log(`   [3] Bỏ qua lúc này               — Chưa quét (chạy lại sau bằng 'scan' hoặc để AI Agent xin quyền khi mở chat)`);

    const defaultChoice = deep ? '2' : '1';
    const choice = (await rl.question(`\n→ Chọn chế độ quét & cấp quyền chỉ-đọc [${defaultChoice}]: `)).trim().toLowerCase();

    if (choice === '3' || choice === 'n' || choice === 'no' || choice === 'skip') {
      console.log(`${COLORS.yellow}⚠ Đã bỏ qua bước quét theo yêu cầu. Bạn có thể chạy lại sau bằng lệnh: npx github:tungphamit/${KIT_NAME} scan${COLORS.reset}`);
      return null;
    }

    const useDeep = choice === '2' || choice === 'deep' || (choice === '' && deep);
    const ticketPrefix = (await rl.question('→ Quy ước tiền tố mã Ticket (VD: PROJ, APP, Enter để bỏ qua): ')).trim().toUpperCase() || null;

    const profile = scanWorkspace(resolvedRoot, {
      consentGranted: true,
      ticketPrefix,
      deep: useDeep,
    });
    const res = writeWorkspaceProfile(resolvedRoot, profile, { dryRun });
    printScanSummary(profile, dryRun);
    return res;
  } finally {
    if (!externalRl) rl.close();
  }
}

function printScanSummary(profile, dryRun) {
  const prefix = dryRun ? '[DRY-RUN] ' : '';
  console.log(`\n${COLORS.green}${COLORS.bold}✓ ${prefix}Đã nạp hồ sơ workspace (${profile.workspaceType} · mode: ${profile.scanMode}):${COLORS.reset}`);
  console.log(`  Dự án phát hiện : ${profile.summary.projectCount}`);
  console.log(`  Ngôn ngữ        : ${profile.summary.languages.join(', ') || '(chưa có)'}`);
  console.log(`  Stack chính     : ${profile.summary.frameworks.slice(0, 10).join(', ') || '(chưa có)'}`);
  if (profile.summary.orms?.length) {
    console.log(`  ORM / Schema    : ${profile.summary.orms.join(', ')}`);
  }
  if (profile.summary.apiStyles?.length) {
    console.log(`  Kiến trúc API   : ${profile.summary.apiStyles.join(', ')}`);
  }
  console.log(`  Hồ sơ ghi nhớ   : ${WORKSPACE_PROFILE_MD_REL} & ${WORKSPACE_PROFILE_JSON_REL}`);
}
