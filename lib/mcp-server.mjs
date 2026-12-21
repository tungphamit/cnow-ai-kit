import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { KIT_NAME, KIT_VERSION, TEMPLATES_DIR } from './constants.mjs';
import { loadAllProfiles } from './profile-composer.mjs';
import { checkSpecStatus } from './spec-manager.mjs';

const PROTOCOL_VERSION = '2024-11-05';

const CNOW_REPOS_MAP = [
  { name: 'core', layer: 'Shared Core', branch: 'pico', stack: 'NestJS 9, Mongoose 7, RabbitMQ DTOs' },
  { name: 'ecom-admin', layer: 'Admin Portal', branch: 'pico', stack: 'Angular 19, Ng-Zorro 18, Tailwind, Node v24 pnpm' },
  { name: 'ecom-auth', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, JWT, OTP, Session' },
  { name: 'ecom-iam', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, RBAC, Customer CRM, HR' },
  { name: 'ecom-catalog', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, PIM, Categories, Pricing' },
  { name: 'ecom-ecommerce', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, OMS, Cart, Checkout, DeliveryOrder' },
  { name: 'ecom-finance', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, Techcombank/Payoo PGW, VA, Refund' },
  { name: 'ecom-inventory', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, WMS, Stock, IMEI, GHTK' },
  { name: 'ecom-invoice', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, E-Invoice Odoo/VNPT/MobiFone/Viettel, macqt' },
  { name: 'ecom-market', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, Shopee/Lazada/TikTok/Tiki, HMAC Webhooks' },
  { name: 'ecom-marketing', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, Voucher, Coupon, Combo, Flash Sale' },
  { name: 'ecom-statistic', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, Revenue Reports, KPI' },
  { name: 'ecom-worker', layer: 'Microservice', branch: 'pico', stack: 'NestJS 9, RabbitMQ Consumers, Cron, Large Exports' },
  { name: 'ecom-desktop-web', layer: 'Storefront Pico', branch: 'pico', stack: 'Next.js 13 Pages Router, React 18' },
  { name: 'ecom-mobile-web', layer: 'Storefront Pico', branch: 'pico', stack: 'Next.js 13 Pages Router, React 18' },
  { name: 'ecom-warehouse-desktop-web', layer: 'WMS Web', branch: 'pico', stack: 'Next.js 13 Pages Router, React 18' },
  { name: 'ecom-warehouse-mobile-web', layer: 'WMS Web', branch: 'pico', stack: 'Next.js 13 Pages Router, React 18' },
  { name: 'nk-desktop-web', layer: 'Storefront Nguyễn Kim', branch: 'nk', stack: 'Next.js 13 Pages Router, React 18, Tailwind' },
  { name: 'nk-mobile-web', layer: 'Storefront Nguyễn Kim', branch: 'nk', stack: 'Next.js 13 Pages Router, React 18, Tailwind' },
  { name: 'cnow-web', layer: 'Modern Web Portal', branch: 'main', stack: 'Next.js 16 App Router, React 19, Turbo, Vitest, pnpm' },
  { name: 'ecom-env-web', layer: 'Web Env Config', branch: 'main', stack: 'Shared Frontend Environment Config' },
];

const MCP_TOOLS = [
  {
    name: 'cnow_get_repo_info',
    description: 'Tra cứu thông tin tầng kiến trúc, tech stack và nhánh production chuẩn (pico/nk/main) của 20 repositories Cnow.',
    inputSchema: {
      type: 'object',
      properties: {
        repoName: {
          type: 'string',
          description: 'Tên repo (để trống để liệt kê toàn bộ 20+ repos). VD: ecom-finance, nk-desktop-web, cnow-web',
        },
      },
    },
  },
  {
    name: 'cnow_search_knowledge',
    description: 'Tìm kiếm nhanh trong kho Skills, Rules và Harness² Experience Library của Cnow theo từ khóa.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Từ khóa tìm kiếm (VD: voucher, redis, rbac, payoo, prd, qa)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'cnow_check_spec_gates',
    description: 'Kiểm tra trạng thái 6 Cổng Spec-Driven Development (SDD Gates) của một mã Jira (VD: IO-5818) trong workspace.',
    inputSchema: {
      type: 'object',
      properties: {
        jiraId: { type: 'string', description: 'Mã ticket Jira, VD: IO-5818' },
      },
      required: ['jiraId'],
    },
  },
  {
    name: 'cnow_list_roles',
    description: 'Liệt kê ma trận 6 vị trí IT tại Cnow (BA, UI/UX, TechLead, Developer, QC, DevOps), subagent chuyên trách và Artifact bàn giao chuẩn.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

function searchKnowledge(query) {
  const q = String(query || '').trim().toLowerCase();
  const hits = [];

  const scanDir = (dir, kind) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const skillMd = path.join(full, 'SKILL.md');
        const indexMd = path.join(full, 'INDEX.md');
        const target = fs.existsSync(skillMd) ? skillMd : fs.existsSync(indexMd) ? indexMd : null;
        if (target) {
          const text = fs.readFileSync(target, 'utf8');
          if (entry.name.toLowerCase().includes(q) || text.toLowerCase().includes(q)) {
            hits.push({
              kind,
              name: entry.name,
              path: path.relative(TEMPLATES_DIR, target).replace(/\\/g, '/'),
              excerpt: text.split('\n').slice(0, 6).join(' ').slice(0, 220),
            });
          }
        }
      } else if (entry.name.endsWith('.md')) {
        const text = fs.readFileSync(full, 'utf8');
        if (entry.name.toLowerCase().includes(q) || text.toLowerCase().includes(q)) {
          hits.push({
            kind,
            name: entry.name,
            path: path.relative(TEMPLATES_DIR, full).replace(/\\/g, '/'),
            excerpt: text.split('\n').slice(0, 5).join(' ').slice(0, 220),
          });
        }
      }
    }
  };

  scanDir(path.join(TEMPLATES_DIR, '.agents', 'skills'), 'skill');
  scanDir(path.join(TEMPLATES_DIR, '.agents', 'rules'), 'rule');
  scanDir(path.join(TEMPLATES_DIR, '.agents', 'library'), 'experience-domain');

  return hits.slice(0, 20);
}

/**
 * Xử lý một request JSON-RPC 2.0 đơn lẻ (thuần hàm, dễ unit test).
 */
export function handleMcpRequest(msg, workspaceDir = process.cwd()) {
  if (!msg || typeof msg !== 'object') {
    return {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid Request' },
    };
  }

  const { id, method, params } = msg;

  // Notifications (không có id) không cần response
  if (id === undefined || id === null) {
    return null;
  }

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
      let payload;
      if (toolName === 'cnow_get_repo_info') {
        const q = String(args.repoName || '').trim().toLowerCase();
        payload = q
          ? CNOW_REPOS_MAP.filter((r) => r.name.toLowerCase().includes(q))
          : CNOW_REPOS_MAP;
      } else if (toolName === 'cnow_search_knowledge') {
        payload = searchKnowledge(args.query);
      } else if (toolName === 'cnow_check_spec_gates') {
        payload = checkSpecStatus(workspaceDir, args.jiraId);
      } else if (toolName === 'cnow_list_roles') {
        payload = Object.values(loadAllProfiles()).map((p) => ({
          id: p.id,
          name: p.name,
          handoffArtifact: p.handoffArtifact,
          agents: p.agents,
        }));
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
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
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

/**
 * Chạy Read-Only Cnow MCP Server qua stdio (dùng được cho cả Claude Code & Gemini Antigravity).
 */
export function startMcpStdioServer(workspaceDir = process.cwd()) {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = handleMcpRequest(req, workspaceDir);
      if (res) {
        process.stdout.write(JSON.stringify(res) + '\n');
      }
    } catch (err) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: `Parse error: ${err.message}` },
        }) + '\n',
      );
    }
  });
}
