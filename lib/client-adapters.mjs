import fs from 'node:fs';
import path from 'node:path';
import { KIT_VERSION, TEMPLATES_DIR } from './constants.mjs';
import { walkFiles } from './fs-utils.mjs';
import { isAgentAssetIncluded } from './profile-composer.mjs';

/**
 * Tạo danh sách file cấu hình cho VS Code (GitHub Copilot Instructions + Extensions khuyến nghị).
 */
export function buildVscodeAdapterFiles(roleSelection, preset) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(', ');
  const handoff = roleSelection.handoffArtifacts.length > 0
    ? roleSelection.handoffArtifacts.join('; ')
    : 'IO-XXXX-{prd,design-spec,plan,handoff,qa-report,release-runbook}.md';

  const copilotMain = `# Cnow Workspace Instructions (VS Code / GitHub Copilot)

- **Kit Version**: \`cnow-ai-kit v${KIT_VERSION}\`
- **Vai trò đang kích hoạt**: \`${rolesLabel}\`
- **Model Preset**: \`${preset.id}\`
- **Ngôn ngữ phản hồi**: Tiếng Việt (ngắn gọn, kỹ thuật).
- **Chuẩn bàn giao liên phòng ban**: ${handoff}

## Nguồn quy chuẩn bắt buộc
Đọc và tuân thủ Canonical SSOT tại \`AGENTS.md\` cùng các rules trong \`.agents/rules/\` và skills trong \`.agents/skills/\`:
- Quy tắc kỹ thuật: \`.agents/rules/cnow-engineering-rules.md\`
- Kiến trúc & Độ tin cậy: \`.agents/rules/cnow-architecture-reliability-rules.md\`
- Quy trình Git (\`pico\` / \`nk\` / \`main\`): \`.agents/rules/cnow-git-workflow-rules.md\`
- Code Review 5 chiều: \`.agents/rules/code-review.md\`

## Quy tắc phản xạ cốt lõi
0. **Gate 0 — Bắt buộc Phỏng vấn ngược**: Khi yêu cầu thiếu thông tin hoặc có nhiều phương án, DỪNG LẠI hỏi ngược (kèm phương án khuyến nghị) để chốt rõ phương án và kế hoạch trước khi sửa code; cấm tự suy diễn.
1. Tuyệt đối không ghi DB chéo domain giữa các microservices \`ecom-*\`; dùng RabbitMQ hoặc REST API.
2. Truy vấn đọc Mongoose bắt buộc \`.lean()\`; lọc thời gian BSON dùng \`Number(ts)\`; regex tìm kiếm neo \`^\`.
3. Mọi Redis lock (\`SET NX PX\`) phải giải phóng trong \`finally\`; cấm dùng kiểu \`any\` trong TypeScript mới.
4. Comment code mặc định im lặng, khi cần viết 100% Tiếng Việt giải thích *Why*; Commit message 100% Tiếng Anh.
5. Không tự động commit/push khi người dùng chưa xác nhận; luôn chạy build/test xác thực trước khi kết thúc.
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
      destRel: '.github/instructions/cnow-backend-ts.instructions.md',
      content: `---
applyTo: "**/*.ts"
---
# Cnow TypeScript & NestJS/Angular Guardrails
- Không dùng \`any\`; định nghĩa Interface/DTO chặt với \`class-validator\`.
- 100% truy vấn đọc Mongoose dùng \`.lean()\`; lọc ngày dùng \`Number(val)\`, cấm \`new Date()\` trong \`$match\`.
- Endpoint Admin bắt buộc \`AdminAuthGuard\` + \`@Feature\` + \`@Restrict([Perm.*])\`.
- Giữ phạm vi sửa đổi tối thiểu (Minimal File Footprint), không tự ý tách nhỏ service khi không được yêu cầu.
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
      destRel: '.github/instructions/cnow-frontend-ui.instructions.md',
      content: `---
applyTo: "**/*.{tsx,jsx,html,scss,css}"
---
# Cnow Frontend & UI/UX Guardrails
- Admin Portal (\`ecom-admin\`): Angular 19 + Ng-Zorro 18 + Tailwind (Drawer Form 720px, Table Sticky Action).
- Storefront (\`cnow-web\`, Pico, Nguyễn Kim): Mobile-First, bảo đảm WCAG 2.1 AA (tương phản >= 4.5:1, tap target >= 44px), chống CLS và tràn ngang.
- Đủ 5 trạng thái UI: Default, Empty, Loading, Error, Permission Denied.
`,
    });
  }

  return files;
}

/**
 * Merge danh sách VS Code extensions khuyến nghị vào `.vscode/extensions.json` mà không xóa extension sẵn có.
 */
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

/**
 * Tạo danh sách file cấu hình cho Cursor (`CURSOR.md` + `.cursor/rules/*.mdc`).
 */
