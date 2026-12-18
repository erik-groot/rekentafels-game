// Het spelbestand. Alles wat bewaard moet blijven staat hierin.
import { AREAS, DECOR, SPECIES, areaDef, decorDef, fitsArea, snapDecor, type AreaId, type DecorId, type Species } from './catalog';
import { catchUpDiplomaRewards } from './goals';
import { SCHOOL_ORDER, STEPS, TABLES, type FactStat } from './learn';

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

/** Een voorwerp dat ergens staat. (x, y) zoals snapDecor het geeft. */
export interface PlacedDecor {
  /** uniek binnen het verblijf */
  id: string;
  item: DecorId;
  x: number;
  y: number;
  /** gespiegeld */
  flip?: boolean;
}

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
  /** Wat waar staat, per verblijf. Later neergezet = vooraan bij gelijke diepte. */
  placed: Partial<Record<AreaId, PlacedDecor[]>>;

  // --- leren ---
  /** sterren per stap per tafel: steps["7"] = [3, 2, 0, 0, 0] (Snappen, Op volgorde, Door elkaar, Omgekeerd, Vlot) */
  steps: Record<string, number[]>;
  diplomas: number[];
  mixStars: Record<string, number>;
  /** beheersing per som, sleutel "3x7" */
  facts: Record<string, FactStat>;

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
    placed: {
      woonkamer: [
        { id: 'p1', item: 'mand', x: 400, y: 770 },
        { id: 'p2', item: 'plant', x: 1200, y: 770 },
      ],
    },
    steps: {},
    diplomas: [],
    mixStars: {},
    facts: {},
    pending: [],
    settings: { order: [...SCHOOL_ORDER], hidden: [], houseName: 'Het Dierenhuis', music: false },
  };
}

const num = (x: unknown, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;
const int = (x: unknown, fallback: number) => Math.floor(num(x, fallback));
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown, fallback: string, max = 40) => (typeof x === 'string' ? x.slice(0, max) : fallback);
const isTable = (x: unknown): x is number => typeof x === 'number' && TABLES.includes(x);

const AREA_IDS = new Set<string>(AREAS.map((a) => a.id));
const DECOR_IDS = new Set<string>(DECOR.map((d) => d.id));
const SPECIES_IDS = new Set<string>(SPECIES.map((s) => s.id));
const FACT_KEY = /^(10|[1-9])x(10|[1-9])$/;

/** Waar de oude vaste plekken zaten (voor bestanden van vóór het vrije inrichten). */
function legacySlot(kind: 'indoor' | 'outdoor', area: string, slot: string): { x?: number; y?: number } {
  const indoor: Record<string, [number, number]> = { w1: [340, 300], w2: [1260, 300], f1: [400, 770], f2: [1200, 770], f3: [800, 950] };
  const outdoor: Record<string, [number, number]> =
    area === 'vijver' ? { o1: [290, 760], o2: [1320, 760], o3: [800, 960] } : { o1: [390, 720], o2: [1220, 720], o3: [800, 950] };
  const p = (kind === 'indoor' ? indoor : outdoor)[slot];
  return p ? { x: p[0], y: p[1] } : {};
}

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

  const placed: Partial<Record<AreaId, PlacedDecor[]>> = {};
  const rawPlaced = hasWorld && isObj(raw.placed) ? raw.placed : base.placed;
  const used: Partial<Record<DecorId, number>> = {};
  for (const [area, list] of Object.entries(rawPlaced)) {
    if (!areas.includes(area as AreaId)) continue;
    const def = areaDef(area as AreaId);
    const ids = new Set<string>();
    // Tot dec 2026 stonden spullen op vaste plekken: { f1: 'bank' }. Die worden een vrije plek.
    const entries: unknown[] = Array.isArray(list)
      ? list
      : isObj(list)
        ? Object.entries(list).map(([slot, item]) => ({ id: slot, item, ...legacySlot(def.kind, area, slot) }))
        : [];
    for (const e of entries) {
      if (!isObj(e) || !DECOR_IDS.has(e.item as string)) continue;
      const id = e.item as DecorId;
      const item = decorDef(id);
      if (!fitsArea(item, def) || (used[id] ?? 0) >= (decor[id] ?? 0)) continue;
      if (typeof e.x !== 'number' || typeof e.y !== 'number' || !Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
      let key = str(e.id, '', 20) || 'p';
      while (ids.has(key)) key += '+';
      ids.add(key);
      used[id] = (used[id] ?? 0) + 1;
      const pos = snapDecor(item, e.x, e.y);
      (placed[area as AreaId] ??= []).push({ id: key, item: id, ...pos, ...(e.flip === true ? { flip: true } : {}) });
    }
  }

  // Leervoortgang. Versie 1 en 2 hadden alleen "beste sterren per tafel" (dat was
  // de tafel door elkaar): die tellen als stap 3, en de stappen ervoor als gehaald.
  // Een kort uitgeprobeerde versie 4 had vier stappen (zonder Omgekeerd): daar
  // komt Omgekeerd weer tussen, zonder sterren.
  const steps: Record<string, number[]> = {};
  const fourSteps = raw.v === 4;
  if (isObj(raw.steps)) {
    for (const [k, row] of Object.entries(raw.steps)) {
      if (!isTable(Number(k)) || !Array.isArray(row)) continue;
      const cells = fourSteps ? [row[0], row[1], row[2], 0, row[3]] : row;
      steps[k] = STEPS.map((_, i) => Math.min(3, int(cells[i], 0)));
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

  const pending = Array.isArray(raw.pending) ? (raw.pending as unknown[]).filter((s): s is Species => SPECIES_IDS.has(s as string)) : [];

  const rs = isObj(raw.settings) ? raw.settings : {};
  const order = Array.isArray(rs.order) ? [...new Set((rs.order as unknown[]).filter(isTable))] : [];
  const settings: Settings = {
    order: order.length === 10 ? order : base.settings.order,
    hidden: Array.isArray(rs.hidden) ? [...new Set((rs.hidden as unknown[]).filter(isTable))] : [],
    houseName: str(rs.houseName, base.settings.houseName, 24).trim() || base.settings.houseName,
    music: typeof rs.music === 'boolean' ? rs.music : false,
  };

  const out: SaveData = {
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
    pending,
    settings,
  };
  // Diplomabeloningen zijn veranderd (dec 2026): wie al diploma's had, krijgt de nieuwe alsnog.
  catchUpDiplomaRewards(out);
  return out;
}

/** Kies de nieuwste van twee bestanden (lokaal op de iPad of back-up op de server). */
export function pickNewer(local: SaveData | null, remote: SaveData | null): SaveData {
  if (local && remote) return remote.updatedAt > local.updatedAt ? remote : local;
  return local ?? remote ?? emptySave();
}
