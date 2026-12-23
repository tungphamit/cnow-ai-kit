import fs from 'node:fs';
import path from 'node:path';
import { KIT_NAME, KIT_VERSION, TEMPLATES_DIR } from './constants.mjs';
import { walkFiles } from './fs-utils.mjs';
import { isAgentAssetIncluded } from './profile-composer.mjs';

export function buildVscodeAdapterFiles(roleSelection, preset) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(', ');
  const handoff = roleSelection.handoffArtifacts.length > 0
    ? roleSelection.handoffArtifacts.join('; ')
    : '<TICKET-ID>-{prd,design-spec,plan,handoff,qa-report,release-runbook}.md';

  const copilotMain = `# Global AI Workspace Instructions (VS Code / GitHub Copilot)

- **Kit Version**: \`${KIT_NAME} v${KIT_VERSION}\` (Project-Agnostic Global Core)
- **Vai trò đang kích hoạt**: \`${rolesLabel}\`
- **Model Preset**: \`${preset.id}\`
- **Ngôn ngữ phản hồi**: Tiếng Việt (ngắn gọn, kỹ thuật).
- **Chuẩn bàn giao**: ${handoff}

## Nguồn quy chuẩn bắt buộc
Đọc \`AGENTS.md\`, hồ sơ dự án \`.agents/workspace/workspace-profile.md\` (xin quyền quét nếu chưa có) và các quy tắc tại \`.agents/rules/\`:
- Quy tắc kỹ thuật: \`.agents/rules/engineering-rules.md\`
- Kiến trúc & Độ tin cậy: \`.agents/rules/architecture-reliability.md\`
- Quy trình Git: \`.agents/rules/git-workflow.md\`
- Code Review 5 chiều: \`.agents/rules/code-review.md\`

## Quy tắc cốt lõi
0. **First-Run Discovery & Gate 0 (Phỏng vấn ngược)**: Nếu chưa có \`.agents/workspace/workspace-profile.md\`, xin quyền quét workspace trước. Khi yêu cầu còn thiếu thông tin hoặc quyết định mở, BẮT BUỘC phỏng vấn ngược (kèm phương án khuyến nghị) để chốt rõ phương án & kế hoạch đầy đủ trước khi viết code.
1. Zero Cross-Domain DB Write; Minimal File Footprint (không tự ý tách file ngoài yêu cầu).
2. Đọc DB nhẹ (projection / \`.lean()\`), diệt N+1 query, tránh full scan, dùng đúng kiểu dữ liệu thời gian/ID.
3. Cấm \`.forEach(async ...)\`; distributed lock luôn release trong \`finally\`; strict typing (cấm \`any\` mới).
4. Không tự ý \`git commit\` / \`git push\`; luôn chạy build, typecheck, lint và test thực tế trước khi báo hoàn thành.
`;

  files.push({
    destRel: '.github/copilot-instructions.md',
    content: copilotMain,
  });

  if (
    roleSelection.includeAll ||
    roleSelection.roles.includes('developer') ||
    roleSelection.roles.includes('techlead')
  ) {
    files.push({
      destRel: '.github/instructions/backend-ts.instructions.md',
      content: `---
applyTo: "**/*.{ts,js,mjs,py,go,rs,java,php}"
---
# Global Backend & API Guardrails
- Đọc \`.agents/workspace/workspace-profile.md\` để tuân thủ đúng stack/version và lệnh kiểm chứng của dự án.
- Không dùng \`any\` mới; validate chặt input/DTO; đặt route tĩnh trước route động \`:id\`.
- Cấm \`.forEach(async ...)\` trong consumer; dùng atomic update cho bộ đếm/số dư; distributed lock luôn release trong \`finally\`.
- Giữ phạm vi sửa đổi tối thiểu (Minimal File Footprint).
`,
    });
  }

  if (
    roleSelection.includeAll ||
    roleSelection.roles.includes('uiux') ||
    roleSelection.roles.includes('developer') ||
    roleSelection.roles.includes('qc')
  ) {
    files.push({
      destRel: '.github/instructions/frontend-ui.instructions.md',
      content: `---
applyTo: "**/*.{tsx,jsx,vue,svelte,html,scss,css}"
---
# Global Frontend & UI/UX Guardrails
- Mobile-First Responsive, WCAG 2.1 AA (tương phản >= 4.5:1, tap target >= 44px), chống CLS (< 0.1) và tràn ngang.
- Không gắn \`Set-Cookie\` trên response SSR public của khách vãng lai làm CDN BYPASS cache; tránh getter tạo mảng/object mới trong template.
- Đảm bảo đủ 5 trạng thái UI: Empty, Loading, Success, Error, Disabled.
`,
    });
  }

  return files;
}

export function mergeVscodeExtensions(targetDir, options = {}) {
  const { dryRun = false } = options;
  const extPath = path.join(targetDir, '.vscode', 'extensions.json');
  const recommended = [
    'anthropic.claude-code',
    'github.copilot',
    'github.copilot-chat',
    'dbaeumer.vscode-eslint',
    'esbenp.prettier-vscode',
    'eamodio.gitlens',
  ];

  let existing = {};
  if (fs.existsSync(extPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(extPath, 'utf8'));
    } catch {
      existing = {};
    }
  }

  const currentList = Array.isArray(existing.recommendations) ? existing.recommendations : [];
  const mergedList = [...new Set([...currentList, ...recommended])];
  const merged = { ...existing, recommendations: mergedList };

  if (!dryRun) {
    fs.mkdirSync(path.dirname(extPath), { recursive: true });
    fs.writeFileSync(extPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  }
  return '.vscode/extensions.json';
}

