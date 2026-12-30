import crypto from 'node:crypto';
import cookie from '@fastify/cookie';
import type { FastifyInstance } from 'fastify';
import { defaultDevStudioEmail, startPyLocalMemberId } from '@framekit/services';
import { config } from './config.js';

const COOKIE_NAME = 'fkLocal';
const sessions = new Map<string, { id: string; email: string }>();

function issueSession(email: string) {
  const token = crypto.randomUUID();
  const id = startPyLocalMemberId(email);
  sessions.set(token, { id, email });
  return { token, user: { id, email } };
}

export async function registerLocalAccount(app: FastifyInstance) {
  await app.register(cookie);

  app.get('/account/session', async (req, reply) => {
    const token = req.cookies[COOKIE_NAME];
    let user = token ? sessions.get(token) ?? null : null;

    if (!user && config.env === 'local') {
      const { token: t, user: u } = issueSession(defaultDevStudioEmail);
      reply.setCookie(COOKIE_NAME, t, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
      user = u;
    }

    return { user, local: config.env === 'local' };
  });

  app.post('/account/logout', async (req, reply) => {
    const token = req.cookies[COOKIE_NAME];
    if (token) sessions.delete(token);
    reply.clearCookie(COOKIE_NAME, { path: '/' });
    return { ok: true };
  });
}