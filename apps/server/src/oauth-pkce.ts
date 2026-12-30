import crypto from 'node:crypto';

function envBase() {
  const host = process.env.HOST ?? '127.0.0.1';
  const port = process.env.PORT ?? '3001';
  return process.env.OIDC_ISSUER ?? `http://${host}:${port}`;
}

function clientId() {
  return process.env.OAUTH_MCP_CLIENT_ID ?? 'framekit-mcp-local';
}

function redirectUri() {
  return `${envBase()}/oauth/callback/manual`;
}

function resourceUri() {
  return process.env.MCP_RESOURCE ?? `${envBase()}/mcp`;
}

export function pkceChallenge(verifier: string) {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

function stashCookie(jar: Map<string, string>, line: string) {
  const pair = line.split(';')[0];
  const eq = pair.indexOf('=');
  if (eq > 0) jar.set(pair.slice(0, eq), pair);
}

function collectCookies(res: Response, jar: Map<string, string>) {
  const any = res.headers as Headers & { getSetCookie?: () => string[] };
  const sets = any.getSetCookie?.() ?? [];
  for (const c of sets) stashCookie(jar, c);
  const single = res.headers.get('set-cookie');
  if (single && !sets.length) stashCookie(jar, single);
}

async function fetchManual(url: string, jar: Map<string, string>, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  if (jar.size) headers.set('cookie', [...jar.values()].join('; '));
  const res = await fetch(url, { ...init, headers, redirect: 'manual' });
  collectCookies(res, jar);
  return res;
}

function codeFromRedirect(location: string, base: string) {
  const callback = new URL(location, base);
  const err = callback.searchParams.get('error');
  if (err) {
    throw new Error(
      `oauth authorize error: ${err} (${callback.searchParams.get('error_description') ?? ''})`,
    );
  }
  const code = callback.searchParams.get('code');
  if (!code) return null;
  return code;
}

export async function fetchOidcDiscovery() {
  const base = envBase();
  const res = await fetch(`${base}/.well-known/openid-configuration`);
  if (!res.ok) throw new Error(`discovery failed: ${res.status}`);
  return res.json() as Promise<{
    authorization_endpoint: string;
    token_endpoint: string;
    code_challenge_methods_supported: string[];
  }>;
}

export async function authorizationCodeWithPkce(
  email: string,
  verifier: string,
  scope = 'openid projects.read',
) {
  const base = envBase();
  const resource = resourceUri();
  const discovery = await fetchOidcDiscovery();
  const challenge = pkceChallenge(verifier);
  const authUrl = new URL(discovery.authorization_endpoint);
  authUrl.searchParams.set('client_id', clientId());
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('redirect_uri', redirectUri());
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('code_challenge', challenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('resource', resource);
  authUrl.searchParams.set('login_hint', email);

  const jar = new Map<string, string>();
  let res = await fetchManual(authUrl.toString(), jar);
  let code: string | null = null;
  for (let hops = 0; hops < 24; hops++) {
    const loc =
      res.headers.get('location') ??
      (res.url.includes('code=') || res.url.includes('error=') ? res.url : null);
    if (loc) {
      code = codeFromRedirect(loc, base);
      if (code) break;
    }
    if (res.status < 300 || res.status >= 400 || !loc) break;
    res = await fetchManual(new URL(loc, base).toString(), jar);
  }

  if (!code) {
    const tail = res.headers.get('location') ?? res.url;
    throw new Error(`no authorization redirect with code (status ${res.status}, location ${tail ?? 'none'})`);
  }

  const tokenRes = await fetch(discovery.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId(),
      code,
      redirect_uri: redirectUri(),
      code_verifier: verifier,
      resource,
    }),
  });
  if (!tokenRes.ok) {
    const body = await tokenRes.text();
    throw new Error(`token exchange failed: ${tokenRes.status} ${body}`);
  }
  return tokenRes.json() as Promise<{ access_token: string; token_type: string; scope?: string }>;
}