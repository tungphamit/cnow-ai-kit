import fs from 'node:fs';
import { KIT_VERSION, MODELS_PRESETS_PATH } from './constants.mjs';

const SKILL_ROUTER_CATALOG = [
  ['brainstorm', 'Khám phá ticket / yêu cầu mới / so sánh 2 phương án'],
  ['grill-me', 'Phỏng vấn ngược làm rõ yêu cầu & điều kiện biên (popup)'],
  ['write-plan', 'Lập kế hoạch triển khai chi tiết từng bước'],
  ['execute-plan', 'Thực thi kế hoạch tuần tự kèm 2 cổng kiểm duyệt'],
  ['tdd', 'Viết tính năng / sửa bug theo TDD & Unhappy Path'],
  ['debug', 'Điều tra lỗi / bug / suy giảm hiệu năng (4 pha)'],
  ['code-review', 'Rà soát mã nguồn 5 chiều / xử lý phản biện review'],
  ['verify', 'Kiểm chứng build/typecheck/lint/test trước khi báo xong'],
  ['worktree', 'Tạo nhánh làm việc cô lập với Git Worktree'],
  ['finish-branch', 'Hoàn tất nhánh, Safe Squash & dọn worktree'],
  ['webapp-testing', 'Kiểm thử trình duyệt thật / E2E Playwright'],
  ['codebase-design-review', 'Đánh giá kiến trúc đa phương án (Design It Twice & ADR)'],
  ['ui-ux-pro-max', 'Thiết kế UI, Design Tokens, WCAG 2.1 AA & tra cứu palette/font'],
  ['uiux-design-spec-handoff', 'Xuất Design Spec chuẩn bàn giao sang Dev/QC'],
  ['web-quality-audit', 'Kiểm định SEO, Core Web Vitals, Accessibility & Responsive'],
  ['ba-prd-spec', 'Soạn PRD chuẩn hóa (Scope, Business Rules, RBAC, AC)'],
  ['ba-acceptance-criteria', 'Viết Acceptance Criteria Given-When-Then & Edge Cases'],
  ['ba-domain-glossary', 'Chuẩn hóa Ubiquitous Language & bảng thuật ngữ domain'],
  ['ba-product-discovery', 'Khám phá & phản biện bài toán sản phẩm trước khi viết PRD'],
  ['qc-test-plan-matrix', 'Lập Test Plan Matrix (Happy/Unhappy/Concurrency/RBAC)'],
  ['qa-exploratory-testing', 'Kiểm thử thăm dò có chủ đích (Charter → Probe → Evidence)'],
  ['qa-bug-triage-report', 'Phân loại & viết báo cáo bug có bằng chứng tái hiện'],
  ['qa-security-owasp-audit', 'Kiểm thử bảo mật Web/API theo OWASP Top 10'],
  ['devops-ci-cd', 'Chẩn đoán & tối ưu CI/CD pipeline, Docker build'],
  ['devops-incident-runbook', 'Ứng cứu sự cố Production & Post-Mortem Runbook'],
  ['devops-release-readiness', 'Lập Release & Rollback Runbook (SDD Gate 6)'],
  ['workspace-onboarding', 'Xin quyền chỉ-đọc & quét workspace nạp hồ sơ dự án'],
];

export function loadModelPresets() {
  return JSON.parse(fs.readFileSync(MODELS_PRESETS_PATH, 'utf8'));
}

export function resolveModelPreset(presetId = 'auto') {
  const config = loadModelPresets();
  const id = (presetId || config.defaultPreset || 'auto').toLowerCase();
  const preset = config.presets[id];
  if (!preset) {
    const valid = Object.keys(config.presets).join(', ');
    throw new Error(`Model preset không hợp lệ: '${id}'. Các preset hỗ trợ: ${valid}`);
  }
  return { id, ...preset };
}

export function resolveAgentModel(agentFilename, preset, vendor = 'claude') {
  const agentKey = agentFilename.replace(/\.md$/, '');
  const override = preset.agentOverrides?.[agentKey];
  if (override) {
    if (typeof override === 'string') return override;
    if (override[vendor]) return override[vendor];
  }
  if (vendor === 'claude' && preset.claudeModel) return preset.claudeModel;
  if (vendor === 'gemini' && preset.geminiModel) return preset.geminiModel;
  if (vendor === 'openai' && preset.openaiModel) return preset.openaiModel;
  return preset.defaultAgentModel || 'inherit';
}

