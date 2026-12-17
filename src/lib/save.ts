// Het spelbestand. Alles wat bewaard moet blijven staat hierin.
import { AREAS, DECOR, SPECIES, type AreaId, type DecorId, type Species } from './catalog';
import { SCHOOL_ORDER, TABLES, type FactStat } from './learn';

export interface OwnedAnimal {
  id: string;
  species: Species;
  name: string;
  area: AreaId;
  /** vriendschap: hartjes die je dit dier gegeven hebt */
  love: number;
  /** dag (YYYY-MM-DD) en aantal aaitjes die dag, om het per dag te begrenzen */
  lovedDay: string;
  lovedToday: number;
}

export type GoalState = 'none' | 'ready' | 'opened';

export interface Settings {
  /** volgorde van de tafels (ouderscherm) */
  order: number[];
  /** tafels die (nog) niet getoond worden */
  hidden: number[];
  houseName: string;
  music: boolean;
}

export interface SaveData {
  v: 3;
  updatedAt: number;
  coins: number;
  hearts: number;
  rounds: number;
  sound: boolean;
  onboarded: boolean;
  /** Gebouwde verblijven. */
  areas: AreaId[];
  animals: OwnedAnimal[];
  /** Hoeveel je van elk voorwerp hebt (geplaatst of niet). */
  decor: Partial<Record<DecorId, number>>;
  /** Wat waar staat: verblijf → plek → voorwerp. */
  placed: Partial<Record<AreaId, Record<string, DecorId>>>;

  // --- leren ---
  /** sterren per stap per tafel: steps["7"] = [3, 2, 0, 0, 0] */
  steps: Record<string, number[]>;
  diplomas: number[];
  mixStars: Record<string, number>;
  /** beheersing per som, sleutel "3x7" */
  facts: Record<string, FactStat>;

  // --- doelen ---
  daily: { day: string; rounds: number; chest: GoalState };
  week: { id: string; days: string[]; egg: GoalState };
  /** verdiende dieren die nog een plekje moeten krijgen */
  pending: Species[];

  settings: Settings;
}

export function emptySave(): SaveData {
  return {
    v: 3,
    updatedAt: 0,
    coins: 0,
    hearts: 0,
    rounds: 0,
    sound: true,
    onboarded: false,
    areas: ['woonkamer'],
    animals: [{ id: 'a1', species: 'kitten', name: 'Mimi', area: 'woonkamer', love: 0, lovedDay: '', lovedToday: 0 }],
    decor: { mand: 1, plant: 1 },
    placed: { woonkamer: { f1: 'mand', f2: 'plant' } },
    steps: {},
    diplomas: [],
    mixStars: {},
    facts: {},
    daily: { day: '', rounds: 0, chest: 'none' },
    week: { id: '', days: [], egg: 'none' },
    pending: [],
    settings: { order: [...SCHOOL_ORDER], hidden: [], houseName: 'Het Dierenhuis', music: false },
  };
}

const num = (x: unknown, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;
const int = (x: unknown, fallback: number) => Math.floor(num(x, fallback));
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown, fallback: string, max = 40) => (typeof x === 'string' ? x.slice(0, max) : fallback);
const goal = (x: unknown): GoalState => (x === 'ready' || x === 'opened' ? x : 'none');
const isTable = (x: unknown): x is number => typeof x === 'number' && TABLES.includes(x);

const AREA_IDS = new Set<string>(AREAS.map((a) => a.id));
const DECOR_IDS = new Set<string>(DECOR.map((d) => d.id));
const SPECIES_IDS = new Set<string>(SPECIES.map((s) => s.id));
const FACT_KEY = /^(10|[1-9])x(10|[1-9])$/;

