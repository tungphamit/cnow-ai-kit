import fs from 'node:fs';
import path from 'node:path';
import { COLORS, KIT_NAME, TEMPLATES_DIR } from './constants.mjs';

export const SDD_GATES = [
  {
    gate: 1,
    role: 'ba',
    roleLabel: 'BA / PO',
    agent: 'ba-business-analyst',
    suffix: 'prd.md',
    template: 'spec-prd-template.md',
    requiredMarkers: ['BR-', 'AC-'],
  },
  {
    gate: 2,
    role: 'uiux',
    roleLabel: 'UI / UX',
    agent: 'uiux-design-specialist',
    suffix: 'design-spec.md',
    template: 'spec-design-template.md',
    requiredMarkers: ['Empty', 'Loading', 'Error'],
  },
  {
    gate: 3,
    role: 'techlead',
    roleLabel: 'TechLead',
    agent: 'systems-architect',
    suffix: 'plan.md',
    template: 'spec-plan-adr-template.md',
    requiredMarkers: ['Trade-off', 'Closing Checks'],
  },
  {
    gate: 4,
    role: 'developer',
    roleLabel: 'Developer',
    agent: 'code-reviewer',
    suffix: 'handoff.md',
    template: 'spec-handoff-template.md',
    requiredMarkers: ['Validation evidence', 'Open risks'],
  },
  {
    gate: 5,
    role: 'qc',
    roleLabel: 'QC / QA',
    agent: 'qa-debugger',
    suffix: 'qa-report.md',
    template: 'spec-qa-report-template.md',
    requiredMarkers: ['TC-'],
  },
  {
    gate: 6,
    role: 'devops',
    roleLabel: 'DevOps / SRE',
    agent: 'devops-sre-engineer',
    suffix: 'release-runbook.md',
    template: 'spec-release-runbook-template.md',
    requiredMarkers: ['Rollback'],
  },
];

export function normalizeTicketId(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!cleaned) {
    throw new Error('Mã Ticket không hợp lệ. Ví dụ: PROJ-101 hoặc FEAT-42');
  }
  return cleaned;
}

// Giữ alias tương thích ngược
export const normalizeJiraId = normalizeTicketId;

function resolveArtifactTemplatePath(targetDir, templateName) {
  const candidates = [
    path.join(targetDir, '.agents', 'artifacts', templateName),
    path.join(TEMPLATES_DIR, '.agents', 'artifacts', templateName),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

export function initSpecWorkspace(targetDir, rawTicketId, options = {}) {
  const { role = 'all', force = false, silent = false } = options;
  const ticketId = normalizeTicketId(rawTicketId);
  const resolved = path.resolve(targetDir);
  const specDir = path.join(resolved, 'docs', 'specs', ticketId);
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
    const fileName = `${ticketId}-${g.suffix}`;
    const destPath = path.join(specDir, fileName);
    if (fs.existsSync(destPath) && !force) {
      skipped.push(`docs/specs/${ticketId}/${fileName}`);
      continue;
    }

    const templatePath = resolveArtifactTemplatePath(resolved, g.template);
    let content = templatePath
      ? fs.readFileSync(templatePath, 'utf8')
      : `# [${ticketId}] ${g.roleLabel} Spec\n`;

    content = content
      .replaceAll('{{TICKET_ID}}', ticketId)
      .replaceAll('YYYY-MM-DD', today);

    fs.writeFileSync(destPath, content, 'utf8');
    created.push(`docs/specs/${ticketId}/${fileName}`);
  }

  if (!silent) {
    console.log(`\n${COLORS.green}${COLORS.bold}✓ Đã khởi tạo Spec SDD cho ${ticketId}${COLORS.reset}`);
    console.log(`  Thư mục: docs/specs/${ticketId}/`);
    for (const f of created) console.log(`  ${COLORS.green}+${COLORS.reset} ${f}`);
    for (const f of skipped) console.log(`  ${COLORS.dim}=${COLORS.reset} ${f} (đã tồn tại, giữ nguyên)`);
    console.log(`\n  Kiểm tra tiến độ 6 Gates: ${COLORS.bold}npx github:tungphamit/${KIT_NAME} spec status ${ticketId}${COLORS.reset}`);
  }

  return { ticketId, jiraId: ticketId, specDir, created, skipped };
}

export function checkSpecStatus(targetDir, rawTicketId) {
  const ticketId = normalizeTicketId(rawTicketId);
  const resolved = path.resolve(targetDir);

  const gates = SDD_GATES.map((g) => {
    const relPath = `docs/specs/${ticketId}/${ticketId}-${g.suffix}`;
    const fullPath = path.join(resolved, relPath);
    if (!fs.existsSync(fullPath)) {
      return { ...g, relPath, status: 'MISSING', missingMarkers: g.requiredMarkers };
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const hasPlaceholder = /<Tên Tính Năng|<Tên>|<URL>|<TBD>|<repo\/path\/file>|<type>\/<ticket-id>|ENV_VAR_NAME|\.\.\./.test(content);
    const missingMarkers = g.requiredMarkers.filter((m) => !content.includes(m));
    const status = !hasPlaceholder && missingMarkers.length === 0 ? 'READY' : 'DRAFT';

    return { ...g, relPath, status, hasPlaceholder, missingMarkers };
  });

  const readyCount = gates.filter((g) => g.status === 'READY').length;
  const draftCount = gates.filter((g) => g.status === 'DRAFT').length;
  return {
    ticketId,
    jiraId: ticketId,
    specDir: `docs/specs/${ticketId}`,
    readyCount,
    draftCount,
    totalGates: gates.length,
    gates,
  };
}

export function printSpecStatus(targetDir, rawTicketId) {
  const report = checkSpecStatus(targetDir, rawTicketId);
  console.log(
    `\n${COLORS.bold}SDD 6-Gate Status — ${report.ticketId}${COLORS.reset} (${report.readyCount}/${report.totalGates} READY, ${report.draftCount} DRAFT)\n`,
  );

  for (const g of report.gates) {
    const badge =
      g.status === 'READY'
        ? `${COLORS.green}READY${COLORS.reset}  `
        : g.status === 'DRAFT'
          ? `${COLORS.yellow}DRAFT${COLORS.reset}  `
          : `${COLORS.dim}MISSING${COLORS.reset}`;
    const note =
      g.status === 'DRAFT' && g.missingMarkers.length > 0
        ? ` (thiếu marker: ${g.missingMarkers.join(', ')})`
        : '';
    console.log(`  Gate ${g.gate} [${badge}] ${g.roleLabel.padEnd(13)} → ${g.relPath}${note}`);
  }
  console.log('');
  return report;
}