export function resolveAgentEffort(agentFilename, preset) {
  if (!preset) return null;
  const agentKey = agentFilename.replace(/\.md$/, '');
  if (preset.effortOverrides && preset.effortOverrides[agentKey]) {
    return preset.effortOverrides[agentKey];
  }
  return preset.defaultEffort || null;
}

export function applyModelToAgentFrontmatter(markdown, modelName, effort = null) {
  if (!modelName && !effort) return markdown;
  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return markdown;

  let updatedFm = fmMatch[1];
  if (modelName) {
    if (/^model:\s*.*$/m.test(updatedFm)) {
      updatedFm = updatedFm.replace(/^model:\s*.*$/m, `model: ${modelName}`);
    } else {
      updatedFm = `${updatedFm}\nmodel: ${modelName}`;
    }
  }
  if (effort) {
    if (/^effort:\s*.*$/m.test(updatedFm)) {
      updatedFm = updatedFm.replace(/^effort:\s*.*$/m, `effort: ${effort}`);
    } else {
      updatedFm = `${updatedFm}\neffort: ${effort}`;
    }
  }

  return markdown.replace(fmMatch[0], `---\n${updatedFm}\n---`);
}

/**
 * Biên dịch `AGENTS.md` động theo đúng `roleSelection` & chuẩn model 12/2026
 * (Gemini 4 Neon/Carbon, Claude 5.6, GPT-6.3 Astra):
 * - Cấu trúc GCBC (Goal – Context – Boundaries – Checks), giọng văn trực diện không ALL-CAPS.
 * - Bảng Skill Router chỉ liệt kê đúng các skill thực sự có trên đĩa của role (0 dead link).
 */
