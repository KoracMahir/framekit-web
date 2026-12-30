import Provider, { errors } from 'oidc-provider';
import { config } from './config.js';
import { seedGrant, testUsers } from '@framekit/services';

const connectionByAccount = new Map<string, string>();

export function getConnectionForAccount(accountId: string) {
  return connectionByAccount.get(accountId) ?? null;
}

export function ensureConnection(accountId: string) {
  const existing = connectionByAccount.get(accountId);
  if (existing) return existing;
  const idx = testUsers[0].id === accountId ? 0 : 1;
  const grant = seedGrant(idx, config.oauthClientId);
  connectionByAccount.set(accountId, grant.id);
  return grant.id;
}

export function createOAuthProvider() {
  return new Provider(config.issuer, {
    clients: [
      {
        client_id: config.oauthClientId,
        client_name: 'FrameKit MCP local',
        redirect_uris: [
          `${config.issuer}/oauth/callback/manual`,
          'http://127.0.0.1:8765/callback',
        ],
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
        scope: 'openid projects.read proposals.write offline_access',
      },
    ],
    scopes: ['openid', 'projects.read', 'proposals.write', 'offline_access'],
    claims: {
      openid: ['sub'],
    },
    features: {
      devInteractions: { enabled: false },
      resourceIndicators: {
        enabled: true,
        defaultResource: () => config.mcpResource,
        useGrantedResource: true,
        getResourceServerInfo(_ctx, resourceIndicator) {
          const allowed = [config.mcpResource, config.apiAudience];
          if (!allowed.includes(resourceIndicator)) {
            throw new errors.InvalidTarget('unknown resource indicator');
          }
          return {
            scope: 'projects.read proposals.write',
            audience: resourceIndicator,
            accessTokenFormat: 'jwt',
          };
        },
      },
    },
    cookies: {
      keys: ['framekit-phase1-dev-key'],
    },
    async findAccount(_ctx, id) {
      const user = testUsers.find((u) => u.id === id || u.email === id);
      if (!user) return undefined;
      return {
        accountId: user.id,
        async claims() {
          return { sub: user.id, email: user.email };
        },
      };
    },
    interactions: {
      url(_ctx, interaction) {
        return `/interaction/${interaction.uid}`;
      },
    },
    async extraTokenClaims(_ctx, token) {
      if (token.kind !== 'AccessToken') return undefined;
      const accountId = String(token.accountId ?? '');
      if (!accountId) return undefined;
      return { connection_id: ensureConnection(accountId) };
    },
  });
}