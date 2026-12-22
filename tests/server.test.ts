import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';

let dir: string;
let clock: Date;
let app: ReturnType<typeof createApp>;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'tafels-'));
  clock = new Date('2026-12-22T10:00:00.000Z');
  app = createApp({ dataDir: dir, distDir: dir, now: () => (clock = new Date(clock.getTime() + 1)) });
});
afterEach(() => rm(dir, { recursive: true, force: true }));

const put = async (body: object) => {
  const res = await app.request('/api/save/speler', { method: 'PUT', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } });
  return { status: res.status, body: await res.json() };
};
const get = async () => (await app.request('/api/save/speler')).json();
const extras = async () => (await readdir(join(dir, 'backups/speler'))).filter((f) => f.includes('T'));
const save = (coins: number, updatedAt: number, more = {}) => ({ v: 3, coins, updatedAt, rounds: 1, diplomas: [], ...more });

describe('bewaren op de server', () => {
  it('telt het versienummer op en laat een verouderd apparaat niets overschrijven', async () => {
    expect((await put({ ...save(900, 1), _base: null, _device: 'a' })).body.rev).toBe(1);
    expect((await put({ ...save(750, 2), _base: 1, _device: 'a' })).body.rev).toBe(2);
    const stale = await put({ ...save(900, 3), _base: 1, _device: 'b' });
    expect(stale.status).toBe(409);
    expect(stale.body.save.coins).toBe(750);
    expect((await get()).coins).toBe(750);
    // wat geweigerd is, blijft wel bewaard
    expect(await extras()).toHaveLength(1);
    expect((await put({ ...save(760, 4), _base: 2, _device: 'b' })).status).toBe(200);
  });
  it('een nieuw apparaat met een leeg spel wist niets', async () => {
    await writeFile(join(dir, 'speler.json'), JSON.stringify(save(900, 1)));
    expect((await put({ ...save(0, 99), _base: null, _device: 'nieuw' })).status).toBe(409);
    expect((await get()).coins).toBe(900);
  });
  it('herkent een eigen bericht waarvan het antwoord niet aankwam', async () => {
    await put({ ...save(1, 1), _base: null, _device: 'a' });
    expect((await put({ ...save(2, 2), _base: null, _device: 'a' })).status).toBe(200);
    expect((await put({ ...save(3, 3), _base: 1, _device: 'a' })).status).toBe(200);
    // een ingehaald ouder bericht verandert niets meer
    expect((await put({ ...save(2, 2), _base: 1, _device: 'a' })).status).toBe(200);
    expect((await get()).coins).toBe(3);
    // maar niet als er een ander apparaat tussen zat
    await put({ ...save(4, 4), _base: 3, _device: 'b' });
    expect((await put({ ...save(5, 5), _base: 3, _device: 'a' })).status).toBe(409);
  });
  it('twee tegelijk: maar één wint', async () => {
    await put({ ...save(1, 1), _base: null, _device: 'a' });
    const r = await Promise.all(['b', 'c', 'd'].map((d, i) => put({ ...save(i, 5 + i), _base: 1, _device: d })));
    expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409]);
  });
  it('terugzetten wint altijd, met een kopie van wat er stond', async () => {
    await put({ ...save(900, 1, { rounds: 42 }), _base: null, _device: 'a' });
    expect((await put({ ...save(5, 2), _base: 0, _device: 'b', _force: true })).status).toBe(200);
    const [f] = await extras();
    expect(f).toMatch(/-terugzetten\.json$/);
    expect(JSON.parse(await readFile(join(dir, 'backups/speler', f), 'utf8')).rounds).toBe(42);
  });
  it('zet een kopie apart bij minder voortgang en bij een oude app', async () => {
    await put({ ...save(1, 1, { rounds: 9 }), _base: null, _device: 'a' });
    await put({ ...save(1, 2, { rounds: 3 }), _base: 1, _device: 'a' });
    await put(save(1, 3, { rounds: 3 }));
    await put(save(1, 4, { rounds: 3 }));
    expect((await extras()).map((f) => f.split('-').pop())).toEqual(['minder.json', 'oud.json']);
  });
  it('de lijst toont wat erin zit, en elke kopie is op te halen', async () => {
    await put({ ...save(900, 1, { rounds: 42, diplomas: [1, 2] }), _base: null, _device: 'a' });
    await put({ ...save(5, 2), _base: 1, _device: 'a', _force: true });
    const list = await (await app.request('/api/backups/speler')).json();
    expect(list.map((x: { why: string }) => x.why)).toEqual([null, 'terugzetten']);
    expect(list[1]).toMatchObject({ rounds: 42, diplomas: 2, coins: 900 });
    expect((await (await app.request(`/api/backups/speler/${list[1].date}`)).json()).coins).toBe(900);
    expect((await app.request('/api/backups/speler/..%2Fspeler')).status).toBe(400);
  });
  it('de dagkopie volgt de Nederlandse datum', async () => {
    clock = new Date('2026-12-22T23:30:00.000Z');
    await put({ ...save(1, 1), _base: null, _device: 'a' });
    expect(await readdir(join(dir, 'backups/speler'))).toEqual(['2026-12-23.json']);
  });
});
