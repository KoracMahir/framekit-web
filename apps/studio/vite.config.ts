import { defineConfig, type Plugin } from 'vite';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const site = 'http://127.0.0.1:5190';
const api = 'http://127.0.0.1:3001';
const DEV_STUDIO_EMAIL = 'alice@framekit.test';

/** Same as start.py local verify: sha256("local" + email).hexdigest() */
function startPyLocalMemberId(email: string) {
  return crypto.createHash('sha256').update(`local${email}`).digest('hex');
}

function redirect(res: ServerResponse, location: string) {
  res.writeHead(301, { Location: location });
  res.end();
}

function splitPathQuery(raw: string) {
  const path = raw.split('?')[0] ?? '';
  const qs = raw.includes('?') ? raw.slice(raw.indexOf('?')) : '';
  return { path, qs };
}

/** v19 HTML uses relative CSS/JS; document URL must end with / or *.html or assets 404 as Vite HTML. */
function v19DirectoryRedirects(
  prefixes: string[],
): (req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => void {
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const { path, qs } = splitPathQuery(req.url ?? '');
    if (path === '/') {
      redirect(res, `/landing/${qs}`);
      return;
    }
    for (const prefix of prefixes) {
      const dir = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
      if (path === dir) {
        redirect(res, `${dir}/${qs}`);
        return;
      }
      if (path === `${dir}/index` || path === `${dir}/index.html`) {
        redirect(res, `${dir}/${qs}`);
        return;
      }
    }
    next();
  };
}

function injectBaseHref(html: string, baseHref: string) {
  if (/<base\s/i.test(html)) return html;
  return html.replace(/<html([^>]*)>/i, `<html$1><base href="${baseHref}">`);
}

function studioDevPlugin(): Plugin {
  const memberId = startPyLocalMemberId(DEV_STUDIO_EMAIL);
  return {
    name: 'framekit-v19-dev',
    configureServer(server) {
      server.middlewares.use(v19DirectoryRedirects(['/studio', '/landing', '/account']));

      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const { path } = splitPathQuery(req.url ?? '');
        if (path !== '/studio/' && path !== '/landing/' && path !== '/account/') return next();

        const baseHref =
          path === '/studio/' ? '/studio/' : path === '/account/' ? '/account/' : '/landing/';
        const indexUrl = `${site}${baseHref}index.html`;

        try {
          let html = await fetch(indexUrl).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.text();
          });
          if (path === '/studio/' && !html.includes('data-member')) {
            html = html.replace('<html ', `<html data-member="${memberId}" `);
          }
          html = injectBaseHref(html, baseHref);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.statusCode = 200;
          res.end(html);
        } catch (e) {
          next(e);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [studioDevPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: '/studio/',
    proxy: {
      '/account/session': { target: api, changeOrigin: true },
      '/account/logout': { target: api, changeOrigin: true },
      '/account': { target: site, changeOrigin: true },
      '/studio': { target: site, changeOrigin: true },
      '/landing': { target: site, changeOrigin: true },
      '/assets': { target: site, changeOrigin: true },
      '/guides': { target: site, changeOrigin: true },
      '/phase1': { target: site, changeOrigin: true },
      '/wireframes': { target: site, changeOrigin: true },
      '/system': { target: site, changeOrigin: true },
    },
  },
});