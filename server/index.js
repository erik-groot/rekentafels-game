// Kleine server voor de Mac Mini: serveert de gebouwde app (dist/) en bewaart
// een back-up van de spelvoortgang in data/<profiel>.json, plus één kopie per dag
// in data/backups/<profiel>/<datum>.json (de laatste 30 dagen).
// Start: `npm start` (na `npm run build`). Luistert standaard alleen op
// 127.0.0.1; `tailscale serve` maakt hem bereikbaar via HTTPS in je tailnet.
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const dataDir = resolve(process.env.DATA_DIR ?? join(root, 'data'));
const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? '127.0.0.1';

const PROFILE_RE = /^[a-z0-9-]{1,32}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEEP_DAYS = 30;

const today = () => new Date().toISOString().slice(0, 10);

async function writeAtomic(file, text) {
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, text);
  await rename(tmp, file); // atomair: nooit een half geschreven bestand
}

/** Dagkopie bijwerken en oude kopieën opruimen. */
async function dailyBackup(profile, text) {
  const dir = join(dataDir, 'backups', profile);
  await writeAtomic(join(dir, `${today()}.json`), text);
  const files = (await readdir(dir)).filter((f) => DATE_RE.test(f.replace(/\.json$/, ''))).sort();
  for (const old of files.slice(0, Math.max(0, files.length - KEEP_DAYS))) await unlink(join(dir, old)).catch(() => {});
}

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
    const text = JSON.stringify(body);
    await writeAtomic(join(dataDir, `${profile}.json`), text);
    await dailyBackup(profile, text).catch((err) => console.error('dagkopie mislukt', err));
    return c.json({ ok: true });
  },
);

// Lijst met dagkopieën (nieuwste eerst), voor het ouderscherm.
app.get('/api/backups/:profile', async (c) => {
  const profile = c.req.param('profile');
  if (!PROFILE_RE.test(profile)) return c.json({ error: 'ongeldig profiel' }, 400);
  const dir = join(dataDir, 'backups', profile);
  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => DATE_RE.test(f.replace(/\.json$/, '')));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const list = await Promise.all(
    files.map(async (f) => ({ date: f.replace(/\.json$/, ''), size: (await stat(join(dir, f))).size })),
  );
  list.sort((a, b) => b.date.localeCompare(a.date));
  return c.json(list, 200, { 'cache-control': 'no-store' });
});

app.get('/api/backups/:profile/:date', async (c) => {
  const { profile, date } = c.req.param();
  if (!PROFILE_RE.test(profile) || !DATE_RE.test(date)) return c.json({ error: 'ongeldig' }, 400);
  try {
    const text = await readFile(join(dataDir, 'backups', profile, `${date}.json`), 'utf8');
    return c.body(text, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  } catch (err) {
    if (err.code === 'ENOENT') return c.json(null, 404);
    throw err;
  }
});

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
