import { config } from './config.js';
import { ensureConnection } from './oauth.js';
import { getGrant, handleGetStoryboard, handleListProjects, type AuthContext } from '@framekit/services';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import type { FastifyInstance } from 'fastify';

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

async function verifyAccessToken(token: string): Promise<AuthContext | null> {
  try {
    if (!jwks) jwks = createRemoteJWKSet(new URL(`${config.issuer}/jwks`));
    const { payload } = await jwtVerify(token, jwks, {
      issuer: config.issuer,
      audience: config.mcpResource,
    });
    const accountId = String(payload.sub ?? '');
    let connectionId = String((payload as { connection_id?: string }).connection_id ?? '');
    if (!connectionId) connectionId = ensureConnection(accountId);
    const scope = String(payload.scope ?? '');
    const scopes = scope.split(/\s+/).filter(Boolean);
    if (!accountId) return null;
    if (!getGrant(connectionId)) return null;
    return { accountId, connectionId, scopes };
  } catch {
    return null;
  }
}

function unauthorized(res: { header: (k: string, v: string) => void; code: (n: number) => unknown }) {
  const meta = `${config.issuer}/.well-known/oauth-protected-resource/mcp`;
  res.header('WWW-Authenticate', `Bearer resource_metadata="${meta}", scope="projects.read"`);
  res.header('Cache-Control', 'no-store');
  return res.code(401).send({ error: 'invalid_token' });
}

type JsonRpcBody = {
  jsonrpc?: string;
  id?: number | string;
  method?: string;
  params?: { name?: string; arguments?: Record<string, unknown> };
};

export async function registerMcp(app: FastifyInstance) {
  app.get('/.well-known/oauth-protected-resource/mcp', async () => ({
    resource: config.mcpResource,
    authorization_servers: [config.issuer],
    scopes_supported: ['projects.read', 'proposals.write'],
    bearer_methods_supported: ['header'],
  }));

  app.all('/mcp', async (req, res) => {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return unauthorized(res);
    const ctx = await verifyAccessToken(auth.slice(7));
    if (!ctx) return unauthorized(res);

    const body = req.body as JsonRpcBody;
    const method = body?.method;
    if (!method) return res.code(400).send({ error: 'invalid_request' });

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id: body.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'framekit-mcp', version: '0.1.0' },
        },
      };
    }

    if (method === 'notifications/initialized') {
      return res.code(204).send();
    }

    if (method === 'tools/call') {
      const name = body.params?.name;
      const args = body.params?.arguments ?? {};
      if (name === 'list_projects') {
        const result = handleListProjects(ctx, args.cursor as string | undefined);
        return {
          jsonrpc: '2.0',
          id: body.id,
          result: {
            structuredContent: result,
            content: [{ type: 'text', text: JSON.stringify(result) }],
          },
        };
      }
      if (name === 'get_storyboard') {
        try {
          const board = handleGetStoryboard(
            ctx,
            args as { projectId: string; platform: 'ios' | 'android'; locale: string },
          );
          return {
            jsonrpc: '2.0',
            id: body.id,
            result: {
              structuredContent: board,
              content: [{ type: 'text', text: JSON.stringify(board) }],
            },
          };
        } catch (e) {
          const err = e as Error & { code?: string };
          if (err.code === 'RESOURCE_NOT_FOUND') {
            return {
              jsonrpc: '2.0',
              id: body.id,
              result: { isError: true, content: [{ type: 'text', text: 'RESOURCE_NOT_FOUND' }] },
            };
          }
          throw e;
        }
      }
      return res.code(404).send({
        jsonrpc: '2.0',
        id: body.id,
        error: { code: -32601, message: `Unknown tool: ${name}` },
      });
    }

    return res.code(404).send({ error: 'unknown_method', method });
  });
}