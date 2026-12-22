import type { AreaId, DecorId, Species } from './catalog';
import * as goals from './goals';
import { applyResult, boltReady, dayOf, isHelpedKind, isSpeedRound, recordAnswer, type AnswerNews, type Level, type Question } from './learn';
import { REWARD } from './rewards';
import { emptySave, isSaveFile, parseSave, type SaveData, type Settings } from './save';
import { mergeSaves } from './sync';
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

// ---------- bewaren en gelijk lopen met de server ----------
//
// Elk apparaat (en elk tabblad) bewaart eerst lokaal. Naar de server gaat het met het
// versienummer waarop dit apparaat verder speelde. Is de server intussen verder, dan was
// er een ander apparaat bezig: dan nemen we diens huis over en voegen we het leren samen
// (mergeSaves). Een apparaat dat nog openstond kan zo nooit nieuwere voortgang wissen.

const SYNC_KEY = `${LOCAL_KEY}:sync`;
const BEFORE_RESTORE_KEY = `${LOCAL_KEY}:voor-terugzetten`;

interface SyncMeta {
  device: string;
  /** versie op de server waarop we verder spelen (null: nog nooit gezien) */
  rev: number | null;
  /** nog niet verstuurde wijzigingen */
  dirty: boolean;
  /** alle muntjes die hier ooit verdiend zijn, en tot hoever de server dat weet */
  earned: number;
  acked: number;
  /** een back-up teruggezet: die wint altijd */
  force: boolean;
  /** bestand van voor deze manier van bewaren: één keer wint nog de nieuwste */
  legacy: boolean;
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeRaw(key: string, text: string): boolean {
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    return false; // opslag vol of geblokkeerd
  }
}
function parseRaw(raw: string | null): SaveData | null {
  try {
    return raw ? parseSave(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Precies wat we zelf het laatst bewaarden: staat er iets anders, dan schreef een ander tabblad. */
let lastRaw = readRaw(LOCAL_KEY);

function initial(): SaveData {
  const s = parseRaw(lastRaw) ?? emptySave();
  if (DEMO && s.coins < 500) s.coins = 2000;
  return s;
}

export const game: SaveData = $state(initial());

/** ready: de server heeft geantwoord (of we wachten niet langer). taken: hoe vaak een andere versie is overgenomen. */
export const sync = $state({ ready: !SERVER_SYNC, taken: 0 });

let memoryMeta: SyncMeta = {
  device: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`,
  rev: null,
  dirty: false,
  earned: 0,
  acked: 0,
  force: false,
  legacy: game.updatedAt > 0,
};
/** Altijd uit de opslag: tabbladen delen deze gegevens. */
function getMeta(): SyncMeta {
  try {
    const m = JSON.parse(readRaw(SYNC_KEY) ?? 'null') as SyncMeta | null;
    if (m && typeof m.device === 'string') memoryMeta = m;
  } catch {
    /* onleesbaar: die in het geheugen klopt nog */
  }
  return { ...memoryMeta };
}
function setMeta(patch: Partial<SyncMeta>) {
  memoryMeta = { ...getMeta(), ...patch };
  writeRaw(SYNC_KEY, JSON.stringify(memoryMeta));
}

let lastCoins = game.coins;

/** Vervang het hele spel. Ook velden die het nieuwe bestand niet heeft (zoals `royal`) verdwijnen. */
function replaceGame(next: SaveData) {
  for (const k of Object.keys(game)) if (!(k in next)) delete (game as unknown as Record<string, unknown>)[k];
  Object.assign(game, next);
  lastCoins = game.coins;
}

function writeLocal() {
  const text = JSON.stringify($state.snapshot(game));
  if (writeRaw(LOCAL_KEY, text)) lastRaw = text;
}

let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pushing = false;

function schedulePush(ms = 1500) {
  if (!SERVER_SYNC) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void push(), ms);
}

/** Roep aan na elke wijziging: bewaart lokaal en (iets later) op de server, als die er is. */
export function persist() {
  const gained = Math.max(0, game.coins - lastCoins);
  const stored = readRaw(LOCAL_KEY);
  if (stored !== lastRaw) {
    // Een ander tabblad was ons voor: ga verder op wat daar bewaard is.
    const other = parseRaw(stored);
    if (other) {
      replaceGame(mergeSaves(other, $state.snapshot(game) as SaveData, gained));
      sync.taken++;
    }
  }
  lastCoins = game.coins;
  game.updatedAt = Math.max(Date.now(), game.updatedAt + 1);
  writeLocal();
  if (!SERVER_SYNC) return;
  setMeta({ dirty: true, earned: getMeta().earned + gained });
  schedulePush();
}

/** Verstuur wat nog niet op de server staat. `leaving`: de app gaat dicht, wacht nergens op. */
async function push(leaving = false): Promise<void> {
  if (!SERVER_SYNC || (pushing && !leaving)) return;
  const meta = getMeta();
  if (!meta.dirty) return;
  clearTimeout(pushTimer);
  pushing = true;
  const sent = $state.snapshot(game) as SaveData;
  let again: number | null = null;
  try {
    const res = await fetch(API, {
      method: 'PUT',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...sent, _base: meta.rev, _device: meta.device, ...(meta.force ? { _force: true } : {}) }),
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) {
      const { rev } = (await res.json()) as { rev: number };
      const now = getMeta();
      const changed = game.updatedAt !== sent.updatedAt;
      setMeta({ rev: Math.max(rev, now.rev ?? 0), acked: Math.max(now.acked, meta.earned), dirty: changed, force: changed && now.force, legacy: false });
      if (changed) again = 1500;
    } else if (res.status === 409) {
      const body = (await res.json()) as { rev: number; save: unknown };
      const remote = parseSave(body.save);
      if (remote) {
        const now = getMeta();
        replaceGame(mergeSaves(remote, $state.snapshot(game) as SaveData, now.earned - now.acked));
        game.updatedAt = Math.max(Date.now(), remote.updatedAt + 1);
        writeLocal();
        // De verdiende muntjes zitten nu in het samengevoegde bestand, maar de server heeft dat
        // nog niet: bij een volgende botsing tellen ze gewoon weer mee.
        setMeta({ rev: body.rev, dirty: true, legacy: false });
        sync.taken++;
        again = 0;
      }
    } else again = 60_000;
  } catch {
    // Offline of server niet bereikbaar: het staat lokaal, straks nog eens.
    again = 60_000;
  } finally {
    pushing = false;
  }
  if (again !== null) schedulePush(again);
}

/** Neem de versie van de server of een ander tabblad over. */
function takeOver(next: SaveData) {
  replaceGame(next);
  sync.taken++;
}

/** Bij het opstarten, terugkomen of weer online zijn: loopt dit apparaat nog gelijk met de server? */
export async function syncFromServer() {
  if (!SERVER_SYNC) return;
  const meta = getMeta();
  if (meta.dirty && !meta.legacy) return push();
  const before = game.updatedAt;
  try {
    const res = await fetch(API, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (res.status === 404) {
      if (game.updatedAt > 0) {
        setMeta({ dirty: true, rev: null, legacy: false });
        await push();
      }
      return;
    }
    if (!res.ok) return;
    const raw = await res.json();
    const remote = parseSave(raw);
    if (!remote) return;
    // Intussen hier verder gespeeld? Dan regelt het versturen het (met samenvoegen als dat moet).
    if (game.updatedAt !== before) return void schedulePush(0);
    const rev = typeof raw._rev === 'number' ? raw._rev : 0;
    if (meta.legacy && game.updatedAt >= remote.updatedAt) {
      setMeta({ rev, dirty: game.updatedAt > remote.updatedAt, legacy: false });
      await push();
    } else {
      if (meta.rev !== rev || meta.legacy) {
        takeOver(remote);
        writeLocal();
      }
      setMeta({ rev, dirty: false, acked: getMeta().earned, legacy: false });
    }
  } catch {
    /* offline */
  }
}

/** Eén keer bij het starten van de app. Geeft een functie terug om te stoppen. */
export function startSync(): () => void {
  // Niet eeuwig wachten met "Welkom" als de server traag of onbereikbaar is.
  const patience = setTimeout(() => (sync.ready = true), 3000);
  void syncFromServer().finally(() => (sync.ready = true));

  /** Heeft een ander tabblad bewaard? Dan verder met die versie. */
  const readTabs = () => {
    const raw = readRaw(LOCAL_KEY);
    if (raw === lastRaw) return;
    const other = parseRaw(raw);
    if (!other) return;
    lastRaw = raw;
    takeOver(other);
  };
  const onStorage = (e: StorageEvent) => e.key === LOCAL_KEY && readTabs();
  const onVis = () => {
    if (document.visibilityState === 'hidden') return void push(true);
    readTabs();
    void syncFromServer();
  };
  const onOnline = () => void syncFromServer();
  const onHide = () => void push(true);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', onHide);
  window.addEventListener('online', onOnline);
  window.addEventListener('storage', onStorage);
  return () => {
    clearTimeout(patience);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('storage', onStorage);
  };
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

/** Een back-up terugzetten (ouderscherm). Wat er stond blijft bewaard, om het ongedaan te maken. */
export function restoreSave(raw: unknown): boolean {
  const data = isSaveFile(raw) ? parseSave(raw) : null;
  if (!data) return false;
  writeRaw(BEFORE_RESTORE_KEY, JSON.stringify($state.snapshot(game)));
  replaceRestored(data);
  return true;
}

function replaceRestored(data: SaveData) {
  lastRaw = readRaw(LOCAL_KEY); // terugzetten wint ook van een ander tabblad
  const at = Math.max(Date.now(), game.updatedAt + 1);
  replaceGame({ ...data, updatedAt: at });
  if (SERVER_SYNC) setMeta({ force: true, acked: getMeta().earned });
  persist();
}

/** Is er een versie van vlak voor het terugzetten? */
export const canUndoRestore = () => parseRaw(readRaw(BEFORE_RESTORE_KEY)) !== null;
export function undoRestore(): boolean {
  const data = parseRaw(readRaw(BEFORE_RESTORE_KEY));
  if (!data) return false;
  replaceRestored(data);
  try {
    localStorage.removeItem(BEFORE_RESTORE_KEY);
  } catch {
    /* geeft niet */
  }
  return true;
}

function run(r: world.Result): world.Result {
  if (r.ok) persist();
  return r;
}

export const buyArea = (area: AreaId) => run(world.buyArea(game, area));
export const buyDecor = (item: DecorId) => run(world.buyDecor(game, item));
export const buyAnimal = (species: Species, area: AreaId) => run(world.buyAnimal(game, species, area));
/** Net gekocht en toch niet? Muntjes terug. Dat telt niet als verdiend. */
export function undoPurchase(p: world.Purchase): world.Result {
  const r = world.refund(game, p);
  if (r.ok) {
    lastCoins += r.price ?? 0;
    persist();
  }
  return r;
}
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
