import type { AreaId, DecorId, Species } from './catalog';
import * as goals from './goals';
import { applyResult, boltReady, dayOf, isHelpedKind, isSpeedRound, recordAnswer, type AnswerNews, type Level, type Question } from './learn';
import { REWARD } from './rewards';
import { emptySave, parseSave, pickNewer, type SaveData, type Settings } from './save';
import * as village from './village';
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

/** Na elk eerste antwoord op een som: beheersing bijwerken. Sommen van Slim rekenen reken je
 *  met hulp uit: die tellen niet mee. */
export function noteAnswer(q: Question, correct: boolean, ms: number): AnswerNews {
  if (isHelpedKind(q.kind)) return { stuck: false, remembered: false };
  const news = recordAnswer(game.facts, q, correct, ms, Date.now());
  persist();
  return news;
}

export interface RoundOutcome {
  newStars: number;
  starCoins: number;
  /** verdiend dier (diploma of mix), wacht op een plekje */
  animal: Species | null;
  diploma: boolean;
  /** verdiende diplomagebouwen */
  areas: AreaId[];
  /** tafels met een nieuw bliksemdiploma */
  bolts: number[];
  /** Vlot: hoeveel bliksemsnel de vorige keer (null: eerste keer) */
  prevFast: number | null;
}

/** Einde van een ronde: sterren, bonus, diploma en verdiende dieren. */
export function completeRound(level: Level, stars: number, mistakes: number, bonus: number, fast = 0): RoundOutcome {
  const { newStars, diploma } = applyResult(game, level, stars, mistakes);
  const starCoins = newStars * REWARD.newStar;
  game.coins += bonus + starCoins;
  game.rounds += 1;
  const today = dayOf(Date.now());
  game.log[today] = (game.log[today] ?? 0) + 1;
  let animal: Species | null = null;
  let areas: AreaId[] = [];
  if (diploma && level.type === 'diploma') {
    animal = goals.grantDiploma(game, level.table);
    areas = goals.grantDiplomaAreas(game);
  }
  if (level.type === 'mix' && stars >= 1) animal = goals.grantMixAnimal(game, level.id);
  // Vlot: vergelijk met je eigen vorige keer, nooit met een klok.
  let prevFast: number | null = null;
  if (level.type === 'step' && isSpeedRound(level)) {
    const key = String(level.table);
    prevFast = game.lastFast[key] ?? null;
    game.lastFast[key] = fast;
  }
  // Bliksemdiploma: alle sommen van een tafel zitten stevig en vlot. Dat kan na elke ronde.
  const bolts = game.diplomas.filter((t) => !game.bolts.includes(t) && boltReady(game, t));
  if (bolts.length) {
    game.bolts.push(...bolts);
    game.coins += bolts.length * REWARD.bolt;
  }
  persist();
  return { newStars, starCoins, animal, diploma, areas, bolts, prevFast };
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
export const buyUpgrade = (area: AreaId) => run(world.buyUpgrade(game, area));

// --- het dorp ---
function keep<R extends { ok: boolean }>(r: R): R {
  if (r.ok) persist();
  return r;
}
const now = () => new Date();
export const setCompanions = (ids: string[]) => keep(village.setCompanions(game, ids));
export const buyIceCream = (cone: village.Cone, scoops: village.Flavor[], topping: village.Topping) =>
  keep(village.buyIceCream(game, cone, scoops, topping));
export const bakeCookies = (shape: village.CookieShape, icing: village.Icing, n: number) => keep(village.bakeCookies(game, shape, icing, n));
export const feed = (animalId: string, index: number) => keep(village.feed(game, animalId, index, now()));
export const checkup = (animalId: string, weight: number, height: number) => keep(village.checkup(game, animalId, weight, height, now()));
export const wash = (animalId: string) => keep(village.wash(game, animalId, now()));
export const buyAccessory = (id: village.AccessoryId) => keep(village.buyAccessory(game, id));
export const wear = (animalId: string, slot: village.Slot, id: village.AccessoryId | null) => keep(village.wear(game, animalId, slot, id));
export const play = (animalId: string, toy: village.Toy) => keep(village.play(game, animalId, toy, now()));
export const gym = (animalId: string, mistakes: number) => keep(village.gym(game, animalId, mistakes, now()));
export const learnTrick = (animalId: string, trick: village.TrickId) => keep(village.learnTrick(game, animalId, trick));
export const harvest = (what: Exclude<village.Produce, 'lolly'>) => keep(village.harvest(game, what, now()));
export const readBook = (id: string, total: number) => keep(village.readBook(game, id, total));
export const findConstellation = (id: string) => keep(village.findConstellation(game, id));
export const crown = (animalId: string) => keep(village.crown(game, animalId, now()));
export const dream = (animalId: string) => keep(village.dream(game, animalId, now()));
/** Cadeaus van de Dorpspas zijn getoond. */
export function seePassGifts() {
  for (const g of village.passGiftsWaiting(game)) game.passSeen.push(g);
  persist();
}
