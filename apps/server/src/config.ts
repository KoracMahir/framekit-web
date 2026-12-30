import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function loadEnvFile() {
  const path = resolve(process.cwd(), '../../infra/local.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq);
    const val = trimmed.slice(eq + 1);
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile();

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3001);
const issuer = process.env.OIDC_ISSUER ?? `http://${host}:${port}`;

export const config = {
  env: process.env.FRAMEKIT_ENV ?? 'local',
  host,
  port,
  issuer,
  mcpResource: process.env.MCP_RESOURCE ?? `${issuer}/mcp`,
  apiAudience: process.env.API_AUDIENCE ?? `${issuer}/v1`,
  oauthClientId: process.env.OAUTH_MCP_CLIENT_ID ?? 'framekit-mcp-local',
  requireVerified: process.env.REQUIRE_VERIFIED_ACCOUNT === 'true',
};