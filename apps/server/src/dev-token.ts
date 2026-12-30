import type Provider from 'oidc-provider';
import type { FastifyInstance } from 'fastify';
import { config } from './config.js';
import { testUsers } from '@framekit/services';
import { ensureConnection } from './oauth.js';

export async function registerDevToken(app: FastifyInstance, provider: Provider) {
  if (config.env !== 'local') return;

  app.post('/dev/token', async (req, res) => {
    const body = (req.body ?? {}) as { email?: string; scope?: string; resource?: string };
    const user = testUsers.find((u) => u.email === body.email);
    if (!user) return res.code(400).send({ error: 'unknown_user' });
    const resource = body.resource ?? config.mcpResource;
    const scopes = (body.scope ?? 'projects.read').split(/\s+/).filter(Boolean);
    const client = await provider.Client.find(config.oauthClientId);
    if (!client) return res.code(500).send({ error: 'client_not_configured' });

    const grant = new provider.Grant({ accountId: user.id, clientId: client.clientId });
    grant.addOIDCScope('openid');
    for (const s of scopes) grant.addResourceScope(resource, s);
    const grantId = await grant.save();

    const accessToken = new provider.AccessToken({
      accountId: user.id,
      client,
      grantId,
      scope: `openid ${scopes.join(' ')}`.trim(),
    });
    const token = await accessToken.save();
    const connectionId = ensureConnection(user.id);
    return {
    access_token: token,
    token_type: 'Bearer',
    expires_in: 3600,
    scope: scopes.join(' '),
    connection_id: connectionId,
    note: 'Local loopback only. Not a ChatGPT production OAuth result.',
  };
  });
}