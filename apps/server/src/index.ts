import Fastify from 'fastify';
import cors from '@fastify/cors';
import formbody from '@fastify/formbody';
import middie from '@fastify/middie';
import { config } from './config.js';
import { createOAuthProvider } from './oauth.js';
import { registerApi } from './api.js';
import { registerMcp } from './mcp.js';
import { registerDevToken } from './dev-token.js';
import { registerInteraction } from './interaction.js';
import { registerLocalAccount } from './local-account.js';

const app = Fastify({ logger: true, bodyLimit: 2_000_000 });
const provider = createOAuthProvider();

await app.register(cors, { origin: true, credentials: true });
await app.register(formbody);
await app.register(middie);
const oauthHandler = provider.callback();
const oauthPrefixes = ['/auth', '/token', '/jwks', '/reg', '/device'];
app.use((req, res, next) => {
  const path = (req.url ?? '').split('?')[0] ?? '';
  if (path.startsWith('/.well-known/oauth-protected-resource')) return next();
  const isOidc =
    oauthPrefixes.some((p) => path === p || path.startsWith(`${p}/`)) ||
    path === '/.well-known/openid-configuration' ||
    path.startsWith('/.well-known/openid-configuration/') ||
    path === '/.well-known/oauth-authorization-server' ||
    path.startsWith('/.well-known/oauth-authorization-server/');
  if (isOidc) oauthHandler(req, res, next);
  else next();
});

await registerLocalAccount(app);
await registerApi(app);
await registerMcp(app);
await registerDevToken(app, provider);
await registerInteraction(app, provider);

app.get('/', async () => ({
  name: 'FrameKit Phase 1 server',
  issuer: config.issuer,
  mcp: config.mcpResource,
  docs: 'docs/06-mcp.md',
}));

try {
  await app.listen({ host: config.host, port: config.port });
  console.log(`FrameKit server listening on http://${config.host}:${config.port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}