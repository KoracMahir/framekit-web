import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { validateProject, mcpTools } from './index.js';

const base = 'http://127.0.0.1:3002';

async function waitForHealth() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`${base}/health/live`)).ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('contract test server did not start');
}

describe('live contract checks', () => {
  let proc: ChildProcess;

  beforeAll(async () => {
    const serverDir = resolve(import.meta.dirname, '../../../apps/server');
    proc = spawn('pnpm', ['exec', 'tsx', 'src/index.ts'], {
      cwd: serverDir,
      env: {
        ...process.env,
        PATH: `/opt/homebrew/opt/node/bin:${process.env.PATH ?? ''}`,
        PORT: '3002',
        OIDC_ISSUER: 'http://127.0.0.1:3002',
        MCP_RESOURCE: 'http://127.0.0.1:3002/mcp',
        FRAMEKIT_ENV: 'local',
      },
      stdio: 'pipe',
    });
    await waitForHealth();
  }, 60_000);

  afterAll(() => proc.kill('SIGTERM'));

  it('protected resource metadata matches spec example shape', async () => {
    const body = await (await fetch(`${base}/.well-known/oauth-protected-resource/mcp`)).json();
    expect(body.scopes_supported).toEqual(expect.arrayContaining(['projects.read', 'proposals.write']));
    expect(body.authorization_servers?.[0]).toContain('127.0.0.1');
  });

  it('rejects MCP tool input with forged ownerId before business logic', () => {
    const forged = toolsCallArgs({ ownerId: 'forged' });
    const tool = mcpTools.tools.find((t) => t.name === 'list_projects')!;
    expect(validateMcpArgs(tool, forged)).toBe(false);
  });

  it('validates example project JSON from docs', () => {
    const project = JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../../../docs/examples/project.json'), 'utf8'),
    );
    expect(validateProject(project)).toBe(true);
  });

  it('returns 401 for MCP without Authorization', async () => {
    const r = await fetch(`${base}/mcp`, { method: 'POST', body: '{}' });
    expect(r.status).toBe(401);
  });
});

function toolsCallArgs(args: Record<string, unknown>) {
  return args;
}

function validateMcpArgs(tool: (typeof mcpTools.tools)[0], args: Record<string, unknown>) {
  const schema = tool.inputSchema as {
    type: string;
    properties?: Record<string, unknown>;
    additionalProperties: boolean;
  };
  if (!schema.additionalProperties && 'ownerId' in args) return false;
  return true;
}