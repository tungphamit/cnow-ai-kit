#!/usr/bin/env node
/**
 * Đồng bộ tài sản AI Governance (.agents/*, Root Adapters, 4 storefront-* skills)
 * từ workspace Cnow nguồn vào thư mục `templates/` của cnow-ai-kit.
 *
 * Tự động:
 * 1. Chuẩn hóa mọi đường dẫn tuyệt đối của workspace nguồn -> {{WORKSPACE_ROOT}}
 * 2. Dereference symlink đối với 4 storefront-* skills
 * 3. Quét bảo mật chống rò rỉ đường dẫn cá nhân (/Users/...) và bí mật (API key/token)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  COLORS,
  KIT_EXTENSIONS_DIR,
  PACKAGE_ROOT,
  TEMPLATES_DIR,
  WORKSPACE_PLACEHOLDER,
} from '../lib/constants.mjs';
import { isTextFile, normalizePosixPath, walkFiles } from '../lib/fs-utils.mjs';

const ROOT_ADAPTER_FILES = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'CURSOR.md'];
const STOREFRONT_SKILLS = [
  'storefront-load-test',
  'storefront-seo-audit',
  'storefront-uiux-a11y',
  'storefront-visual-cwv',
];

const SECRET_PATTERNS = [
  { name: 'OpenAI/Anthropic Key', regex: /\bsk-[a-zA-Z0-9_-]{20,}\b/ },
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'GitLab PAT', regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
];

// Chuẩn hóa định danh file & tham chiếu từ pico-* -> cnow-* (giữ nguyên tên nhánh git `pico` và thương hiệu Pico)
const PICO_TO_CNOW_IDENTIFIERS = [
  ['pico-agent-handoff.md', 'cnow-agent-handoff.md'],
  ['pico-architecture-reliability-rules.md', 'cnow-architecture-reliability-rules.md'],
  ['pico-cart-checkout-rules.md', 'cnow-cart-checkout-rules.md'],
  ['pico-engineering-rules.md', 'cnow-engineering-rules.md'],
  ['pico-git-workflow-rules.md', 'cnow-git-workflow-rules.md'],
  ['pico-governance-ssot.md', 'cnow-governance-ssot.md'],
  ['pico-logistics-rules.md', 'cnow-logistics-rules.md'],
  ['pico-marketplace-rules.md', 'cnow-marketplace-rules.md'],
  ['pico-testing-rules.md', 'cnow-testing-rules.md'],
  ['pico-version-engine-rules.md', 'cnow-version-engine-rules.md'],
  ['pico-antifacts.md', 'cnow-antifacts.md'],
  ['pico-multi-repo', 'cnow-multi-repo'],
];

function mapRelPath(relPath) {
  let mapped = relPath;
  for (const [from, to] of PICO_TO_CNOW_IDENTIFIERS) {
    mapped = mapped.replaceAll(from, to);
  }
  return mapped;
}

function parseSourceArg() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--source');
  if (idx !== -1 && args[idx + 1]) {
    return path.resolve(args[idx + 1]);
  }
  return path.resolve(os.homedir(), 'cnow');
}

function sanitizeContent(relPath, content, sourceRootPosix, homeDirPosix) {
  let out = content.replaceAll(sourceRootPosix, WORKSPACE_PLACEHOLDER);

  // Chuẩn hóa mọi tham chiếu rule/skill/artifact từ pico-* -> cnow-*
  for (const [from, to] of PICO_TO_CNOW_IDENTIFIERS) {
    out = out.replaceAll(from, to);
  }

  // Loại bỏ đường dẫn cá nhân cũ (/Users/<user>/pico hoặc homeDir) trong lịch sử CHANGELOG
  if (relPath === '.agents/CHANGELOG.md') {
    out = out.replaceAll(homeDirPosix, '~');
  }

  // Loại bỏ đường dẫn cá nhân cứng trong check-governance.sh để script sạch cho mọi thành viên
  if (relPath === '.agents/scripts/check-governance.sh') {
    out = out
      .replace(
        /echo "== 7\. Không còn đường dẫn cũ \/Users\/tungpham\/pico.*?"/,
        'echo "== 7. Không còn placeholder {{WORKSPACE_ROOT}} chưa render & đường dẫn cũ /pico =="',
      )
      .replace(
        /stale_paths=\$\(rg -l '\/Users\/tungpham\/pico'([^)]+)\)/,
        "stale_paths=$(rg -l '\\{\\{WORKSPACE_ROOT\\}\\}'$1)",
      )
      .replace(
        /err "Phát hiện đường dẫn cũ \/Users\/tungpham\/pico tại: \$stale_paths"/,
        'err "Phát hiện placeholder {{WORKSPACE_ROOT}} chưa được render tại: $stale_paths"',
      )
      .replace(
        /pass "100% đường dẫn chuẩn hóa .*?"/,
        'pass "100% đường dẫn chuẩn hóa theo workspace hiện tại"',
      );
  }

  return out;
}

function copyAndSanitizeFile(srcFile, destFile, relPath, sourceRootPosix, homeDirPosix) {
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  if (isTextFile(srcFile)) {
    const raw = fs.readFileSync(srcFile, 'utf8');
    const sanitized = sanitizeContent(relPath, raw, sourceRootPosix, homeDirPosix);
    fs.writeFileSync(destFile, sanitized, 'utf8');
  } else {
    fs.copyFileSync(srcFile, destFile);
  }
}

function main() {
  const sourceRoot = parseSourceArg();
  const sourceRootPosix = normalizePosixPath(sourceRoot);
  const homeDirPosix = normalizePosixPath(os.homedir());

  if (!fs.existsSync(path.join(sourceRoot, '.agents'))) {
    console.error(
      `${COLORS.red}✗ Không tìm thấy thư mục .agents tại ${sourceRoot}${COLORS.reset}`,
    );
    process.exit(1);
  }

  console.log(`${COLORS.cyan}→ Đồng bộ từ:${COLORS.reset} ${sourceRoot}`);

  // Bảo toàn recommended-plugins.json khi làm sạch templates/
  const recommendedPath = path.join(TEMPLATES_DIR, 'recommended-plugins.json');
  const savedRecommended = fs.existsSync(recommendedPath)
    ? fs.readFileSync(recommendedPath, 'utf8')
    : null;

  fs.rmSync(TEMPLATES_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEMPLATES_DIR, { recursive: true });

  if (savedRecommended !== null) {
    fs.writeFileSync(recommendedPath, savedRecommended, 'utf8');
  }

  let fileCount = 0;

  // 1. Root Adapters
  for (const rootFile of ROOT_ADAPTER_FILES) {
    const src = path.join(sourceRoot, rootFile);
    if (!fs.existsSync(src)) {
      console.warn(`${COLORS.yellow}⚠ Bỏ qua ${rootFile} (không tồn tại)${COLORS.reset}`);
      continue;
    }
    copyAndSanitizeFile(src, path.join(TEMPLATES_DIR, rootFile), rootFile, sourceRootPosix, homeDirPosix);
    fileCount++;
  }

  // 2. Toàn bộ .agents/
  const agentsSrc = path.join(sourceRoot, '.agents');
  const agentsFiles = walkFiles(agentsSrc, sourceRoot);
  for (const item of agentsFiles) {
    // Bỏ qua file ghi chú cá nhân hoặc log tạm nếu có
    if (item.relPath === '.agents/task.md') continue;
    const mappedRelPath = mapRelPath(item.relPath);
    copyAndSanitizeFile(
      item.fullPath,
      path.join(TEMPLATES_DIR, mappedRelPath),
      mappedRelPath,
      sourceRootPosix,
      homeDirPosix,
    );
    fileCount++;
  }

  // 3. 4 storefront-* skills tùy biến (ưu tiên lấy từ cnow-web/tools/storefront-audit/skills hoặc ~/.gemini/config/skills)
  const syncedStorefrontSkills = [];
  for (const skillName of STOREFRONT_SKILLS) {
    const candidates = [
      path.join(sourceRoot, 'cnow-web', 'tools', 'storefront-audit', 'skills', skillName),
      path.join(os.homedir(), '.gemini', 'config', 'skills', skillName),
    ];
    const skillSrc = candidates.find((p) => fs.existsSync(p));
    if (!skillSrc) {
      console.warn(
        `${COLORS.yellow}⚠ Không tìm thấy skill tùy biến ${skillName}${COLORS.reset}`,
      );
      continue;
    }

    const resolvedSrc = fs.realpathSync(skillSrc);
    const skillFiles = walkFiles(resolvedSrc, resolvedSrc);
    for (const item of skillFiles) {
      const relPath = `.agents/skills/${skillName}/${item.relPath}`;
      copyAndSanitizeFile(
        item.fullPath,
        path.join(TEMPLATES_DIR, relPath),
        relPath,
        sourceRootPosix,
        homeDirPosix,
      );
      fileCount++;
    }
    syncedStorefrontSkills.push(skillName);
  }

  // 3a. Merge toàn bộ tài sản mở rộng của cnow-ai-kit v2 (`kit-extensions/.agents/*`: 10 skills BA/UIUX/QC/DevOps, 4 subagents, 6 artifact templates)
  const extensionSkills = [];
  if (fs.existsSync(KIT_EXTENSIONS_DIR)) {
    const extFiles = walkFiles(KIT_EXTENSIONS_DIR, KIT_EXTENSIONS_DIR);
    for (const item of extFiles) {
      const dest = path.join(TEMPLATES_DIR, item.relPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(item.fullPath, dest);
      fileCount++;
      if (item.relPath.startsWith('.agents/skills/') && item.relPath.endsWith('/SKILL.md')) {
        extensionSkills.push(item.relPath.split('/')[2]);
      }
    }
  }

  // 3b. Đăng ký 4 storefront-* skills và 10 skills mở rộng 6 vị trí IT vào templates/.agents/skills/README.md để đạt chuẩn Harness² c6
  const skillsReadmePath = path.join(TEMPLATES_DIR, '.agents', 'skills', 'README.md');
  const allExtraSkills = [...syncedStorefrontSkills, ...extensionSkills];
  if (allExtraSkills.length > 0 && fs.existsSync(skillsReadmePath)) {
    let readme = fs.readFileSync(skillsReadmePath, 'utf8');
    const missing = allExtraSkills.filter((s) => !readme.includes(s));
    if (missing.length > 0) {
      const extraLines = [
        '',
        '## Storefront Audit & Multi-Role IT Skills (Bundled by cnow-ai-kit v2)',
        '- `storefront-load-test`: Đo lường và kiểm thử khả năng chịu tải (RPS, p50/p95/p99) cho cnow-web storefront.',
        '- `storefront-seo-audit`: Kiểm tra kỹ thuật SEO, meta tags, canonical, robots.txt, sitemap và JSON-LD cho cnow-web.',
        '- `storefront-uiux-a11y`: Đánh giá responsive Desktop/Mobile, tap targets, WCAG 2.1 AA contrast và a11y cho cnow-web.',
        '- `storefront-visual-cwv`: Phân tích Core Web Vitals (LCP, CLS, INP) và độ mượt cuộn trang 60fps cho cnow-web.',
        '- `ba-prd-spec`: Phân tích yêu cầu, phản biện giả định và viết PRD chuẩn `IO-XXXX-prd.md`.',
        '- `ba-acceptance-criteria`: Viết Acceptance Criteria chuẩn `Given-When-Then` kèm Edge Cases Cnow.',
        '- `ba-cnow-domain-glossary`: Từ điển ngôn ngữ chung (Ubiquitous Language) cho 20 repos Cnow.',
        '- `uiux-design-spec-handoff`: Chuẩn hóa Design Spec, Tokens, 5 trạng thái UI và WCAG 2.1 AA (`IO-XXXX-design-spec.md`).',
        '- `qc-test-plan-matrix`: Lập Test Plan & Ma trận Happy/Unhappy Path theo rủi ro (`IO-XXXX-qa-report.md`).',
        '- `qc-regression-checklist`: Checklist hồi quy đa thương hiệu Pico & Nguyễn Kim trước khi release.',
        '- `qc-api-contract-audit`: Kiểm toán hợp đồng API, DTO, RBAC, BSON timestamp và HMAC webhook.',
        '- `devops-ci-cd-gitlab`: Chẩn đoán lỗi pipeline GitLab CI/CD và thứ tự build đa repo Cnow.',
        '- `devops-incident-runbook`: Sổ tay phản ứng nhanh sự cố production (MongoDB/RabbitMQ/Redis/ErrorLog).',
        '- `devops-release-readiness`: Checklist sẵn sàng phát hành theo nhánh `pico`/`nk`/`main` (`IO-XXXX-release-runbook.md`).',
        '- `diagnosing-superpowers`: Chẩn đoán khi AI bỏ qua skill/hook/rule (adapted từ `obra/superpowers@v7.1.0`).',
        '',
      ].join('\n');
      readme = readme.trimEnd() + '\n' + extraLines;
      fs.writeFileSync(skillsReadmePath, readme, 'utf8');
    }
  }

  // 3b. Bảo toàn các thư mục snapshot `harness/` rỗng trong .agents/library/ bằng `.gitkeep`
  const libraryTemplatesDir = path.join(TEMPLATES_DIR, '.agents', 'library');
  if (fs.existsSync(libraryTemplatesDir)) {
    for (const domain of fs.readdirSync(libraryTemplatesDir, { withFileTypes: true })) {
      if (!domain.isDirectory()) continue;
      const harnessesDir = path.join(libraryTemplatesDir, domain.name, 'harnesses');
      if (!fs.existsSync(harnessesDir)) continue;
      for (const task of fs.readdirSync(harnessesDir, { withFileTypes: true })) {
        if (!task.isDirectory()) continue;
        const harnessSnapDir = path.join(harnessesDir, task.name, 'harness');
        if (!fs.existsSync(harnessSnapDir)) {
          fs.mkdirSync(harnessSnapDir, { recursive: true });
          fs.writeFileSync(path.join(harnessSnapDir, '.gitkeep'), '', 'utf8');
          fileCount++;
        }
      }
    }
  }

  // 4. Quét kiểm toán chống leak đường dẫn cá nhân & bí mật
  const templateFiles = walkFiles(TEMPLATES_DIR, TEMPLATES_DIR);
  const pathLeaks = [];
  const secretLeaks = [];

  for (const item of templateFiles) {
    if (!isTextFile(item.fullPath)) continue;
    const content = fs.readFileSync(item.fullPath, 'utf8');

    if (content.includes(homeDirPosix)) {
      pathLeaks.push(item.relPath);
    }

    for (const rule of SECRET_PATTERNS) {
      if (rule.regex.test(content)) {
        secretLeaks.push(`${item.relPath} (${rule.name})`);
      }
    }
  }

  console.log(
    `${COLORS.green}✓ Đã đồng bộ ${fileCount} file vào ${path.relative(PACKAGE_ROOT, TEMPLATES_DIR)}/${COLORS.reset}`,
  );

  if (pathLeaks.length > 0) {
    console.warn(
      `${COLORS.yellow}⚠ Phát hiện ${pathLeaks.length} file còn chứa đường dẫn home (${homeDirPosix}):${COLORS.reset}`,
    );
    for (const p of pathLeaks.slice(0, 15)) {
      console.warn(`   - ${p}`);
    }
  }

  if (secretLeaks.length > 0) {
    console.error(`${COLORS.red}✗ PHÁT HIỆN NGUY CƠ RÒ RỈ BÍ MẬT:${COLORS.reset}`);
    for (const s of secretLeaks) {
      console.error(`   - ${s}`);
    }
    process.exit(1);
  }

  console.log(`${COLORS.green}✓ Kiểm toán bảo mật & secret scan: SẠCH${COLORS.reset}`);
}

main();
