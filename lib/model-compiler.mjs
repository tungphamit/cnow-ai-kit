import fs from 'node:fs';
import { KIT_VERSION, MODELS_PRESETS_PATH } from './constants.mjs';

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
  return preset.defaultAgentModel || 'inherit';
}

export function applyModelToAgentFrontmatter(markdown, modelName) {
  if (!modelName) return markdown;
  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return markdown;

  const frontmatter = fmMatch[1];
  let updatedFm;
  if (/^model:\s*.*$/m.test(frontmatter)) {
    updatedFm = frontmatter.replace(/^model:\s*.*$/m, `model: ${modelName}`);
  } else {
    updatedFm = `${frontmatter}\nmodel: ${modelName}`;
  }

  return markdown.replace(fmMatch[0], `---\n${updatedFm}\n---`);
}

/**
 * Biên dịch `CLAUDE.md` mỏng (<= 40 dòng) tối ưu cho Anthropic Claude Code (Project-Agnostic).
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
- Governance SSOT: [governance-ssot.md](file://${workspaceRootPosix}/.agents/rules/governance-ssot.md)
- Engineering Rules: [engineering-rules.md](file://${workspaceRootPosix}/.agents/rules/engineering-rules.md)
- Architecture & Reliability: [architecture-reliability.md](file://${workspaceRootPosix}/.agents/rules/architecture-reliability.md)
- Git Workflow: [git-workflow.md](file://${workspaceRootPosix}/.agents/rules/git-workflow.md)
- Anti-patterns: [anti-patterns.md](file://${workspaceRootPosix}/.agents/artifacts/anti-patterns.md)
- Skills Catalog: [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
</canonical_ssot>

<execution_rules>
1. First-Run Discovery: Nếu chưa có \`.agents/workspace/workspace-profile.md\`, mở popup \`AskUserQuestion\` xin quyền quét workspace (\`workspace-onboarding\`) trước khi giả định stack/version.
2. Gate 0 (Phỏng vấn ngược): Khi thiếu thông tin hoặc còn quyết định mở, BẮT BUỘC mở popup \`AskUserQuestion\` (kèm lựa chọn Recommended) theo \`grilling\` để chốt phương án & kế hoạch đầy đủ trước khi code.
3. Tuân thủ SDD ([spec-driven-development.md](file://${workspaceRootPosix}/.agents/rules/spec-driven-development.md)); không tự ý commit/push; luôn xác thực build/lint/test thật trước khi báo xong.
</execution_rules>
`;
}

/**
 * Biên dịch `GEMINI.md` mỏng (<= 40 dòng) tối ưu Harness² c1..c8 & popup ask_question cho Antigravity.
 */
export function compileGeminiAdapterMd(roleSelection, preset, workspaceRootPosix) {
  const rolesLabel = roleSelection.roles.join(', ');
  return `# GEMINI.md — Gemini Antigravity Thin Adapter (v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\` (${preset.geminiModel || preset.defaultAgentModel})_

Adapter mỏng cho **Google Gemini / Antigravity** (100% Project-Agnostic). Toàn bộ quy chuẩn nằm tại Canonical SSOT.

## 1. Giao Tiếp, Quét Lần Đầu & Phỏng Vấn Ngược (Gate 0)
- **Ngôn ngữ**: Tiếng Việt, ngắn gọn, kỹ thuật, luôn gắn link \`file:///...\`.
- **First-Run Workspace Discovery**: Nếu chưa có \`.agents/workspace/workspace-profile.md\`, gọi popup \`ask_question\` xin quyền quét workspace (\`workspace-onboarding\`) để nạp repos/packages/versions/scripts.
- **Bắt buộc Phỏng vấn ngược (Gate 0)**: Khi thiếu ngữ cảnh hoặc còn quyết định mở, ưu tiên mở popup \`ask_question\` kèm lựa chọn \`(Recommended)\` đầu tiên (\`grilling\`) để chốt rõ phương án & kế hoạch triển khai đầy đủ trước khi code ([spec-driven-development.md](file://${workspaceRootPosix}/.agents/rules/spec-driven-development.md)).

## 2. Nguồn Sự Thật Duy Nhất (Canonical SSOT — Harness² c1..c8)
- Hợp đồng vận hành cốt lõi: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md)
- Hồ sơ dự án (auto-scanned): [workspace-profile.md](file://${workspaceRootPosix}/.agents/workspace/workspace-profile.md)
- Chính sách SSOT & Context Budget: [governance-ssot.md](file://${workspaceRootPosix}/.agents/rules/governance-ssot.md)
- Quy tắc kỹ thuật & Kiến trúc: [engineering-rules.md](file://${workspaceRootPosix}/.agents/rules/engineering-rules.md), [architecture-reliability.md](file://${workspaceRootPosix}/.agents/rules/architecture-reliability.md)
- Quy trình Git & Review: [git-workflow.md](file://${workspaceRootPosix}/.agents/rules/git-workflow.md), [code-review.md](file://${workspaceRootPosix}/.agents/rules/code-review.md)
- Danh mục Anti-patterns & Skills: [anti-patterns.md](file://${workspaceRootPosix}/.agents/artifacts/anti-patterns.md), [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
`;
}
