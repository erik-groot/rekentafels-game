import type { AreaId, DecorId, Species } from './catalog';
import { emptySave, parseSave, pickNewer, type SaveData } from './save';
import * as world from './world';

// Met #demo achter het adres speel je in een apart profiel met veel muntjes,
// zodat je alles kunt uitproberen zonder de opvang van je dochter te veranderen.
export const DEMO = typeof location !== 'undefined' && location.hash.includes('demo');
const PROFILE = DEMO ? 'demo' : 'speler';
const LOCAL_KEY = `tafelspel:${PROFILE}`;
const API = `/api/save/${PROFILE}`;

function loadLocal(): SaveData | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? parseSave(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function initial(): SaveData {
  const s = loadLocal() ?? emptySave();
  if (DEMO && s.coins < 500) s.coins = 2000;
  return s;
}

export const game: SaveData = $state(initial());

let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pending: SaveData | null = null;

async function pushRemote(data: SaveData) {
  try {
    await fetch(API, {
      method: 'PUT',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    // Offline of server niet bereikbaar: de iPad heeft het nog lokaal,
    // de volgende wijziging probeert het opnieuw.
  }
}

/** Roep aan na elke wijziging: bewaart lokaal en (iets later) op de server. */
export function persist() {
  game.updatedAt = Date.now();
  const snapshot = $state.snapshot(game) as SaveData;
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
  } catch {
    /* opslag vol of geblokkeerd */
  }
  clearTimeout(pushTimer);
  pending = snapshot;
  pushTimer = setTimeout(flush, 1500);
}

function flush() {
  clearTimeout(pushTimer);
  if (pending) void pushRemote(pending);
  pending = null;
}

// App naar de achtergrond (of dicht)? Meteen de back-up versturen.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  window.addEventListener('pagehide', flush);
}

/** Bij het opstarten: haal de back-up op en neem de nieuwste versie. */
export async function syncFromServer() {
  try {
    const res = await fetch(API, { cache: 'no-store' });
    if (res.status === 404) {
      if (game.updatedAt > 0) await pushRemote($state.snapshot(game) as SaveData);
      return;
    }
    if (!res.ok) return;
    const remote = parseSave(await res.json());
    const local = $state.snapshot(game) as SaveData;
    const newer = pickNewer(local, remote);
    if (newer !== local) {
      Object.assign(game, newer);
      localStorage.setItem(LOCAL_KEY, JSON.stringify(newer));
    } else if (!remote || local.updatedAt > remote.updatedAt) {
      await pushRemote(local);
    }
  } catch {
    /* offline */
  }
}

export function addCoins(n: number) {
  if (n <= 0) return;
  game.coins += n;
  persist();
}

export function addHearts(n: number) {
  game.hearts += n;
  persist();
}

export function finishRound(table: number, stars: number, bonus: number) {
  game.rounds += 1;
  game.coins += bonus;
  const key = String(table);
  if ((game.bestStars[key] ?? 0) < stars) game.bestStars[key] = stars;
  persist();
}

export function toggleSound() {
  game.sound = !game.sound;
  persist();
}

function run(r: world.Result): world.Result {
  if (r.ok) persist();
  return r;
}

export const buyArea = (area: AreaId) => run(world.buyArea(game, area));
export const buyDecor = (item: DecorId) => run(world.buyDecor(game, item));
export const buyAnimal = (species: Species, area: AreaId) => run(world.buyAnimal(game, species, area));
export const placeDecor = (area: AreaId, slot: string, item: DecorId) => run(world.placeDecor(game, area, slot, item));
export const removeDecor = (area: AreaId, slot: string) => run(world.removeDecor(game, area, slot));