/** Leest een (mogelijk oud of kapot) bestand en vult ontbrekende velden aan. */
export function parseSave(raw: unknown): SaveData | null {
  if (!isObj(raw)) return null;
  const base = emptySave();

  // Versie 1 kende nog geen huis: dan krijg je het starthuis.
  const hasWorld = Array.isArray(raw.areas);
  const areas = hasWorld ? (raw.areas as unknown[]).filter((a): a is AreaId => AREA_IDS.has(a as string)) : base.areas;
  if (!areas.includes('woonkamer')) areas.unshift('woonkamer');

  const animals: OwnedAnimal[] = hasWorld && Array.isArray(raw.animals)
    ? (raw.animals as unknown[]).flatMap((a) =>
        isObj(a) && typeof a.id === 'string' && SPECIES_IDS.has(a.species as string) && typeof a.name === 'string' && areas.includes(a.area as AreaId)
          ? [
              {
                id: a.id,
                species: a.species as Species,
                name: a.name.slice(0, 20),
                area: a.area as AreaId,
                love: int(a.love, 0),
                lovedDay: str(a.lovedDay, '', 10),
                lovedToday: int(a.lovedToday, 0),
              },
            ]
          : [],
      )
    : base.animals;

  const decor: Partial<Record<DecorId, number>> = {};
  const rawDecor = hasWorld && isObj(raw.decor) ? raw.decor : base.decor;
  for (const [k, val] of Object.entries(rawDecor)) {
    const n = int(val, 0);
    if (DECOR_IDS.has(k) && n > 0) decor[k as DecorId] = n;
  }

  const placed: Partial<Record<AreaId, Record<string, DecorId>>> = {};
  const rawPlaced = hasWorld && isObj(raw.placed) ? raw.placed : base.placed;
  const used: Partial<Record<DecorId, number>> = {};
  for (const [area, slots] of Object.entries(rawPlaced)) {
    if (!areas.includes(area as AreaId) || !isObj(slots)) continue;
    for (const [slot, item] of Object.entries(slots)) {
      const id = item as DecorId;
      if (!DECOR_IDS.has(id) || (used[id] ?? 0) >= (decor[id] ?? 0)) continue;
      used[id] = (used[id] ?? 0) + 1;
      (placed[area as AreaId] ??= {})[slot] = id;
    }
  }

  // Leervoortgang. Versie 1 en 2 hadden alleen "beste sterren per tafel" (dat was
  // de tafel door elkaar): die tellen als stap 3, en de stappen ervoor als gehaald.
  const steps: Record<string, number[]> = {};
  if (isObj(raw.steps)) {
    for (const [k, row] of Object.entries(raw.steps)) {
      if (!isTable(Number(k)) || !Array.isArray(row)) continue;
      steps[k] = [0, 1, 2, 3, 4].map((i) => Math.min(3, int(row[i], 0)));
    }
  } else if (isObj(raw.bestStars)) {
    for (const [k, val] of Object.entries(raw.bestStars)) {
      const n = int(val, 0);
      if (isTable(Number(k)) && n >= 1 && n <= 3) steps[k] = [1, 1, n, 0, 0];
    }
  }

  const diplomas = Array.isArray(raw.diplomas) ? [...new Set((raw.diplomas as unknown[]).filter(isTable))] : [];

  const mixStars: Record<string, number> = {};
  if (isObj(raw.mixStars))
    for (const [k, val] of Object.entries(raw.mixStars)) if (/^[a-z0-9]{1,12}$/.test(k)) mixStars[k] = Math.min(3, int(val, 0));

  const facts: Record<string, FactStat> = {};
  if (isObj(raw.facts))
    for (const [k, val] of Object.entries(raw.facts))
      if (FACT_KEY.test(k) && isObj(val)) facts[k] = { box: Math.min(4, int(val.box, 0)), last: num(val.last, 0), ms: num(val.ms, 0) };

  const daily = isObj(raw.daily)
    ? { day: str(raw.daily.day, '', 10), rounds: int(raw.daily.rounds, 0), chest: goal(raw.daily.chest) }
    : base.daily;
  const week = isObj(raw.week)
    ? {
        id: str(raw.week.id, '', 10),
        days: Array.isArray(raw.week.days) ? (raw.week.days as unknown[]).filter((d): d is string => typeof d === 'string').slice(0, 7) : [],
        egg: goal(raw.week.egg),
      }
    : base.week;

  const pending = Array.isArray(raw.pending) ? (raw.pending as unknown[]).filter((s): s is Species => SPECIES_IDS.has(s as string)) : [];

  const rs = isObj(raw.settings) ? raw.settings : {};
  const order = Array.isArray(rs.order) ? [...new Set((rs.order as unknown[]).filter(isTable))] : [];
  const settings: Settings = {
    order: order.length === 10 ? order : base.settings.order,
    hidden: Array.isArray(rs.hidden) ? [...new Set((rs.hidden as unknown[]).filter(isTable))] : [],
    houseName: str(rs.houseName, base.settings.houseName, 24).trim() || base.settings.houseName,
    music: typeof rs.music === 'boolean' ? rs.music : false,
  };

  return {
    v: 3,
    updatedAt: num(raw.updatedAt, 0),
    coins: int(raw.coins, base.coins),
    hearts: int(raw.hearts, base.hearts),
    rounds: int(raw.rounds, base.rounds),
    sound: typeof raw.sound === 'boolean' ? raw.sound : base.sound,
    // Wie al eens gespeeld heeft, hoeft de uitleg niet meer te zien.
    onboarded: typeof raw.onboarded === 'boolean' ? raw.onboarded : int(raw.rounds, 0) > 0,
    areas,
    animals,
    decor,
    placed,
    steps,
    diplomas,
    mixStars,
    facts,
    daily,
    week,
    pending,
    settings,
  };
}

/** Kies de nieuwste van twee bestanden (lokaal op de iPad of back-up op de server). */
export function pickNewer(local: SaveData | null, remote: SaveData | null): SaveData {
  if (local && remote) return remote.updatedAt > local.updatedAt ? remote : local;
  return local ?? remote ?? emptySave();
}
