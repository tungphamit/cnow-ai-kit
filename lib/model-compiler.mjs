import fs from 'node:fs';
import { KIT_VERSION, MODELS_PRESETS_PATH } from './constants.mjs';

export function loadModelPresets() {
  const raw = JSON.parse(fs.readFileSync(MODELS_PRESETS_PATH, 'utf8'));
  return raw;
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

/**
 * Xác định giá trị trường `model:` cho một subagent cụ thể theo preset & vendor (`claude` | `gemini`).
 */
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

/**
 * Cập nhật trường `model:` trong YAML frontmatter của file subagent `.md`.
 */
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
 * Biên dịch `CLAUDE.md` mỏng (<= 40 dòng) tối ưu cấu trúc XML & concise cho Anthropic Claude Code.
 */
export function compileClaudeAdapterMd(roleSelection, preset, workspaceRootPosix) {
  const rolesLabel = roleSelection.roles.join(', ');
  const handoffList = roleSelection.handoffArtifacts.length > 0
    ? roleSelection.handoffArtifacts.join(' | ')
    : 'IO-XXXX-{prd,design-spec,plan,handoff,qa-report,release-runbook}.md';

  return `# CLAUDE.md — Claude Code Adapter (Cnow AI Kit v${KIT_VERSION})

<cnow_context>
  <language>Tiếng Việt (súc tích, kỹ thuật, có file:// links)</language>
  <active_roles>${rolesLabel}</active_roles>
  <model_preset>${preset.id} (${preset.claudeModel || preset.defaultAgentModel})</model_preset>
  <handoff_artifacts>${handoffList}</handoff_artifacts>
</cnow_context>

<canonical_ssot>
- Core Contract: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md)
- Governance SSOT: [cnow-governance-ssot.md](file://${workspaceRootPosix}/.agents/rules/cnow-governance-ssot.md)
- Engineering Rules: [cnow-engineering-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-engineering-rules.md)
- Architecture & Reliability: [cnow-architecture-reliability-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-architecture-reliability-rules.md)
- Git Workflow (pico/nk/main): [cnow-git-workflow-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-git-workflow-rules.md)
- Anti-patterns: [cnow-antifacts.md](file://${workspaceRootPosix}/.agents/artifacts/cnow-antifacts.md)
- Skills Catalog: [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
</canonical_ssot>

<execution_rules>
1. Gate 0 (Phỏng vấn ngược): Khi thiếu thông tin hoặc có nhiều phương án, BẮT BUỘC hỏi ngược (\`grill-me\`/\`grilling\`) kèm lựa chọn khuyến nghị để chốt phương án & kế hoạch trước khi làm; cấm tự suy diễn.
2. Tuân thủ SDD ([cnow-spec-driven-development.md](file://${workspaceRootPosix}/.agents/rules/cnow-spec-driven-development.md)), nạp skill trong \`.claude/skills/\` và gọi subagent đúng vai trò trong \`.claude/agents/\`.
3. Không tự ý commit/push; chạy build/test xác thực và xuất Artifact chuẩn Jira \`IO-XXXX\` trong \`docs/specs/IO-XXXX/\`.
</execution_rules>
`;
}

/**
 * Biên dịch `GEMINI.md` mỏng (<= 40 dòng) tối ưu Harness² c1..c8 & file:// links cho Gemini Antigravity.
 */
export function compileGeminiAdapterMd(roleSelection, preset, workspaceRootPosix) {
  const rolesLabel = roleSelection.roles.join(', ');
  return `# GEMINI.md — Gemini Antigravity Adapter (Cnow AI Kit v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\` (${preset.geminiModel || preset.defaultAgentModel})_

File này là adapter mỏng cho **Google Gemini / Antigravity** trong hệ sinh thái Cnow (Pico & Nguyễn Kim). Toàn bộ quy tắc nằm tại Canonical SSOT để chống rule drift.

## 1. Ngôn ngữ & Quy trình SDD (Gate 0 Phỏng Vấn Ngược)
- **Ngôn ngữ**: 100% Tiếng Việt, ngắn gọn, đậm tính kỹ thuật, dùng markdown GitHub kèm link \`file:///...\`.
- **Bắt buộc Phỏng vấn ngược (Gate 0)**: Khi thiếu ngữ cảnh hoặc còn nhiều phương án, BẮT BUỘC hỏi ngược (\`grill-me\`/\`grilling\`) kèm phương án khuyến nghị để chốt phương án & kế hoạch trước khi triển khai ([cnow-spec-driven-development.md](file://${workspaceRootPosix}/.agents/rules/cnow-spec-driven-development.md)).
- **Chuẩn SDD 6 Gates**: Xuất đúng Artifact \`docs/specs/IO-XXXX/IO-XXXX-*.md\` theo vai trò \`${rolesLabel}\`.

## 2. Nguồn Sự Thật Duy Nhất (Canonical SSOT — Harness² c1..c8)
- Hợp đồng vận hành cốt lõi: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md)
- Chính sách SSOT & Context Budget: [cnow-governance-ssot.md](file://${workspaceRootPosix}/.agents/rules/cnow-governance-ssot.md)
- Quy tắc kỹ thuật & Package: [cnow-engineering-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-engineering-rules.md)
- Kiến trúc & Độ tin cậy: [cnow-architecture-reliability-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-architecture-reliability-rules.md)
- Quy trình Git (\`pico\` / \`nk\` / \`main\`): [cnow-git-workflow-rules.md](file://${workspaceRootPosix}/.agents/rules/cnow-git-workflow-rules.md)
- Danh mục Anti-patterns: [cnow-antifacts.md](file://${workspaceRootPosix}/.agents/artifacts/cnow-antifacts.md)
- Danh mục Skills: [skills/README.md](file://${workspaceRootPosix}/.agents/skills/README.md)
`;
}