export function compileAgentsMd(roleSelection, preset) {
  const rolesLabel = roleSelection?.roles?.join(', ') || 'all';
  const presetLabel = preset?.id || 'auto';
  const activeSkills = roleSelection?.skills || new Set(['*']);
  const includeAllSkills = Boolean(roleSelection?.includeAll) || activeSkills.has('*');

  const routerRows = SKILL_ROUTER_CATALOG
    .filter(([skillName]) => includeAllSkills || activeSkills.has(skillName))
    .map(([skillName, triggerDesc]) => `| ${triggerDesc} | \`${skillName}\` |`);

  const routerTable = routerRows.length > 0
    ? routerRows.join('\n')
    : '| Khám phá & quét hồ sơ dự án lần đầu | `workspace-onboarding` |';

  return `# AGENTS.md — Global AI Engineering Core (v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${presetLabel}\` | GCBC + Progressive Disclosure (Gemini 4 Neon/Carbon · Claude 5.6 · GPT-6.3 Astra)_

## 1. Context & Workspace Discovery
<important if="starting work in a workspace without .agents/workspace/workspace-profile.md">
- Tránh suy đoán stack, package version, lệnh build/test hay quy ước nhánh Git.
- Mở popup tương tác (\`ask_question\` / \`AskUserQuestion\`) xin quyền chỉ-đọc manifest/config/git (bỏ qua \`.env*\`, keys, secrets) rồi chạy \`npx github:tungphamit/cnow-ai-kit scan --yes\`.
- Khi \`.agents/workspace/workspace-profile.md\` đã có, đọc tệp này trước khi chạy lệnh build/test hoặc đề xuất thư viện.
</important>

<important if="requirement is ambiguous, missing edge cases, or involves multi-step API, DB, UI, or architecture changes">
- **Look Before You Ask**: Truy vết mã nguồn trước (ưu tiên \`codegraph_explore\` khi có \`.codegraph/\`); chỉ hỏi quyết định không tự đọc được từ code.
- **Gate 0 — Phỏng vấn ngược**: Khi còn nhánh mở, mở popup (\`ask_question\` / \`AskUserQuestion\`) đặt phương án \`(Recommended)\` đầu tiên theo \`grill-me\` / \`brainstorm\`, rồi chốt kế hoạch trước khi sửa code *(sửa cơ học tường minh có thể thực thi thẳng)*.
- Với ticket Jira hoặc tin nhắn BA/PM/PO thiếu Acceptance Criteria, tách riêng câu hỏi kỹ thuật cho dev và bản nháp câu hỏi \`[BLOCKING]\` gửi ngược BA/PM/PO.
</important>

## 2. Boundaries (Ranh giới an toàn kỹ thuật)
<important if="editing or auditing backend services, database queries, queue consumers, webhooks, or auth, payment, inventory logic">
- **Zero Cross-Domain DB Write & Minimal Footprint**: Chỉ sửa trong phạm vi yêu cầu; không ghi trực tiếp vào collection/bảng của domain khác; tránh refactor ngoài phạm vi.
- **Reliability**: Tránh \`.forEach(async ...)\` trong consumer/batch; giải phóng distributed lock trong \`finally\`; dùng atomic update cho bộ đếm/tồn kho/số dư; xác thực HMAC timing-safe + idempotency cho webhook; đặt route tĩnh trước route động \`:id\`; truy vấn đọc chỉ lấy trường cần thiết (projection / \`.lean()\`), tránh full-scan & N+1; giữ strict typing (không thêm \`any\`).
</important>

<important if="editing or auditing frontend UI components, stylesheets, or public SSR pages">
- Thiết kế Responsive Mobile-First, không tràn ngang, đủ 5 trạng thái UI (\`Empty\`, \`Loading\`, \`Success\`, \`Error\`, \`Disabled\`), giữ \`CLS < 0.1\`, tương phản WCAG 2.1 AA (\`>= 4.5:1\`).
- Không gắn \`Set-Cookie\` trên response SSR public của khách vãng lai làm CDN bypass cache; tránh getter tạo mảng/object mới trong template.
</important>

## 3. Verification, Memory & Session Hygiene
<important if="about to claim completion, commit, push, or hand off changes">
- Giữ quyền kiểm soát Git cho người dùng: chỉ \`git commit\` / \`git push\` khi có xác nhận rõ ràng.
- Chạy build, typecheck, lint và test thực tế **sau lần chỉnh sửa cuối cùng** rồi báo cáo kèm bằng chứng output thật.
- **Phân vai 3 pha**: Khảo sát $\\ge 2$ repo → giao subagent read-only (\`systems-architect\`); triển khai đơn luồng; thay đổi lớn/trọng yếu ($\\ge 2$ repo, $\\ge 5$ file, $\\ge 150$ dòng diff, hoặc Auth/Payment/Inventory/Order/Schema) → chạy fresh-context \`code-reviewer\`.
</important>

- **Phân tách bộ nhớ**: Dùng \`MEMORY.md\` cho trí nhớ cá nhân cục bộ theo phiên IDE (không commit Git); dùng \`.agents/library/\` (qua \`/learn\`) cho bài học đã kiểm chứng dùng chung cả team (commit Git).
- **Vệ sinh phiên (Context Hygiene)**: Giữ phiên gọn dưới **272K tokens** (tránh bậc giá 2x long-context cliff của GPT-6.3 Astra), \`/compact\` quanh ~50% ngữ cảnh (Claude 5.6) và \`/clear\` khi chuyển sang ticket độc lập mới.

## 4. Skill Router (\`${rolesLabel}\`)

| Tình huống cần xử lý | Skill tương ứng (\`.agents/skills/<name>/SKILL.md\`) |
| :--- | :--- |
${routerTable}
| Workspace có \`.codegraph/\` | Ưu tiên \`codegraph_explore\` / \`codegraph impact\` trước khi grep rộng |

_Tài liệu tham khảo mở rộng (đọc On-Demand): \`.agents/rules/\`, \`.agents/skills/README.md\`, \`.agents/artifacts/anti-patterns.md\`, \`.agents/library/\`._
`;
}

/**
 * Biên dịch `CLAUDE.md` mỏng (<= 40 dòng) tối ưu cho Claude 5.6 (Opus 5.6 / Sonnet 5.6 / Haiku 5.5).
 */
