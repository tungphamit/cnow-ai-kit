import fs from 'node:fs';
import path from 'node:path';
import { PROFILES_DIR, VALID_ROLES } from './constants.mjs';

export function loadAllProfiles() {
  const profiles = {};
  if (!fs.existsSync(PROFILES_DIR)) return profiles;
  for (const file of fs.readdirSync(PROFILES_DIR)) {
    if (!file.endsWith('.json')) continue;
    const parsed = JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, file), 'utf8'));
    if (parsed && parsed.id) {
      profiles[parsed.id] = parsed;
    }
  }
  return profiles;
}

/**
 * Phân tích chuỗi `--role` (VD: "qc", "developer,qc", "all") và hợp nhất thành tập lọc tài sản thống nhất.
 */
export function composeRoleSelection(roleInput = 'all') {
  const allProfiles = loadAllProfiles();
  const rawTokens = Array.isArray(roleInput)
    ? roleInput
    : String(roleInput || 'all').split(',');

  const roleIds = [...new Set(
    rawTokens.map((t) => t.trim().toLowerCase()).filter(Boolean),
  )];

  if (roleIds.length === 0) {
    roleIds.push('all');
  }

  for (const id of roleIds) {
    if (!VALID_ROLES.includes(id)) {
      throw new Error(
        `Vai trò không hợp lệ: '${id}'. Các vai trò hỗ trợ: ${VALID_ROLES.join(', ')}`,
      );
    }
  }

  const includeAll = roleIds.includes('all') || roleIds.includes('techlead');
  const resolvedRoles = includeAll
    ? (roleIds.includes('techlead') && !roleIds.includes('all') ? ['techlead'] : ['all'])
    : roleIds;

  const rules = new Set();
  const skills = new Set();
  const agents = new Set();
  const artifacts = new Set();
  const handoffArtifacts = [];
  const roleDetails = [];

  for (const id of resolvedRoles) {
    if (id === 'all') {
      roleDetails.push({
        id: 'all',
        name: 'All IT Roles (Full Cnow Suite)',
        shortName: 'All Roles',
        handoffArtifact: 'IO-XXXX-* (Full SDLC)',
      });
      continue;
    }
    const profile = allProfiles[id];
    if (!profile) continue;
    roleDetails.push(profile);
    if (profile.handoffArtifact) {
      handoffArtifacts.push(`${profile.shortName}: ${profile.handoffArtifact}`);
    }
    for (const r of profile.rules || []) rules.add(r);
    for (const s of profile.skills || []) skills.add(s);
    for (const a of profile.agents || []) agents.add(a);
    for (const art of profile.artifacts || []) artifacts.add(art);
  }

  // Luôn đảm bảo rule nền tảng SSOT, SDD & code-review để Harness² và quy trình 6 Gates hoạt động nhất quán
  if (!includeAll) {
    rules.add('cnow-governance-ssot.md');
    rules.add('cnow-spec-driven-development.md');
    rules.add('code-review.md');
  }

  return {
    roles: resolvedRoles,
    roleSlug: resolvedRoles.join('-'),
    includeAll,
    roleDetails,
    handoffArtifacts,
    rules,
    skills,
    agents,
    artifacts,
  };
}

/**
 * Kiểm tra 1 đường dẫn tương đối trong `.agents/` có thuộc vai trò đã chọn hay không.
 */
export function isAgentAssetIncluded(relPath, roleSelection) {
  if (roleSelection.includeAll) return true;

  if (relPath.startsWith('.agents/rules/')) {
    const fileName = path.basename(relPath);
    return roleSelection.rules.has(fileName);
  }
  if (relPath.startsWith('.agents/skills/')) {
    const rest = relPath.slice('.agents/skills/'.length);
    if (rest === 'README.md') return true;
    const skillName = rest.split('/')[0];
    return roleSelection.skills.has(skillName);
  }
  if (relPath.startsWith('.agents/agents/')) {
    const fileName = path.basename(relPath);
    return roleSelection.agents.has(fileName);
  }
  if (relPath.startsWith('.agents/artifacts/')) {
    const fileName = path.basename(relPath);
    return roleSelection.artifacts.has(fileName);
  }
  return true;
}
