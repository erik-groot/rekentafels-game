// De app zelf (zonder poort), zodat hij ook te testen is. `index.js` start hem.
//
// Bewaren gaat met een versienummer. Het bestand krijgt er drie velden bij:
//   _rev     telt bij elke keer bewaren op
//   _device  het apparaat dat als laatste bewaarde
//   _from    het versienummer vlak voordat dit apparaat aan zijn reeks begon
// Een apparaat stuurt mee op welke versie het verder speelde (_base). Klopt die niet meer,
// dan speelde er intussen iemand op een ander apparaat: 409, met de huidige versie erbij.
// Zo kan een apparaat dat nog openstond nooit stilletjes nieuwere voortgang overschrijven.
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const PROFILE_RE = /^[a-z0-9-]{1,32}$/;
/** Dagkopie "2026-12-22", of een extra kopie "2026-12-22T101530123-terugzetten". */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const EXTRA_RE = /^\d{4}-\d{2}-\d{2}T\d{9}-(terugzetten|minder|ander|oud)$/;
const KEEP_DAYS = 30;
const KEEP_EXTRA = 30;
const TIME_ZONE = 'Europe/Amsterdam';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** Nederlandse datum en tijd: "2026-12-22 10:15:30". */
const localTime = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE, dateStyle: 'short', timeStyle: 'medium' }).format(d);