export function compileClaudeAdapterMd(roleSelection, preset, workspaceRootPosix) {
  const rolesLabel = roleSelection.roles.join(', ');
  const handoffList = roleSelection.handoffArtifacts.length > 0
    ? roleSelection.handoffArtifacts.join(' | ')
    : '<TICKET-ID>-{prd,design-spec,plan,handoff,qa-report,release-runbook}.md';

  return `# CLAUDE.md — Claude Code Thin Adapter (v${KIT_VERSION})

<workspace_context>
  <language>Tiếng Việt (súc tích, kỹ thuật, có file:// links)</language>
  <active_roles>${rolesLabel}</active_roles>
  <model_preset>${preset.id} (${preset.claudeModel || preset.defaultAgentModel})</model_preset>
  <handoff_artifacts>${handoffList}</handoff_artifacts>
</workspace_context>

<canonical_ssot>
- Core Contract: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md)
- Workspace Profile (Auto-Scanned): [workspace-profile.md](file://${workspaceRootPosix}/.agents/workspace/workspace-profile.md)
- Scoped Rules: \`.claude/rules/*.md\` & \`.agents/rules/\`
- Anti-patterns & Skills: [anti-patterns.md](file://${workspaceRootPosix}/.agents/artifacts/anti-patterns.md), [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
</canonical_ssot>

<execution_rules>
1. First-Run Discovery: Nếu chưa có \`.agents/workspace/workspace-profile.md\`, mở popup \`AskUserQuestion\` xin quyền quét workspace (\`workspace-onboarding\`) trước khi giả định stack/version.
2. Gate 0: Khi thiếu thông tin hoặc còn quyết định mở, mở popup \`AskUserQuestion\` (đặt lựa chọn Recommended đầu tiên) theo \`grill-me\` để chốt phương án & kế hoạch trước khi sửa code.
3. Memory & Hygiene: Dùng \`MEMORY.md\` cho ghi chú cá nhân cục bộ; ghi bài học dùng chung team vào \`.agents/library/\`; chạy \`/compact\` quanh ~50% context và \`/clear\` giữa các ticket.
4. Verification: Chỉ commit/push khi người dùng xác nhận; chạy build/lint/test thực tế sau lần sửa cuối trước khi báo hoàn thành.
</execution_rules>
`;
}

/**
 * Biên dịch `GEMINI.md` mỏng (<= 40 dòng) tối ưu cho Antigravity (Gemini 4 Neon / Carbon / Helium).
 */
export function compileGeminiAdapterMd(roleSelection, preset, workspaceRootPosix) {
  const rolesLabel = roleSelection.roles.join(', ');
  return `# GEMINI.md — Gemini Antigravity Thin Adapter (v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\` (${preset.geminiModel || preset.defaultAgentModel})_

Adapter mỏng cho **Google Antigravity (Gemini 4 Neon / Carbon / Helium / Orchestrator)** — toàn bộ quy chuẩn nằm tại Canonical SSOT.

## 1. Giao Tiếp, Quét Lần Đầu & Phỏng Vấn Ngược (Gate 0)
- **Ngôn ngữ**: Tiếng Việt, trực diện, kỹ thuật, gắn link \`file:///...\`.
- **First-Run Discovery**: Nếu chưa có \`.agents/workspace/workspace-profile.md\`, mở popup \`ask_question\` xin quyền quét workspace (\`workspace-onboarding\`) để nạp repos, packages, versions và scripts.
- **Gate 0**: Khi thiếu ngữ cảnh hoặc còn quyết định mở, mở popup \`ask_question\` đặt phương án \`(Recommended)\` đầu tiên (\`grill-me\`) để chốt rõ phương án & kế hoạch trước khi sửa code ([spec-driven-development.md](file://${workspaceRootPosix}/.agents/rules/spec-driven-development.md)).

## 2. Nguồn Sự Thật Duy Nhất (Canonical SSOT — Harness² c1..c8)
- Hợp đồng vận hành cốt lõi: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md)
- Hồ sơ dự án (auto-scanned): [workspace-profile.md](file://${workspaceRootPosix}/.agents/workspace/workspace-profile.md)
- Quy tắc kỹ thuật & Kiến trúc (On-Demand): [engineering-rules.md](file://${workspaceRootPosix}/.agents/rules/engineering-rules.md), [architecture-reliability.md](file://${workspaceRootPosix}/.agents/rules/architecture-reliability.md)
- Quy trình Git & Review: [git-workflow.md](file://${workspaceRootPosix}/.agents/rules/git-workflow.md), [code-review.md](file://${workspaceRootPosix}/.agents/rules/code-review.md)
- Danh mục Anti-patterns & Skills: [anti-patterns.md](file://${workspaceRootPosix}/.agents/artifacts/anti-patterns.md), [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
`;
}
