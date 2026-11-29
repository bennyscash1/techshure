import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { ogHtmlPlugin } from './config/og-html';
import { blogBuildPlugin } from './config/blog-build';

type Handler = (request: Request) => Response | Promise<Response>;
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

// API routes served during `vite dev`, using the same handlers Vercel runs. "$1" takes the first group.
const API_ROUTES: [RegExp, string][] = [
  [/^\/api\/contact$/, '/api/contact.ts'],
  [/^\/api\/chat$/, '/api/chat.ts'],
  [/^\/api\/blog$/, '/api/blog/index.ts'],
  [/^\/api\/blog\/[^/]+$/, '/api/blog/[slug].ts'],
  [/^\/api\/admin\/(login|logout|session|posts|upload)$/, '/api/admin/$1.ts'],
  [/^\/sitemap\.xml$/, '/api/sitemap.ts'],
];

function apiFile(path: string): string | undefined {
  for (const [re, file] of API_ROUTES) {
    const m = re.exec(path);
    if (m) return file.replace('$1', m[1] ?? '');
  }
  return undefined;
}

function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        const path = url.split('?')[0] ?? '';
        const file = apiFile(path);
        if (!file) return next();

        const fail = (status: number) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false }));
        };

        try {
          const mod = (await server.ssrLoadModule(file)) as Partial<Record<Method, Handler>>;
          const method = (['GET', 'POST', 'PUT', 'DELETE'] as const).find((m) => m === req.method);
          const handler = method ? mod[method] : undefined;
          if (!method || !handler) return fail(405);

          let body: Buffer | undefined;
          if (method !== 'GET') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            body = Buffer.concat(chunks);
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value);
          }
          headers.set('x-forwarded-for', req.socket.remoteAddress ?? 'local');

          const response = await handler(new Request(`http://${req.headers.host ?? '127.0.0.1'}${url}`, { method, headers, body }));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            if (key !== 'set-cookie') res.setHeader(key, value);
          });
          const cookies = response.headers.getSetCookie();
          if (cookies.length) res.setHeader('Set-Cookie', cookies);
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          console.error(err);
          fail(500);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Give the dev API the server-side vars from .env files (GEMINI_API_KEY, GMAIL_*, CONTACT_TO_EMAIL, BLOG_*, BLOB_*).
  // Vars already set in the shell win. None of these reach the browser bundle.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return {
    plugins: [react(), devApi(), ogHtmlPlugin(), blogBuildPlugin()],
    build: {
      rollupOptions: {
        // Two HTML entries for the same app: Hebrew (default) and English (/en). config/og-html.ts writes one copy per page.
        input: {
          index: fileURLToPath(new URL('./index.html', import.meta.url)),
          en: fileURLToPath(new URL('./en/index.html', import.meta.url)),
        },
      },
    },
  };
});
