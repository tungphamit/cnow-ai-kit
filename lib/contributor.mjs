import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  COLORS,
  KIT_GITHUB_REPO,
  KIT_GIT_SSH,
  WORKSPACE_PLACEHOLDER,
} from './constants.mjs';
import { normalizePosixPath } from './fs-utils.mjs';
import { inspectWorkspaceDiff } from './version-manager.mjs';

const VALID_DOMAINS = [
  'finance-payment',
  'marketplace',
  'inventory-wms',
  'cart-checkout',
  'admin-portal',
  'git-governance',
];

const SECRET_PATTERNS = [
  { name: 'OpenAI/Anthropic Key', regex: /\bsk-[a-zA-Z0-9_-]{20,}\b/ },
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'GitLab PAT', regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
];

/**
 * Tạo một bài học chuẩn Harness² Experience Library (cue / lesson / evidence) ngay trong workspace.
 */
export function createExperienceEntry(targetDir, payload) {
  const { domain, taskSlug, cue, lesson, evidence } = payload;

  if (!VALID_DOMAINS.includes(domain)) {
    throw new Error(`Domain không hợp lệ: '${domain}'. Hỗ trợ: ${VALID_DOMAINS.join(', ')}`);
  }
  const safeSlug = String(taskSlug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!safeSlug) throw new Error('taskSlug không được rỗng (VD: order-lock-timeout-1)');
  if (!cue || !lesson || !evidence) {
    throw new Error('Bắt buộc điền đủ 3 trường chuẩn Harness²: cue, lesson, evidence');
  }

  // Quét chống rò rỉ secret trước khi ghi file
  const combined = `${cue}\n${lesson}\n${evidence}`;
  for (const rule of SECRET_PATTERNS) {
    if (rule.regex.test(combined)) {
      throw new Error(`Phát hiện chuỗi nhạy cảm (${rule.name}) trong nội dung đóng góp.`);
    }
  }

  const resolved = path.resolve(targetDir);
  const taskDir = path.join(resolved, '.agents', 'library', domain, 'harnesses', safeSlug);
  const harnessSnapDir = path.join(taskDir, 'harness');
  const expPath = path.join(taskDir, 'EXPERIENCE.md');
  const indexPath = path.join(resolved, '.agents', 'library', domain, 'INDEX.md');

  fs.mkdirSync(harnessSnapDir, { recursive: true });
  const gitkeepPath = path.join(harnessSnapDir, '.gitkeep');
  if (!fs.existsSync(gitkeepPath)) {
    fs.writeFileSync(gitkeepPath, '', 'utf8');
  }

  const expContent = `# Experience: ${safeSlug}

- **cue**: ${cue.trim()}
- **lesson**: ${lesson.trim()}
- **evidence**: ${evidence.trim()}
`;
  fs.writeFileSync(expPath, expContent, 'utf8');

  // Cập nhật INDEX.md của domain nếu chưa chứa taskSlug
  if (fs.existsSync(indexPath)) {
    const idxContent = fs.readFileSync(indexPath, 'utf8');
    if (!idxContent.includes(safeSlug)) {
      const line = `\n- \`${safeSlug}\` — ${cue.trim()} ([EXPERIENCE.md](harnesses/${safeSlug}/EXPERIENCE.md))\n`;
      fs.writeFileSync(indexPath, idxContent.trimEnd() + line, 'utf8');
    }
  }

  return {
    expRelPath: `.agents/library/${domain}/harnesses/${safeSlug}/EXPERIENCE.md`,
    indexRelPath: `.agents/library/${domain}/INDEX.md`,
  };
}

/**
 * Đóng gói các thay đổi kiến thức cục bộ (`.agents/{library,skills,rules,agents}`),
 * tự sanitize + quét secret + kiểm toán Harness², và chuẩn bị PR lên `tungphamit/cnow-ai-kit`.
 */