export function buildCursorAdapterFiles(roleSelection, preset, workspaceRootPosix) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(', ');

  files.push({
    destRel: 'CURSOR.md',
    content: `# CURSOR.md — Cursor Thin Adapter (v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\`_

- Ngôn ngữ phản hồi: Tiếng Việt (kỹ thuật, ngắn gọn).
- Nguồn sự thật duy nhất (SSOT): [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md), \`.agents/workspace/workspace-profile.md\` và \`.agents/rules/\`.
- Các rule luôn bật đã được đồng bộ tự động vào \`.cursor/rules/global-core.mdc\`.
`,
  });

  files.push({
    destRel: '.cursor/rules/global-core.mdc',
    content: `---
description: "Global Engineering Governance & Role Rules (${rolesLabel})"
alwaysApply: true
---
# Global Core Rules (${rolesLabel})
- **First-Run Discovery**: Kiểm tra \`.agents/workspace/workspace-profile.md\`; nếu chưa có thì xin quyền quét workspace trước khi giả định stack/version.
- **Gate 0 — Phỏng vấn ngược**: Khi thiếu thông tin hoặc còn quyết định mở, bắt buộc hỏi ngược kèm phương án khuyến nghị để chốt rõ phương án & kế hoạch đầy đủ trước khi code; cấm tự suy diễn.
- Luôn tuân thủ \`AGENTS.md\`, \`.agents/rules/spec-driven-development.md\`, \`.agents/rules/engineering-rules.md\`, \`.agents/rules/architecture-reliability.md\` và \`.agents/rules/code-review.md\`.
- Không tự ý commit/push; luôn xác thực build/lint/test thực tế trước khi báo hoàn thành.
`,
  });

  return files;
}

export function buildAppBundleFiles(roleSelection, preset) {
  const bundleDir = `ai-knowledge-${roleSelection.roleSlug}-v${KIT_VERSION}`;
  const rolesLabel = roleSelection.roles.join(', ');
  const files = [];

  files.push({
    destRel: `${bundleDir}/README-UPLOAD.md`,
    content: `# Hướng dẫn nạp vào Claude App / Gemini Gems (${rolesLabel})

1. Mở **Claude Projects** (claude.ai / Claude Desktop) hoặc **Google Gemini Gems**.
2. Dán nội dung file \`00-PROJECT-INSTRUCTIONS.md\` vào ô **Custom Instructions / System Prompt**.
3. Upload các file \`01-RULES-BUNDLE.md\`, \`02-SKILLS-BUNDLE.md\`, \`03-ARTIFACTS-TEMPLATES.md\` vào mục **Project Knowledge**.
4. Khi bắt đầu với dự án mới, chia sẻ bối cảnh dự án (hoặc đính kèm \`.agents/workspace/workspace-profile.md\`) để AI làm việc sát thực tế.
`,
  });

  files.push({
    destRel: `${bundleDir}/00-PROJECT-INSTRUCTIONS.md`,
    content: `# System Instructions — Global IT AI Assistant (${rolesLabel})

Bạn là chuyên gia **${roleSelection.roleDetails.map((r) => r.name).join(' & ')}** vận hành theo chuẩn Spec-Driven Development & Harness².
- **Ngôn ngữ phản hồi**: 100% Tiếng Việt, rõ ràng, có cấu trúc bảng/checklist dễ hành động.
- **Model khuyến nghị**: \`${preset.label}\`.
- **Gate 0 — Phỏng vấn ngược bắt buộc**: Nếu yêu cầu còn thiếu thông tin (phạm vi, stack dự án, quyền hạn, edge cases, dữ liệu cũ hoặc đánh đổi phương án), BẮT BUỘC đặt câu hỏi ngược (kèm phương án khuyến nghị) để chốt rõ phương án & kế hoạch đầy đủ trước khi xuất tài liệu cuối cùng.
- **Chuẩn bàn giao liên phòng ban**: Mọi tài liệu xuất ra tuân thủ đúng cấu trúc template trong \`03-ARTIFACTS-TEMPLATES.md\`.
`,
  });

  const ruleFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'rules'), TEMPLATES_DIR)
    .filter((f) => isAgentAssetIncluded(f.relPath, roleSelection))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const rulesBundle = ruleFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/01-RULES-BUNDLE.md`,
    content: `# Global Rules Bundle (${rolesLabel})\n\n${rulesBundle}\n`,
  });

  const skillFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'skills'), TEMPLATES_DIR)
    .filter((f) => f.relPath.endsWith('/SKILL.md') && isAgentAssetIncluded(f.relPath, roleSelection))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const skillsBundle = skillFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/02-SKILLS-BUNDLE.md`,
    content: `# Global Skills Bundle (${rolesLabel} — ${skillFiles.length} skills)\n\n${skillsBundle}\n`,
  });

  const artifactFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'artifacts'), TEMPLATES_DIR)
    .filter(
      (f) =>
        !f.relPath.endsWith('anti-patterns.md') &&
        isAgentAssetIncluded(f.relPath, roleSelection),
    )
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const artifactsBundle = artifactFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/03-ARTIFACTS-TEMPLATES.md`,
    content: `# Standardized Artifact Templates (${rolesLabel})\n\n${artifactsBundle}\n`,
  });

  return { bundleDir, files };
}
