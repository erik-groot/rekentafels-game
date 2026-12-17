// Het spelbestand. Alles wat bewaard moet blijven staat hierin.
import { AREAS, DECOR, SPECIES, type AreaId, type DecorId, type Species } from './catalog';

export interface OwnedAnimal {
  id: string;
  species: Species;
  name: string;
  area: AreaId;
}

export interface SaveData {
  v: 2;
  updatedAt: number;
  coins: number;
  hearts: number;
  rounds: number;
  /** Beste aantal sterren per tafel (1 t/m 10). */
  bestStars: Record<string, number>;
  sound: boolean;
  /** Gebouwde verblijven. */
  areas: AreaId[];
  animals: OwnedAnimal[];
  /** Hoeveel je van elk voorwerp hebt (geplaatst of niet). */
  decor: Partial<Record<DecorId, number>>;
  /** Wat waar staat: verblijf → plek → voorwerp. */
  placed: Partial<Record<AreaId, Record<string, DecorId>>>;
}

export function emptySave(): SaveData {
  return {
    v: 2,
    updatedAt: 0,
    coins: 0,
    hearts: 0,
    rounds: 0,
    bestStars: {},
    sound: true,
    areas: ['woonkamer'],
    animals: [{ id: 'a1', species: 'kitten', name: 'Mimi', area: 'woonkamer' }],
    decor: { mand: 1, plant: 1 },
    placed: { woonkamer: { f1: 'mand', f2: 'plant' } },
  };
}

const num = (x: unknown, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

const AREA_IDS = new Set<string>(AREAS.map((a) => a.id));
const DECOR_IDS = new Set<string>(DECOR.map((d) => d.id));
const SPECIES_IDS = new Set<string>(SPECIES.map((s) => s.id));

/** Leest een (mogelijk oud of kapot) bestand en vult ontbrekende velden aan. */
export function parseSave(raw: unknown): SaveData | null {
  if (!isObj(raw)) return null;
  const base = emptySave();

  const stars: Record<string, number> = {};
  if (isObj(raw.bestStars)) {
    for (const [k, val] of Object.entries(raw.bestStars)) {
      const n = num(val, 0);
      if (/^(10|[1-9])$/.test(k) && n >= 1 && n <= 3) stars[k] = Math.floor(n);
    }
  }

  // Versie 1 kende nog geen huis: dan krijg je het starthuis.
  const hasWorld = Array.isArray(raw.areas);
  const areas = hasWorld ? (raw.areas as unknown[]).filter((a): a is AreaId => AREA_IDS.has(a as string)) : base.areas;
  if (!areas.includes('woonkamer')) areas.unshift('woonkamer');

  const animals: OwnedAnimal[] = hasWorld && Array.isArray(raw.animals)
    ? (raw.animals as unknown[]).flatMap((a) =>
        isObj(a) && typeof a.id === 'string' && SPECIES_IDS.has(a.species as string) && typeof a.name === 'string' && areas.includes(a.area as AreaId)
          ? [{ id: a.id, species: a.species as Species, name: a.name.slice(0, 20), area: a.area as AreaId }]
          : [],
      )
    : base.animals;

  const decor: Partial<Record<DecorId, number>> = {};
  const rawDecor = hasWorld && isObj(raw.decor) ? raw.decor : base.decor;
  for (const [k, val] of Object.entries(rawDecor)) {
    const n = Math.floor(num(val, 0));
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

  return {
    v: 2,
    updatedAt: num(raw.updatedAt, 0),
    coins: Math.floor(num(raw.coins, base.coins)),
    hearts: Math.floor(num(raw.hearts, base.hearts)),
    rounds: Math.floor(num(raw.rounds, base.rounds)),
    bestStars: stars,
    sound: typeof raw.sound === 'boolean' ? raw.sound : base.sound,
    areas,
    animals,
    decor,
    placed,
  };
}

/** Kies de nieuwste van twee bestanden (lokaal op de iPad of back-up op de server). */
export function pickNewer(local: SaveData | null, remote: SaveData | null): SaveData {
  if (local && remote) return remote.updatedAt > local.updatedAt ? remote : local;
  return local ?? remote ?? emptySave();
}