export function runContribute(targetDir, options = {}) {
  const { title = 'docs: contribute new cnow knowledge', pushPr = false } = options;
  const resolved = path.resolve(targetDir);
  const workspaceRootPosix = normalizePosixPath(resolved);
  const homeDirPosix = normalizePosixPath(os.homedir());

  const diff = inspectWorkspaceDiff(resolved);
  const candidates = [...diff.modified, ...diff.untrackedKnowledge].filter((rel) =>
    rel.startsWith('.agents/library/') ||
    rel.startsWith('.agents/skills/') ||
    rel.startsWith('.agents/rules/') ||
    rel.startsWith('.agents/agents/'),
  );

  if (candidates.length === 0) {
    console.log(
      `${COLORS.yellow}⚠ Không phát hiện file kiến thức mới/chỉnh sửa trong .agents/{library,skills,rules,agents}.${COLORS.reset}`,
    );
    console.log('  Hãy thêm bài học qua `npx github:tungphamit/cnow-ai-kit ui` (tab Contribute) hoặc sửa trực tiếp rồi chạy lại.');
    return { ok: false, files: [] };
  }

  // Quét secret trên tất cả file đóng góp
  for (const rel of candidates) {
    const full = path.join(resolved, rel);
    if (!fs.existsSync(full)) continue;
    const raw = fs.readFileSync(full, 'utf8');
    const sanitized = raw.replaceAll(workspaceRootPosix, WORKSPACE_PLACEHOLDER);
    for (const rule of SECRET_PATTERNS) {
      if (rule.regex.test(sanitized)) {
        console.error(
          `${COLORS.red}✗ Chặn đóng góp: phát hiện ${rule.name} trong ${rel}${COLORS.reset}`,
        );
        return { ok: false, files: candidates };
      }
    }
    if (sanitized.includes(homeDirPosix)) {
      console.warn(
        `${COLORS.yellow}⚠ Cảnh báo: ${rel} còn chứa đường dẫn cá nhân ${homeDirPosix} (sẽ tự chuẩn hóa khi tạo patch).${COLORS.reset}`,
      );
    }
  }

  // Chạy Harness² surface check nếu có python3
  const surfaceScript = path.join(resolved, '.agents', 'scripts', 'check-harness2-surface.py');
  if (fs.existsSync(surfaceScript)) {
    const check = spawnSync('python3', [surfaceScript], { cwd: resolved, encoding: 'utf8' });
    if (check.status !== 0) {
      console.error(`${COLORS.red}✗ Kiểm toán Harness² thất bại. Vui lòng sửa lỗi trước khi mở PR:${COLORS.reset}`);
      console.error((check.stdout || check.stderr || '').trim());
      return { ok: false, files: candidates };
    }
  }

  console.log(`${COLORS.green}✓ Kiểm toán bảo mật & Harness² PASS cho ${candidates.length} file đóng góp:${COLORS.reset}`);
  for (const f of candidates) {
    console.log(`  + ${f}`);
  }

  if (!pushPr) {
    console.log(`\n${COLORS.cyan}Để tự động tạo nhánh và mở Pull Request lên ${KIT_GITHUB_REPO}:${COLORS.reset}`);
    console.log(
      `  Chạy lại kèm cờ: ${COLORS.bold}npx github:${KIT_GITHUB_REPO} contribute --push --title "${title}"${COLORS.reset}`,
    );
    console.log(`  Hoặc tạo PR thủ công tại: https://github.com/${KIT_GITHUB_REPO}/pulls`);
    return { ok: true, files: candidates, prCreated: false };
  }

  // Clone tạm repo đích, áp dụng file đã sanitize, push branch & mở PR bằng `gh` nếu có
  const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'cnow-kit-contrib-'));
  try {
    const clone = spawnSync('git', ['clone', '--depth', '1', KIT_GIT_SSH, tmpRepo], {
      encoding: 'utf8',
    });
    if (clone.status !== 0) {
      console.error(`${COLORS.red}✗ Không thể clone ${KIT_GIT_SSH}: ${clone.stderr}${COLORS.reset}`);
      return { ok: false, files: candidates };
    }

    const branchName = `contrib/${Date.now()}`;
    spawnSync('git', ['-C', tmpRepo, 'checkout', '-b', branchName], { encoding: 'utf8' });

    for (const rel of candidates) {
      const src = path.join(resolved, rel);
      const dest = path.join(tmpRepo, 'templates', rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const content = fs
        .readFileSync(src, 'utf8')
        .replaceAll(workspaceRootPosix, WORKSPACE_PLACEHOLDER)
        .replaceAll(homeDirPosix, '~');
      fs.writeFileSync(dest, content, 'utf8');
    }

    spawnSync('git', ['-C', tmpRepo, 'add', '.'], { encoding: 'utf8' });
    spawnSync('git', ['-C', tmpRepo, 'commit', '-m', title], { encoding: 'utf8' });
    const push = spawnSync('git', ['-C', tmpRepo, 'push', '-u', 'origin', branchName], {
      encoding: 'utf8',
    });

    if (push.status !== 0) {
      console.error(`${COLORS.red}✗ Push branch thất bại: ${push.stderr}${COLORS.reset}`);
      return { ok: false, files: candidates };
    }

    const pr = spawnSync(
      'gh',
      [
        'pr',
        'create',
        '--repo',
        KIT_GITHUB_REPO,
        '--head',
        branchName,
        '--title',
        title,
        '--body',
        `Đóng góp tự động từ \`cnow-ai-kit contribute\`:\n\n${candidates.map((f) => `- \`${f}\``).join('\n')}`,
      ],
      { cwd: tmpRepo, encoding: 'utf8' },
    );

    if (pr.status === 0) {
      console.log(`${COLORS.green}✓ Đã mở Pull Request:${COLORS.reset} ${pr.stdout.trim()}`);
      return { ok: true, files: candidates, prCreated: true, prUrl: pr.stdout.trim() };
    }

    const manualUrl = `https://github.com/${KIT_GITHUB_REPO}/compare/${branchName}?expand=1`;
    console.log(`${COLORS.green}✓ Đã push nhánh '${branchName}'. Mở PR tại:${COLORS.reset} ${manualUrl}`);
    return { ok: true, files: candidates, prCreated: false, prUrl: manualUrl };
  } finally {
    fs.rmSync(tmpRepo, { recursive: true, force: true });
  }
}
