// Kleine server voor de Mac Mini: serveert de gebouwde app (dist/) en bewaart
// een back-up van de spelvoortgang in data/<profiel>.json.
// Start: `npm start` (na `npm run build`). Luistert standaard alleen op
// 127.0.0.1; `tailscale serve` maakt hem bereikbaar via HTTPS in je tailnet.
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const dataDir = resolve(process.env.DATA_DIR ?? join(root, 'data'));
const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? '127.0.0.1';

const PROFILE_RE = /^[a-z0-9-]{1,32}$/;

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/save/:profile', async (c) => {
  const profile = c.req.param('profile');
  if (!PROFILE_RE.test(profile)) return c.json({ error: 'ongeldig profiel' }, 400);
  try {
    const text = await readFile(join(dataDir, `${profile}.json`), 'utf8');
    return c.body(text, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  } catch (err) {
    if (err.code === 'ENOENT') return c.json(null, 404);
    throw err;
  }
});

app.put(
  '/api/save/:profile',
  bodyLimit({ maxSize: 1024 * 1024, onError: (c) => c.json({ error: 'te groot' }, 413) }),
  async (c) => {
    const profile = c.req.param('profile');
    if (!PROFILE_RE.test(profile)) return c.json({ error: 'ongeldig profiel' }, 400);
    let body;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: 'geen geldige JSON' }, 400);
    }
    if (!body || typeof body !== 'object' || typeof body.updatedAt !== 'number') {
      return c.json({ error: 'onverwacht formaat' }, 400);
    }
    await mkdir(dataDir, { recursive: true });
    const file = join(dataDir, `${profile}.json`);
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(body));
    await rename(tmp, file); // atomair: nooit een half geschreven bestand
    return c.json({ ok: true });
  },
);

// De service worker en het manifest mogen nooit lang gecachet worden,
// anders komen updates niet aan op de iPad.
app.use('*', async (c, next) => {
  await next();
  const p = c.req.path;
  if (p === '/sw.js' || p === '/index.html' || p === '/' || p.endsWith('.webmanifest')) {
    c.header('cache-control', 'no-cache');
  } else if (p.startsWith('/assets/')) {
    c.header('cache-control', 'public, max-age=31536000, immutable');
  }
});

app.use('*', serveStatic({ root: distDir }));
// Alles wat geen bestand is: de app zelf (single page app).
app.get('*', serveStatic({ root: distDir, path: 'index.html' }));

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`Tafelspel draait op http://${info.address}:${info.port}`);
});
