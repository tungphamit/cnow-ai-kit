import fs from "node:fs";
import path from "node:path";
import { KIT_NAME, KIT_VERSION, TEMPLATES_DIR } from "./constants.mjs";
import { walkFiles } from "./fs-utils.mjs";
import { composeRoleSelection, isAgentAssetIncluded } from "./profile-composer.mjs";

/**
 * Gộp nhiều glob thành 1 chuỗi brace-expansion hợp lệ (`{a,b}`) để vừa không rơi glob
 * vừa né bug mảng YAML nhiều phần tử trên Claude Code và Cursor.
 */
export function formatSingleGlobPattern(paths) {
  const clean = (Array.isArray(paths) ? paths : []).map((p) => String(p).trim()).filter(Boolean);
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0];
  return `{${clean.join(",")}}`;
}

/**
 * Tách YAML frontmatter (`trigger`, `description`, `paths`) và phần body từ file rule SSOT.
 */
export function parseRuleFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n*/);
  if (!match) {
    return {
      trigger: "model_decision",
      description: "",
      paths: [],
      body: markdown.trim(),
    };
  }
  const fm = match[1];
  const body = markdown.slice(match[0].length).trim();

  const triggerMatch = fm.match(/^trigger:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  const paths = [];
  const pathsBlock = fm.match(/^paths:\s*\r?\n((?:[ \t]+-[ \t]+.+\r?\n?)+)/m);
  if (pathsBlock) {
    for (const line of pathsBlock[1].split(/\r?\n/)) {
      const m = line.match(/^[ \t]+-[ \t]+(.+)$/);
      if (m) paths.push(m[1].trim().replace(/^["']|["']$/g, ""));
    }
  }

  return {
    trigger: triggerMatch ? triggerMatch[1].trim() : "model_decision",
    description: descMatch
      ? descMatch[1].trim().replace(/^["']|["']$/g, "")
      : "",
    paths,
    body,
  };
}

function loadIncludedSsotRules(roleSelection) {
  const rulesRoot = path.join(TEMPLATES_DIR, ".agents", "rules");
  if (!fs.existsSync(rulesRoot)) return [];
  return walkFiles(rulesRoot, TEMPLATES_DIR)
    .filter(
      (f) =>
        f.relPath.endsWith(".md") &&
        isAgentAssetIncluded(f.relPath, roleSelection),
    )
    .sort((a, b) => a.relPath.localeCompare(b.relPath))
    .map((f) => {
      const raw = fs.readFileSync(f.fullPath, "utf8");
      const parsed = parseRuleFrontmatter(raw);
      return {
        filename: path.basename(f.relPath),
        stem: path.basename(f.relPath, ".md"),
        relPath: f.relPath,
        ...parsed,
      };
    });
}

/**
 * Biên dịch Path-Scoped Rules chuẩn Claude Code (`.claude/rules/*.md`).
 * Dùng single-string `paths: "..."` thay vì mảng nhiều phần tử để tránh bug regression
 * âm thầm bỏ qua rule của Claude Code; bất biến lõi đã nằm trong AGENTS.md + CLAUDE.md.
 */
export function buildClaudeRuleFiles(roleSelection) {
  const files = [];
  for (const rule of loadIncludedSsotRules(roleSelection)) {
    if (rule.paths.length === 0) continue;
    const singleGlob = formatSingleGlobPattern(rule.paths);
    files.push({
      destRel: `.claude/rules/${rule.filename}`,
      content: `---\npaths: "${singleGlob}"\n---\n\n${rule.body}\n`,
    });
  }
  return files;
}

/**
 * Biên dịch adapter cho VS Code / GitHub Copilot từ 1 nguồn SSOT `.agents/rules/`.
 */
export function buildVscodeAdapterFiles(roleSelection, preset) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(", ");
  const handoff =
    roleSelection.handoffArtifacts.length > 0
      ? roleSelection.handoffArtifacts.join("; ")
      : "<TICKET-ID>-{prd,design-spec,plan,handoff,qa-report,release-runbook}.md";

  const copilotMain = `# Global AI Workspace Instructions (VS Code / GitHub Copilot)

- **Kit**: \`${KIT_NAME} v${KIT_VERSION}\` | **Roles**: \`${rolesLabel}\` | **Model**: \`${preset.id}\`
- **Ngôn ngữ**: Tiếng Việt (ngắn gọn, kỹ thuật) | **Artifact**: ${handoff}
- **SSOT**: Đọc \`AGENTS.md\` và \`.agents/workspace/workspace-profile.md\` (nếu chưa có thì xin quyền quét trước).
- **Gate 0**: Khi thiếu thông tin hoặc còn quyết định mở, phỏng vấn ngược kèm phương án khuyến nghị trước khi sửa code.
- **Verification**: Chỉ commit/push khi người dùng xác nhận; chạy build, typecheck, lint và test thực tế sau lần sửa cuối.
`;

  files.push({
    destRel: ".github/copilot-instructions.md",
    content: copilotMain,
  });

  for (const rule of loadIncludedSsotRules(roleSelection)) {
    if (rule.paths.length === 0) continue;
    files.push({
      destRel: `.github/instructions/${rule.stem}.instructions.md`,
      content: `---\napplyTo: "${rule.paths.join(",")}"\n---\n\n${rule.body}\n`,
    });
  }

  return files;
}

export function mergeVscodeExtensions(targetDir, options = {}) {
  const { dryRun = false } = options;
  const extPath = path.join(targetDir, ".vscode", "extensions.json");
  const recommended = [
    "anthropic.claude-code",
    "github.copilot",
    "github.copilot-chat",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "eamodio.gitlens",
  ];

  let existing = {};
  if (fs.existsSync(extPath)) {
    const raw = fs.readFileSync(extPath, "utf8");
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Hỗ trợ JSONC (comment //, /* */ và dấu phẩy thừa phổ biến trong VS Code)
      const stripped = raw
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[^:\\])\/\/.*$/gm, "$1")
        .replace(/,\s*([}\]])/g, "$1");
      try {
        parsed = JSON.parse(stripped);
      } catch {
        return null;
      }
    }
    if (!parsed || typeof parsed !== "object") return null;
    existing = parsed;
  }

  const currentList = Array.isArray(existing.recommendations)
    ? existing.recommendations
    : [];
  const mergedList = [...new Set([...currentList, ...recommended])];
  const merged = { ...existing, recommendations: mergedList };

  if (!dryRun) {
    fs.mkdirSync(path.dirname(extPath), { recursive: true });
    fs.writeFileSync(extPath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  }
  return ".vscode/extensions.json";
}

/**
 * Biên dịch adapter cho Cursor IDE từ 1 nguồn SSOT `.agents/rules/` ra `.cursor/rules/*.mdc`
 * sử dụng `alwaysApply: false` + `globs:` (chuẩn Cursor 2026, tránh phình Always-On).
 */
export function buildCursorAdapterFiles(
  roleSelection,
  preset,
  workspaceRootPosix,
) {
  const files = [];
  const rolesLabel = roleSelection.roles.join(", ");

  files.push({
    destRel: "CURSOR.md",
    content: `# CURSOR.md — Cursor Thin Adapter (v${KIT_VERSION})

_Profile: \`${rolesLabel}\` | Model Preset: \`${preset.id}\`_

- Ngôn ngữ phản hồi: Tiếng Việt (kỹ thuật, ngắn gọn).
- SSOT: [AGENTS.md](file://${workspaceRootPosix}/AGENTS.md), \`.agents/workspace/workspace-profile.md\` và \`.cursor/rules/*.mdc\`.
- Skills chuẩn \`agentskills.io\` nằm tại \`.agents/skills/\`.
`,
  });

  files.push({
    destRel: ".cursor/rules/global-core.mdc",
    content: `---
description: "Global Engineering Governance Core (${rolesLabel})"
alwaysApply: true
---
# Global Core (${rolesLabel})
<important if="starting work without .agents/workspace/workspace-profile.md">
- Không tự đoán stack/version; xin quyền quét workspace trước.
</important>
<important if="requirement is ambiguous or multi-step">
- Gate 0: Phỏng vấn ngược kèm phương án (Recommended) theo \`grill-me\` / \`brainstorm\` và chốt kế hoạch trước khi code.
</important>
<important if="editing backend, DB, queue, webhook, or UI">
- Zero Cross-Domain DB Write; Minimal Footprint; tránh \`.forEach(async ...)\`; giải phóng distributed lock trong \`finally\`; dùng atomic counter; xác thực HMAC timing-safe; Mobile-First & 5 trạng thái UI.
</important>
<important if="about to finish, commit, or push">
- Chỉ commit/push khi người dùng xác nhận; chạy build/typecheck/lint/test thực tế sau lần sửa cuối; thay đổi lớn/trọng yếu chạy fresh-context \`code-reviewer\`.
</important>
`,
  });

  for (const rule of loadIncludedSsotRules(roleSelection)) {
    const fmLines = [
      "---",
      `description: "${(rule.description || rule.stem).replace(/"/g, '\\"')}"`,
    ];
    if (rule.paths.length > 0) {
      // Dùng brace-expansion đơn để giữ đủ 100% glob mà không bị lỗi parse chuỗi nhiều glob trong Cursor
      fmLines.push(`globs: "${formatSingleGlobPattern(rule.paths)}"`);
    }
    fmLines.push("alwaysApply: false");
    fmLines.push("---");

    files.push({
      destRel: `.cursor/rules/${rule.stem}.mdc`,
      content: `${fmLines.join("\n")}\n\n${rule.body}\n`,
    });
  }

  return files;
}

export function buildAppBundleFiles(roleSelection, preset) {
  // App Bundle (Claude Projects / Gemini Gems) không gặp lỗi CLI Skill Shadowing nên xuất đầy đủ cả optionalSkills của role
  const fullRoleSelection = composeRoleSelection(roleSelection.roles, {
    includeOptionalSkills: true,
  });
  const bundleDir = `ai-knowledge-${roleSelection.roleSlug}-v${KIT_VERSION}`;
  const rolesLabel = roleSelection.roles.join(", ");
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

Bạn là chuyên gia **${roleSelection.roleDetails.map((r) => r.name).join(" & ")}** vận hành theo chuẩn Spec-Driven Development & Harness².
- **Ngôn ngữ phản hồi**: 100% Tiếng Việt, rõ ràng, có cấu trúc bảng/checklist dễ hành động.
- **Model khuyến nghị**: \`${preset.label}\`.
- **Gate 0 — Phỏng vấn ngược**: Nếu yêu cầu còn thiếu thông tin (phạm vi, stack dự án, quyền hạn, edge cases, dữ liệu cũ hoặc đánh đổi phương án), đặt câu hỏi ngược kèm phương án khuyến nghị để chốt rõ phương án & kế hoạch đầy đủ trước khi xuất tài liệu cuối cùng.
- **Chuẩn bàn giao liên phòng ban**: Mọi tài liệu xuất ra tuân thủ đúng cấu trúc template trong \`03-ARTIFACTS-TEMPLATES.md\`.
`,
  });

  const ruleFiles = walkFiles(
    path.join(TEMPLATES_DIR, ".agents", "rules"),
    TEMPLATES_DIR,
  )
    .filter((f) => isAgentAssetIncluded(f.relPath, fullRoleSelection))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const rulesBundle = ruleFiles
    .map(
      (f) =>
        `<!-- SOURCE: ${f.relPath} -->\n` +
        fs.readFileSync(f.fullPath, "utf8").trim(),
    )
    .join("\n\n---\n\n");

  files.push({
    destRel: `${bundleDir}/01-RULES-BUNDLE.md`,
    content: `# Global Rules Bundle (${rolesLabel})\n\n${rulesBundle}\n`,
  });

  const skillFiles = walkFiles(
    path.join(TEMPLATES_DIR, ".agents", "skills"),
    TEMPLATES_DIR,
  )
    .filter(
      (f) =>
        f.relPath.endsWith("/SKILL.md") &&
        isAgentAssetIncluded(f.relPath, fullRoleSelection),
    )
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const skillsBundle = skillFiles
    .map(
      (f) =>
        `<!-- SOURCE: ${f.relPath} -->\n` +
        fs.readFileSync(f.fullPath, "utf8").trim(),
    )
    .join("\n\n---\n\n");

  files.push({
    destRel: `${bundleDir}/02-SKILLS-BUNDLE.md`,
    content: `# Global Skills Bundle (${rolesLabel} — ${skillFiles.length} skills)\n\n${skillsBundle}\n`,
  });

  const artifactFiles = walkFiles(
    path.join(TEMPLATES_DIR, ".agents", "artifacts"),
    TEMPLATES_DIR,
  )
    .filter(
      (f) =>
        !f.relPath.endsWith("anti-patterns.md") &&
        isAgentAssetIncluded(f.relPath, roleSelection),
    )
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  const artifactsBundle = artifactFiles
    .map(
      (f) =>
        `<!-- SOURCE: ${f.relPath} -->\n` +
        fs.readFileSync(f.fullPath, "utf8").trim(),
    )
    .join("\n\n---\n\n");

  files.push({
    destRel: `${bundleDir}/03-ARTIFACTS-TEMPLATES.md`,
    content: `# Standardized Artifact Templates (${rolesLabel})\n\n${artifactsBundle}\n`,
  });

  return { bundleDir, files };
}
