import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { KIT_NAME, KIT_VERSION, TEMPLATES_DIR } from './constants.mjs';
import { loadAllProfiles } from './profile-composer.mjs';
import { checkSpecStatus } from './spec-manager.mjs';
import { previewScanScope, readWorkspaceProfile } from './workspace-scanner.mjs';

const PROTOCOL_VERSION = '2025-03-26';

const MCP_TOOLS = [
  {
    name: 'workspace_get_profile',
    description: 'Đọc hồ sơ dự án đã quét (.agents/workspace/workspace-profile.json) gồm danh sách repos, ngôn ngữ, framework, version, scripts và nhánh Git.',
    inputSchema: {
      type: 'object',
      properties: {
        projectName: {
          type: 'string',
          description: 'Tên dự án/package cần lọc (để trống để trả toàn bộ hồ sơ workspace).',
        },
      },
    },
  },
  {
    name: 'kit_search_knowledge',
    description: 'Tìm kiếm nhanh trong kho Global Skills, Rules và Harness² Experience Library theo từ khóa.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Từ khóa tìm kiếm (VD: grilling, tdd, redis, rbac, indexing, cdn, prd)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'kit_check_spec_gates',
    description: 'Kiểm tra trạng thái 6 Cổng Spec-Driven Development (SDD Gates) của một mã ticket trong workspace.',
    inputSchema: {
      type: 'object',
      properties: {
        ticketId: { type: 'string', description: 'Mã ticket, VD: PROJ-101' },
      },
      required: ['ticketId'],
    },
  },
  {
    name: 'kit_list_roles',
    description: 'Liệt kê ma trận 6 vị trí IT (BA, UI/UX, TechLead, Developer, QC, DevOps), subagent chuyên trách và Artifact bàn giao chuẩn.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

/**
 * Tìm kiếm kiến thức theo tokenized weighted scoring (khớp tên > mô tả > nội dung),
 * khắc phục nhược điểm `.includes()` chỉ khớp chuỗi liền nhau.
 */
export function searchKnowledge(query, workspaceDir) {
  const rawQ = String(query || '').trim().toLowerCase();
  if (!rawQ) return [];
  const tokens = [...new Set(rawQ.split(/[\s,.;:/\\|()[\]{}"'`-]+/).filter((t) => t.length >= 2))];
  if (tokens.length === 0) tokens.push(rawQ);

  const hits = [];
  const baseAgentsDir = fs.existsSync(path.join(workspaceDir, '.agents', 'skills'))
    ? path.join(workspaceDir, '.agents')
    : path.join(TEMPLATES_DIR, '.agents');

  const scoreDocument = (name, text) => {
    const nameLower = name.toLowerCase();
    const descMatch = text.slice(0, 1200).match(/^description:\s*(.+)$/m);
    const descLower = (descMatch ? descMatch[1] : '').toLowerCase();
    const bodyLower = text.toLowerCase();

    let score = 0;
    let matchedTokens = 0;
    if (nameLower === rawQ) score += 30;
    else if (nameLower.includes(rawQ)) score += 16;

    for (const tok of tokens) {
      let tokHit = false;
      if (nameLower.includes(tok)) { score += 10; tokHit = true; }
      if (descLower.includes(tok)) { score += 6; tokHit = true; }
      if (bodyLower.includes(tok)) { score += 2; tokHit = true; }
      if (tokHit) matchedTokens++;
    }

    // Ưu tiên tài liệu khớp toàn bộ từ khóa truy vấn
    if (matchedTokens === tokens.length && tokens.length > 1) score += 12;
    return { score, matchedTokens };
  };

  const scanDir = (dir, kind) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      let target = null;
      if (entry.isDirectory()) {
        const skillMd = path.join(full, 'SKILL.md');
        const indexMd = path.join(full, 'INDEX.md');
        target = fs.existsSync(skillMd) ? skillMd : fs.existsSync(indexMd) ? indexMd : null;
      } else if (entry.name.endsWith('.md')) {
        target = full;
      }
      if (!target) continue;
      const text = fs.readFileSync(target, 'utf8');
      const { score, matchedTokens } = scoreDocument(entry.name, text);
      if (score > 0 && matchedTokens >= Math.ceil(tokens.length * 0.5)) {
        hits.push({
          kind,
          name: entry.name,
          score,
          path: path.relative(baseAgentsDir, target).replace(/\\/g, '/'),
          excerpt: text.split('\n').slice(0, 6).join(' ').slice(0, 220),
        });
      }
    }
  };

  scanDir(path.join(baseAgentsDir, 'skills'), 'skill');
  scanDir(path.join(baseAgentsDir, 'rules'), 'rule');
  scanDir(path.join(baseAgentsDir, 'library'), 'experience-domain');

  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 20);
}

export function handleMcpRequest(msg, workspaceDir = process.cwd()) {
  if (!msg || typeof msg !== 'object') {
    return {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid Request' },
    };
  }

  const { id, method, params } = msg;
  if (method === 'notifications/initialized' || id === undefined || id === null) return null;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: `${KIT_NAME}-mcp`, version: KIT_VERSION },
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

    try {
      let data;
      if (toolName === 'workspace_get_profile') {
        const profile = readWorkspaceProfile(workspaceDir);
        if (!profile) {
          data = {
            scanned: false,
            message: `Workspace chưa có .agents/workspace/workspace-profile.json. Hãy xin quyền người dùng rồi chạy 'npx github:tungphamit/${KIT_NAME} scan' (hoặc dùng skill workspace-onboarding).`,
            scanPreview: previewScanScope(workspaceDir),
          };
        } else {
          const filter = String(args.projectName || '').trim().toLowerCase();
          data = filter
            ? {
                ...profile,
                projects: profile.projects.filter(
                  (p) => p.name.toLowerCase().includes(filter) || p.path.toLowerCase().includes(filter),
                ),
              }
            : profile;
        }
      } else if (toolName === 'kit_search_knowledge') {
        data = { query: args.query, hits: searchKnowledge(args.query, workspaceDir) };
      } else if (toolName === 'kit_check_spec_gates') {
        data = checkSpecStatus(workspaceDir, args.ticketId || args.jiraId);
      } else if (toolName === 'kit_list_roles') {
        data = loadAllProfiles();
      } else {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        };
      }

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error: ${err.message}` }],
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

export function startMcpStdioServer(workspaceDir = process.cwd()) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const response = handleMcpRequest(msg, workspaceDir);
      if (response) {
        process.stdout.write(JSON.stringify(response) + '\n');
      }
    } catch {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' },
        }) + '\n',
      );
    }
  });
}