export function buildCursorAdapterFiles(roleSelection, preset, workspaceRootPosix) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(', ');

  files.push({
    destRel: 'CURSOR.md',
    content: `# CURSOR.md — Cursor Adapter (Cnow AI Kit v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\`_

- Ngôn ngữ phản hồi: Tiếng Việt (kỹ thuật, ngắn gọn).
- Nguồn sự thật duy nhất (SSOT): [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md) và \`.agents/rules/\`.
- Các rule luôn bật đã được đồng bộ tự động vào \`.cursor/rules/cnow-core.mdc\`.
`,
  });

  files.push({
    destRel: '.cursor/rules/cnow-core.mdc',
    content: `---
description: "Cnow Core Governance & Role Rules (${rolesLabel})"
alwaysApply: true
---
# Cnow Core Rules (${rolesLabel})
- **Gate 0 — Phỏng vấn ngược**: Khi thiếu thông tin hoặc có nhiều lựa chọn thiết kế, bắt buộc hỏi ngược kèm phương án khuyến nghị để chốt phương án & kế hoạch trước khi thực thi; cấm tự suy diễn.
- Luôn tuân thủ \`AGENTS.md\`, \`.agents/rules/cnow-spec-driven-development.md\`, \`.agents/rules/cnow-engineering-rules.md\`, \`.agents/rules/cnow-architecture-reliability-rules.md\` và \`.agents/rules/code-review.md\`.
- Cấm ghi DB chéo domain; đọc Mongoose bắt buộc \`.lean()\`; thời gian BSON dùng \`Number\`; cấm \`any\`.
- Không tự ý commit/push; luôn xác thực build/test trước khi báo hoàn thành.
`,
  });

  return files;
}

/**
 * Xuất gói kiến thức nén gọn cho Web/Desktop App (Claude Projects, Gemini Gems, Custom GPTs)
 * để BA/QC/UIUX kéo thả trực tiếp mà không cần IDE hay CLI.
 */
export function buildAppBundleFiles(roleSelection, preset) {
  const bundleDir = `cnow-knowledge-${roleSelection.roleSlug}-v${KIT_VERSION}`;
  const rolesLabel = roleSelection.roles.join(', ');
  const files = [];

  files.push({
    destRel: `${bundleDir}/README-UPLOAD.md`,
    content: `# Hướng dẫn nạp vào Claude App / Gemini Gems (${rolesLabel})

1. Mở **Claude Projects** (claude.ai / Claude Desktop) hoặc **Google Gemini Gems**.
2. Dán nội dung file \`00-PROJECT-INSTRUCTIONS.md\` vào ô **Custom Instructions / System Prompt**.
3. Upload các file \`01-CNOW-RULES-BUNDLE.md\`, \`02-CNOW-SKILLS-BUNDLE.md\`, \`03-CNOW-ARTIFACTS-TEMPLATES.md\` vào mục **Project Knowledge**.
4. Bắt đầu làm việc theo chuẩn chung Cnow (đầu ra chuẩn mã Jira \`IO-XXXX\`).
`,
  });

  files.push({
    destRel: `${bundleDir}/00-PROJECT-INSTRUCTIONS.md`,
    content: `# System Instructions — Cnow AI Assistant (${rolesLabel})

Bạn là chuyên gia **${roleSelection.roleDetails.map((r) => r.name).join(' & ')}** của hệ sinh thái đa thương hiệu **Cnow (Pico & Nguyễn Kim — 20 Repositories)**.
- **Ngôn ngữ phản hồi**: 100% Tiếng Việt, rõ ràng, có cấu trúc bảng/checklist dễ hành động.
- **Model khuyến nghị**: \`${preset.label}\`.
- **Quy chuẩn bắt buộc**: Luôn đối chiếu tài liệu Rules, Skills và Artifact Templates được đính kèm trong Project Knowledge trước khi trả lời.
- **Gate 0 — Phỏng vấn ngược**: Nếu yêu cầu của người dùng còn thiếu thông tin (thương hiệu Pico/NK, quyền hạn, edge cases, dữ liệu cũ hoặc lựa chọn giải pháp), BẮT BUỘC đặt câu hỏi ngược (kèm phương án khuyến nghị) để chốt rõ phương án & kế hoạch đầy đủ trước khi xuất tài liệu cuối cùng.
- **Chuẩn bàn giao liên phòng ban**: Mọi tài liệu xuất ra phải gắn mã Jira \`IO-XXXX\` và tuân thủ đúng cấu trúc template trong \`03-CNOW-ARTIFACTS-TEMPLATES.md\`.
`,
  });

  // Gộp Rules thuộc vai trò
  const ruleFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'rules'), TEMPLATES_DIR)
    .filter((f) => isAgentAssetIncluded(f.relPath, roleSelection))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const rulesBundle = ruleFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/01-CNOW-RULES-BUNDLE.md`,
    content: `# Cnow Rules Bundle (${rolesLabel})\n\n${rulesBundle}\n`,
  });

  // Gộp Skills thuộc vai trò (chỉ lấy SKILL.md chính để giữ gọn dung lượng upload app)
  const skillFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'skills'), TEMPLATES_DIR)
    .filter((f) => f.relPath.endsWith('/SKILL.md') && isAgentAssetIncluded(f.relPath, roleSelection))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const skillsBundle = skillFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/02-CNOW-SKILLS-BUNDLE.md`,
    content: `# Cnow Skills Bundle (${rolesLabel} — ${skillFiles.length} skills)\n\n${skillsBundle}\n`,
  });

  // Gộp Artifact Templates thuộc vai trò (loại bỏ cnow-antifacts.md quá lớn khỏi bundle template nhẹ)
  const artifactFiles = walkFiles(path.join(TEMPLATES_DIR, '.agents', 'artifacts'), TEMPLATES_DIR)
    .filter(
      (f) =>
        !f.relPath.endsWith('cnow-antifacts.md') &&
        isAgentAssetIncluded(f.relPath, roleSelection),
    )
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const artifactsBundle = artifactFiles
    .map((f) => `<!-- SOURCE: ${f.relPath} -->\n` + fs.readFileSync(f.fullPath, 'utf8').trim())
    .join('\n\n---\n\n');

  files.push({
    destRel: `${bundleDir}/03-CNOW-ARTIFACTS-TEMPLATES.md`,
    content: `# Cnow Standardized Artifact Templates (${rolesLabel})\n\n${artifactsBundle}\n`,
  });

  return { bundleDir, files };
}