let tmpCount = 0;
async function writeAtomic(file, text) {
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${tmpCount++}.tmp`;
  await writeFile(tmp, text);
  await rename(tmp, file); // atomair: nooit een half geschreven bestand
}

async function readOrNull(file) {
  try {
    return await readFile(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

const count = (x) => (Array.isArray(x) ? x.length : 0);
/** Duidelijk minder voortgang dan wat er stond? */
const isLess = (next, cur) => (next.rounds ?? 0) < (cur.rounds ?? 0) || count(next.diplomas) < count(cur.diplomas);

export function createApp({ dataDir, distDir, now = () => new Date() }) {
  const app = new Hono();
  const saveFile = (profile) => join(dataDir, `${profile}.json`);
  const backupDir = (profile) => join(dataDir, 'backups', profile);

  async function backupIds(profile) {
    try {
      return (await readdir(backupDir(profile))).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  /** Kopie wegschrijven en de oudste van die soort opruimen. */
  async function writeCopy(profile, id, text) {
    await writeAtomic(join(backupDir(profile), `${id}.json`), text);
    const [re, keep] = DAY_RE.test(id) ? [DAY_RE, KEEP_DAYS] : [EXTRA_RE, KEEP_EXTRA];
    const ids = (await backupIds(profile)).filter((x) => re.test(x)).sort();
    for (const old of ids.slice(0, Math.max(0, ids.length - keep))) await unlink(join(backupDir(profile), `${old}.json`)).catch(() => {});
  }
  const dailyCopy = (profile, text) => writeCopy(profile, localTime(now()).slice(0, 10), text);
  /** Een extra kopie apart zetten, voordat hij overschreven of geweigerd wordt. */
  function setAside(profile, text, why) {
    const d = now();
    const [day, time] = localTime(d).split(' ');
    return writeCopy(profile, `${day}T${time.replaceAll(':', '')}${String(d.getMilliseconds()).padStart(3, '0')}-${why}`, text);
  }

  // Per profiel één keer bewaren tegelijk: lezen, vergelijken en schrijven horen bij elkaar.
  const queues = new Map();
  function inTurn(profile, job) {
    const run = (queues.get(profile) ?? Promise.resolve()).then(job);
    queues.set(profile, run.catch(() => {}));
    return run;
  }

  app.get('/api/health', (c) => c.json({ ok: true }));

  app.get('/api/save/:profile', async (c) => {
    const profile = c.req.param('profile');
    if (!PROFILE_RE.test(profile)) return c.json({ error: 'ongeldig profiel' }, 400);
    const text = await readOrNull(saveFile(profile));
    if (text === null) return c.json(null, 404);
    return c.body(text, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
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
      if (!isObj(body) || typeof body.updatedAt !== 'number') return c.json({ error: 'onverwacht formaat' }, 400);
      const { _base, _force, _device, _rev, _from, ...save } = body;

      return inTurn(profile, async () => {
        const text = await readOrNull(saveFile(profile));
        let cur = null;
        try {
          const parsed = text === null ? null : JSON.parse(text);
          if (isObj(parsed)) cur = parsed;
        } catch {
          // Kapot bestand op de server: het apparaat heeft de goede versie.
        }
        const rev = cur?._rev ?? 0;
        // Een oude versie van de app (nog uit de cache) stuurt geen _base mee.
        const oldApp = _base === undefined;
        // Het antwoord op zijn vorige bericht kwam niet aan: dan is alles sinds _base van hemzelf.
        const sameDevice = !!cur && !!_device && cur._device === _device && (_base ?? 0) >= (cur._from ?? rev);

        if (cur && !_force && !oldApp && _base !== rev) {
          if (!sameDevice) {
            await setAside(profile, JSON.stringify(save), 'ander');
            return c.json({ error: 'verouderd', rev, save: cur }, 409);
          }
          // Eigen bericht dat door een later bericht is ingehaald: niets meer te doen.
          if (save.updatedAt < cur.updatedAt) return c.json({ ok: true, rev });
        }
        // Eerst apart zetten, dan pas overschrijven.
        if (cur && _force) await setAside(profile, text, 'terugzetten');
        else if (cur && oldApp && cur._device) await setAside(profile, text, 'oud');
        else if (cur && isLess(save, cur)) await setAside(profile, text, 'minder');

        const next = { ...save, _rev: rev + 1 };
        if (_device) {
          next._device = _device;
          next._from = cur?._device === _device && !_force ? (cur._from ?? rev) : rev;
        }
        const out = JSON.stringify(next);
        await writeAtomic(saveFile(profile), out);
        await dailyCopy(profile, out).catch((err) => console.error('dagkopie mislukt', err));
        return c.json({ ok: true, rev: next._rev });
      });
    },
  );

  // Lijst met kopieën (nieuwste eerst), voor het ouderscherm.
  app.get('/api/backups/:profile', async (c) => {
    const profile = c.req.param('profile');
    if (!PROFILE_RE.test(profile)) return c.json({ error: 'ongeldig profiel' }, 400);
    const ids = (await backupIds(profile)).filter((x) => DAY_RE.test(x) || EXTRA_RE.test(x));
    const list = await Promise.all(
      ids.map(async (id) => {
        let s = {};
        try {
          s = JSON.parse(await readFile(join(backupDir(profile), `${id}.json`), 'utf8')) ?? {};
        } catch {
          // onleesbaar: toon hem zonder inhoud
        }
        return { date: id, why: EXTRA_RE.exec(id)?.[1] ?? null, rounds: s.rounds ?? 0, diplomas: count(s.diplomas), coins: s.coins ?? 0 };
      }),
    );
    // Een dagkopie is van het eind van die dag: die komt boven de extra kopieën van dezelfde dag.
    const key = (x) => (x.why ? x.date : `${x.date}U`);
    list.sort((a, b) => key(b).localeCompare(key(a)));
    return c.json(list, 200, { 'cache-control': 'no-store' });
  });

  app.get('/api/backups/:profile/:date', async (c) => {
    const { profile, date } = c.req.param();
    if (!PROFILE_RE.test(profile) || !(DAY_RE.test(date) || EXTRA_RE.test(date))) return c.json({ error: 'ongeldig' }, 400);
    const text = await readOrNull(join(backupDir(profile), `${date}.json`));
    if (text === null) return c.json(null, 404);
    return c.body(text, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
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

  return app;
}
