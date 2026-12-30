import type Provider from 'oidc-provider';
import type { FastifyInstance } from 'fastify';
import { testUsers } from '@framekit/services';
import { config } from './config.js';

export function registerInteraction(app: FastifyInstance, provider: Provider) {
  app.get('/interaction/:uid', async (req, res) => {
    try {
      const details = await provider.interactionDetails(req.raw, res.raw);
      const { prompt, params } = details;

      if (prompt.name === 'login') {
        const hint = String(params.login_hint ?? testUsers[0].email);
        const user = testUsers.find((u) => u.email === hint) ?? testUsers[0];
        const result = { login: { accountId: user.id } };
        return provider.interactionFinished(req.raw, res.raw, result, { mergeWithLastSubmission: false });
      }

      if (prompt.name === 'consent') {
        const accountId = details.session?.accountId;
        const clientId = String(params.client_id ?? '');
        if (!accountId) {
          return res.code(400).send({ error: 'missing_account' });
        }
        const grant = new provider.Grant({ accountId, clientId });
        const rawResource = params.resource;
        const resources = Array.isArray(rawResource)
          ? rawResource
          : rawResource
            ? [rawResource]
            : [];
        for (const resource of resources) {
          grant.addResourceScope(String(resource), 'projects.read proposals.write');
        }
        grant.addOIDCScope('openid projects.read proposals.write offline_access');
        grant.addOIDCClaims(['sub', 'email']);
        const grantId = await grant.save();
        return provider.interactionFinished(
          req.raw,
          res.raw,
          { consent: { grantId } },
          { mergeWithLastSubmission: true },
        );
      }

      return res.code(501).send({ error: 'unsupported_interaction', prompt: prompt.name });
    } catch (err) {
      req.log.error(err);
      return res.code(500).send({ error: 'interaction_failed' });
    }
  });

  app.get('/oauth/callback/manual', async (req, res) => {
    const qs = req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    return res.type('text/html').send(`<!doctype html><html><body><p>OAuth callback received.${qs ? ' Return to the test client.' : ''}</p><code>${qs}</code></body></html>`);
  });
}