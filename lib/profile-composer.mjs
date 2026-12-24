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
 * Phân tích chuỗi `--role` (VD: "qc", "developer,qc", "techlead", "all") và hợp nhất thành tập lọc tài sản.
 * Mặc định chỉ nạp Core Skills (6–12 skill/role) để chống Skill Shadowing (SkillsBench 2026);
 * truyền `{ includeOptionalSkills: true }` (`--all-skills`) khi muốn cài thêm toàn bộ Optional Packs.
 */
export function composeRoleSelection(roleInput = 'all', options = {}) {
  const { includeOptionalSkills = false } = options;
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

  const isAllRoles = roleIds.includes('all');
  const resolvedRoles = isAllRoles ? ['all'] : roleIds;

  const rules = new Set();
  const skills = new Set();
  const agents = new Set();
  const artifacts = new Set();
  const handoffArtifacts = [];
  const roleDetails = [];

  if (isAllRoles) {
    roleDetails.push({
      id: 'all',
      name: 'All IT Roles (Global Core Suite)',
      shortName: 'All Roles',
      handoffArtifact: '<TICKET-ID>-* (Full SDLC)',
    });
    rules.add('*');
    agents.add('*');
    artifacts.add('*');
    if (includeOptionalSkills) {
      skills.add('*');
    } else {
      for (const p of Object.values(allProfiles)) {
        for (const s of p.skills || []) skills.add(s);
      }
    }
  } else {
    for (const id of resolvedRoles) {
      const profile = allProfiles[id];
      if (!profile) continue;
      roleDetails.push(profile);
      if (profile.handoffArtifact) {
        handoffArtifacts.push(`${profile.shortName}: ${profile.handoffArtifact}`);
      }
      for (const r of profile.rules || []) rules.add(r);
      for (const s of profile.skills || []) skills.add(s);
      if (includeOptionalSkills) {
        for (const os of profile.optionalSkills || []) skills.add(os);
      }
      for (const a of profile.agents || []) agents.add(a);
      for (const art of profile.artifacts || []) artifacts.add(art);
    }
  }

  // Luôn đảm bảo rule nền tảng SSOT, SDD & code-review để Harness² hoạt động nhất quán
  if (!rules.has('*')) {
    rules.add('governance-ssot.md');
    rules.add('spec-driven-development.md');
    rules.add('code-review.md');
  }

  const includeAll =
    rules.has('*') && skills.has('*') && agents.has('*') && artifacts.has('*');

  return {
    roles: resolvedRoles,
    roleSlug: resolvedRoles.join('-'),
    includeAll,
    includeOptionalSkills,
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
    if (roleSelection.rules.has('*')) return true;
    const fileName = path.basename(relPath);
    return roleSelection.rules.has(fileName);
  }
  if (relPath.startsWith('.agents/skills/')) {
    if (roleSelection.skills.has('*')) return true;
    const rest = relPath.slice('.agents/skills/'.length);
    if (rest === 'README.md') return true;
    const skillName = rest.split('/')[0];
    return roleSelection.skills.has(skillName);
  }
  if (relPath.startsWith('.agents/agents/')) {
    if (roleSelection.agents.has('*')) return true;
    const fileName = path.basename(relPath);
    return roleSelection.agents.has(fileName);
  }
  if (relPath.startsWith('.agents/artifacts/')) {
    if (roleSelection.artifacts.has('*')) return true;
    const fileName = path.basename(relPath);
    return roleSelection.artifacts.has(fileName);
  }
  return true;
}
