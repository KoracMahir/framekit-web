import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { randomBytes } from 'node:crypto';
import { spawn, type ChildProcess } from 'node:child_process';
import { resolve } from 'node:path';
import { authorizationCodeWithPkce, fetchOidcDiscovery } from './oauth-pkce.js';
import { mcpToolsCall } from './mcp-client.js';

const base = 'http://127.0.0.1:3001';

async function waitForHealth(timeoutMs = 20_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`${base}/health/live`);
      if (r.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('server did not start');
}

describe('OAuth + session separation + MCP', () => {
  let proc: ChildProcess;

  beforeAll(async () => {
    const serverDir = resolve(import.meta.dirname, '..');
    proc = spawn('pnpm', ['exec', 'tsx', 'src/index.ts'], {
      cwd: serverDir,
      env: {
        ...process.env,
        PATH: `/opt/homebrew/opt/node/bin:${process.env.PATH ?? ''}`,
        PORT: '3001',
        OIDC_ISSUER: 'http://127.0.0.1:3001',
        MCP_RESOURCE: 'http://127.0.0.1:3001/mcp',
        FRAMEKIT_ENV: 'local',
      },
      stdio: 'pipe',
    });
    await waitForHealth();
  }, 60_000);

  afterAll(async () => {
    proc.kill('SIGTERM');
  });

  it('exposes OIDC discovery with PKCE S256', async () => {
    const discovery = await fetchOidcDiscovery();
    expect(discovery.code_challenge_methods_supported).toContain('S256');
    expect(discovery.authorization_endpoint).toContain(base);
  });

  it('returns 401 and WWW-Authenticate without bearer token on MCP', async () => {
    const r = await fetch(`${base}/mcp`, { method: 'POST', body: '{}' });
    expect(r.status).toBe(401);
    expect(r.headers.get('www-authenticate')).toMatch(/resource_metadata=/);
  });

  it('completes Authorization Code + PKCE and reads Alice Riva via MCP', async () => {
    const verifier = randomBytes(32).toString('base64url');
    const token = await authorizationCodeWithPkce('alice@framekit.test', verifier);
    expect(token.access_token).toBeTruthy();

    const list = await mcpToolsCall(base, token.access_token, 'list_projects', {});
    const conns = await (
      await fetch(`${base}/v1/connections`, { headers: { 'x-framekit-account': 'acc_alice' } })
    ).json();
    expect(conns.connections?.[0]?.connectionId).toBeTruthy();
    expect(list.status).toBeLessThan(500);
    expect(list.text).toMatch(/pj_riva/);

    const story = await mcpToolsCall(base, token.access_token, 'get_storyboard', {
      projectId: 'pj_riva',
      platform: 'ios',
      locale: 'en',
    });
    expect(story.status).toBeLessThan(500);
    expect(story.text).toMatch(/Find a cove/);
  });

  it('denies Bob access to Alice Riva storyboard', async () => {
    const verifier = randomBytes(32).toString('base64url');
    const token = await authorizationCodeWithPkce('bob@framekit.test', verifier);
    const story = await mcpToolsCall(base, token.access_token, 'get_storyboard', {
      projectId: 'pj_riva',
      platform: 'ios',
      locale: 'en',
    });
    expect(story.text).toMatch(/RESOURCE_NOT_FOUND|isError|error/i);
  });

  it('revokes connection and blocks subsequent MCP calls', async () => {
    const verifier = randomBytes(32).toString('base64url');
    const token = await authorizationCodeWithPkce('alice@framekit.test', verifier);
    await mcpToolsCall(base, token.access_token, 'list_projects', {});
    const conns = await (
      await fetch(`${base}/v1/connections`, { headers: { 'x-framekit-account': 'acc_alice' } })
    ).json();
    const connectionId = conns.connections[0].connectionId as string;

    await fetch(`${base}/v1/connections/${connectionId}`, {
      method: 'DELETE',
      headers: { 'x-framekit-account': 'acc_alice' },
    });

    const after = await mcpToolsCall(base, token.access_token, 'list_projects', {});
    expect(after.status).toBe(401);
  });

  it('GET /v1/me requires identity header', async () => {
    const denied = await fetch(`${base}/v1/me`);
    expect(denied.status).toBe(401);
    const ok = await fetch(`${base}/v1/me`, { headers: { 'x-framekit-account': 'acc_alice' } });
    expect(ok.status).toBe(200);
    const me = await ok.json();
    expect(me.email).toBe('alice@framekit.test');
  });
});