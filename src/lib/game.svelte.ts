import type { AreaId, DecorId, Species } from './catalog';
import * as goals from './goals';
import { applyResult, recordAnswer, type Level, type Question } from './learn';
import { REWARD } from './rewards';
import { emptySave, parseSave, pickNewer, type SaveData, type Settings } from './save';
import * as world from './world';

// Met #demo achter het adres speel je in een apart profiel met veel muntjes,
// zodat je alles kunt uitproberen zonder de echte opvang te veranderen.
export const DEMO = typeof location !== 'undefined' && location.hash.includes('demo');
export const PROFILE = DEMO ? 'demo' : 'speler';
const LOCAL_KEY = `tafelspel:${PROFILE}`;
const API = `/api/save/${PROFILE}`;

// De openbare versie (GitHub Pages) heeft geen server: daar blijft alles op het
// apparaat zelf, en heeft iedereen die het spel opent dus vanzelf een eigen opvang.
export const SERVER_SYNC = import.meta.env.VITE_SYNC !== 'off';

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

/** Roep aan na elke wijziging: bewaart lokaal en (iets later) op de server, als die er is. */
export function persist() {
  game.updatedAt = Date.now();
  const snapshot = $state.snapshot(game) as SaveData;
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
  } catch {
    /* opslag vol of geblokkeerd */
  }
  if (!SERVER_SYNC) return;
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
  if (!SERVER_SYNC) return;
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

/** Na elk eerste antwoord op een som: beheersing bijwerken. */
export function noteAnswer(q: Question, correct: boolean, ms: number) {
  recordAnswer(game.facts, q, correct, ms, Date.now());
  persist();
}

export interface RoundOutcome {
  newStars: number;
  starCoins: number;
  /** verdiend dier (diploma of mix), wacht op een plekje */
  animal: Species | null;
  diploma: boolean;
  /** verdiende diplomagebouwen */
  areas: AreaId[];
}

/** Einde van een ronde: sterren, bonus, diploma en verdiende dieren. */
export function completeRound(level: Level, stars: number, mistakes: number, bonus: number): RoundOutcome {
  const { newStars, diploma } = applyResult(game, level, stars, mistakes);
  const starCoins = newStars * REWARD.newStar;
  game.coins += bonus + starCoins;
  game.rounds += 1;
  let animal: Species | null = null;
  let areas: AreaId[] = [];
  if (diploma && level.type === 'diploma') {
    animal = goals.grantDiploma(game, level.table);
    areas = goals.grantDiplomaAreas(game);
  }
  if (level.type === 'mix' && stars >= 1) animal = goals.grantMixAnimal(game, level.id);
  persist();
  return { newStars, starCoins, animal, diploma, areas };
}

export function petAnimal(id: string): boolean {
  const ok = goals.pet(game, id, new Date());
  if (ok) persist();
  return ok;
}

export function toggleSound() {
  game.sound = !game.sound;
  persist();
}

export function updateSettings(patch: Partial<Settings>) {
  Object.assign(game.settings, patch);
  persist();
}

export function markOnboarded() {
  game.onboarded = true;
  persist();
}

/** Een back-up terugzetten (ouderscherm). */
export function restoreSave(raw: unknown): boolean {
  const data = parseSave(raw);
  if (!data) return false;
  Object.assign(game, data);
  persist();
  return true;
}


function run(r: world.Result): world.Result {
  if (r.ok) persist();
  return r;
}

export const buyArea = (area: AreaId) => run(world.buyArea(game, area));
export const buyDecor = (item: DecorId) => run(world.buyDecor(game, item));
export const buyAnimal = (species: Species, area: AreaId) => run(world.buyAnimal(game, species, area));
export function placeDecor(area: AreaId, item: DecorId, x: number, y: number, view?: world.View) {
  const r = world.placeDecor(game, area, item, x, y, view);
  if (r.ok) persist();
  return r;
}
export const moveDecor = (area: AreaId, id: string, x: number, y: number, view?: world.View) =>
  run(world.moveDecor(game, area, id, x, y, view));
export const flipDecor = (area: AreaId, id: string) => run(world.flipDecor(game, area, id));
export const removeDecor = (area: AreaId, id: string) => run(world.removeDecor(game, area, id));
export const adoptPending = (index: number, area: AreaId) => run(goals.adoptPending(game, index, area));
export const renameAnimal = (id: string, name: string) => run(goals.renameAnimal(game, id, name));
export const moveAnimal = (id: string, area: AreaId) => run(goals.moveAnimal(game, id, area));
