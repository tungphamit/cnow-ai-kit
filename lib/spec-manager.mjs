import fs from 'node:fs';
import path from 'node:path';
import { COLORS, KIT_EXTENSIONS_DIR, TEMPLATES_DIR } from './constants.mjs';

export const SDD_GATES = [
  {
    gate: 1,
    role: 'ba',
    roleLabel: 'BA / PO',
    agent: 'ba-business-analyst',
    suffix: 'prd.md',
    template: 'io-prd-template.md',
    requiredMarkers: ['BR-', 'AC-'],
  },
  {
    gate: 2,
    role: 'uiux',
    roleLabel: 'UI / UX',
    agent: 'uiux-design-specialist',
    suffix: 'design-spec.md',
    template: 'io-design-spec-template.md',
    requiredMarkers: ['Default', 'Empty', 'Loading', 'Error'],
  },
  {
    gate: 3,
    role: 'techlead',
    roleLabel: 'TechLead',
    agent: 'cnow-architect',
    suffix: 'plan.md',
    template: 'io-plan-adr-template.md',
    requiredMarkers: ['Trade-off', 'Deepening'],
  },
  {
    gate: 4,
    role: 'developer',
    roleLabel: 'Developer',
    agent: 'code-reviewer',
    suffix: 'handoff.md',
    template: 'io-handoff-template.md',
    requiredMarkers: ['Validation evidence', 'Open risks'],
  },
  {
    gate: 5,
    role: 'qc',
    roleLabel: 'QC / QA',
    agent: 'qc-quality-engineer',
    suffix: 'qa-report.md',
    template: 'io-qa-report-template.md',
    requiredMarkers: ['TC-', 'P0'],
  },
  {
    gate: 6,
    role: 'devops',
    roleLabel: 'DevOps / SRE',
    agent: 'devops-sre-engineer',
    suffix: 'release-runbook.md',
    template: 'io-release-runbook-template.md',
    requiredMarkers: ['Rollback'],
  },
];

export function normalizeJiraId(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) {
    throw new Error('Mã Jira không hợp lệ. Ví dụ: IO-5818');
  }
  return cleaned;
}

function resolveArtifactTemplatePath(targetDir, templateName) {
  const candidates = [
    path.join(targetDir, '.agents', 'artifacts', templateName),
    path.join(TEMPLATES_DIR, '.agents', 'artifacts', templateName),
    path.join(KIT_EXTENSIONS_DIR, '.agents', 'artifacts', templateName),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

/**
 * Khởi tạo thư mục `docs/specs/<JIRA_ID>/` với các file đặc tả SDD chuẩn theo vai trò.
 */
export function initSpecWorkspace(targetDir, rawJiraId, options = {}) {
  const { role = 'all', force = false, silent = false } = options;
  const jiraId = normalizeJiraId(rawJiraId);
  const resolved = path.resolve(targetDir);
  const specDir = path.join(resolved, 'docs', 'specs', jiraId);
  const today = new Date().toISOString().slice(0, 10);

  const roleTokens = String(role || 'all')
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  const includeAll = roleTokens.length === 0 || roleTokens.includes('all') || roleTokens.includes('techlead');

  const selectedGates = includeAll
    ? SDD_GATES
    : SDD_GATES.filter((g) => roleTokens.includes(g.role));

  fs.mkdirSync(specDir, { recursive: true });

  const created = [];
  const skipped = [];

  for (const g of selectedGates) {
    const fileName = `${jiraId}-${g.suffix}`;
    const destPath = path.join(specDir, fileName);
    if (fs.existsSync(destPath) && !force) {
      skipped.push(`docs/specs/${jiraId}/${fileName}`);
      continue;
    }

    const templatePath = resolveArtifactTemplatePath(resolved, g.template);
    let content = templatePath
      ? fs.readFileSync(templatePath, 'utf8')
      : `# [${jiraId}] ${g.roleLabel} Spec\n`;

    content = content
      .replaceAll('IO-XXXX', jiraId)
      .replaceAll('YYYY-MM-DD', today);

    fs.writeFileSync(destPath, content, 'utf8');
    created.push(`docs/specs/${jiraId}/${fileName}`);
  }

  if (!silent) {
    console.log(`\n${COLORS.green}${COLORS.bold}✓ Đã khởi tạo Spec SDD cho ${jiraId}${COLORS.reset}`);
    console.log(`  Thư mục: docs/specs/${jiraId}/`);
    for (const f of created) console.log(`  ${COLORS.green}+${COLORS.reset} ${f}`);
    for (const f of skipped) console.log(`  ${COLORS.dim}=${COLORS.reset} ${f} (đã tồn tại, giữ nguyên)`);
    console.log(`\n  Kiểm tra tiến độ 6 Gates: ${COLORS.bold}npx github:tungphamit/cnow-ai-kit spec status ${jiraId}${COLORS.reset}`);
  }

  return { jiraId, specDir, created, skipped };
}

/**
 * Kiểm tra trạng thái hoàn thành 6 Gates SDD cho một ticket Jira `IO-XXXX`.
 */
export function checkSpecStatus(targetDir, rawJiraId) {
  const jiraId = normalizeJiraId(rawJiraId);
  const resolved = path.resolve(targetDir);
  const specDir = path.join(resolved, 'docs', 'specs', jiraId);

  const gates = SDD_GATES.map((g) => {
    const relPath = `docs/specs/${jiraId}/${jiraId}-${g.suffix}`;
    const fullPath = path.join(resolved, relPath);
    if (!fs.existsSync(fullPath)) {
      return { ...g, relPath, status: 'MISSING', missingMarkers: g.requiredMarkers };
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const hasPlaceholder = /<Tên>|<URL>|<Tên tính năng>|<Tên màn hình/.test(content);
    const missingMarkers = g.requiredMarkers.filter((m) => !content.includes(m));
    const status = !hasPlaceholder && missingMarkers.length === 0 ? 'READY' : 'DRAFT';

    return { ...g, relPath, status, hasPlaceholder, missingMarkers };
  });

  const readyCount = gates.filter((g) => g.status === 'READY').length;
  const draftCount = gates.filter((g) => g.status === 'DRAFT').length;
  return {
    jiraId,
    specDir: `docs/specs/${jiraId}`,
    readyCount,
    draftCount,
    totalGates: gates.length,
    gates,
  };
}

export function printSpecStatus(targetDir, rawJiraId) {
  const report = checkSpecStatus(targetDir, rawJiraId);
  console.log(
    `\n${COLORS.bold}SDD 6-Gate Status — ${report.jiraId}${COLORS.reset} (${report.readyCount}/${report.totalGates} READY, ${report.draftCount} DRAFT)\n`,
  );

  for (const g of report.gates) {
    const badge =
      g.status === 'READY'
        ? `${COLORS.green}[READY]  ${COLORS.reset}`
        : g.status === 'DRAFT'
          ? `${COLORS.yellow}[DRAFT]  ${COLORS.reset}`
          : `${COLORS.dim}[MISSING]${COLORS.reset}`;
    console.log(
      `  Gate ${g.gate} ${badge} ${g.roleLabel.padEnd(13)} → ${g.relPath} (Agent: ${g.agent})`,
    );
  }
  console.log('');
  return report;
}
