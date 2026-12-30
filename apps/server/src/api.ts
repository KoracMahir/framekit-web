import type { FastifyInstance } from 'fastify';
import { revokeGrant, testUsers } from '@framekit/services';
import { getConnectionForAccount } from './oauth.js';

export async function registerApi(app: FastifyInstance) {
  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async () => ({ status: 'ready', env: process.env.FRAMEKIT_ENV ?? 'local' }));

  app.get('/v1/me', async (req, res) => {
    const accountId = String(req.headers['x-framekit-account'] ?? '');
    const user = testUsers.find((u) => u.id === accountId);
    if (!user) return res.code(401).send({ error: 'unauthorized' });
    return {
      accountId: user.id,
      email: user.email,
      displayName: user.displayName,
      status: 'active',
      verified: true,
    };
  });

  app.get('/v1/connections', async (req, res) => {
    const accountId = String(req.headers['x-framekit-account'] ?? '');
    const connectionId = getConnectionForAccount(accountId);
    if (!connectionId) return { connections: [] };
    return { connections: [{ connectionId, clientId: 'framekit-mcp-local', scopes: ['projects.read'] }] };
  });

  app.delete('/v1/connections/:connectionId', async (req, res) => {
    const accountId = String(req.headers['x-framekit-account'] ?? '');
    const connectionId = (req.params as { connectionId: string }).connectionId;
    const owned = getConnectionForAccount(accountId);
    if (owned !== connectionId) return res.code(404).send({ error: 'not_found' });
    revokeGrant(connectionId);
    return res.code(204).send();
  });
}