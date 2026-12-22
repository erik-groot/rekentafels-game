// Het spelbestand. Alles wat bewaard moet blijven staat hierin.
import { AREAS, DECOR, SPECIES, areaDef, decorDef, fitsArea, snapDecor, type AreaId, type DecorId, type Species } from './catalog';
import { catchUpDiplomaRewards } from './goals';
import { SCHOOL_ORDER, STEPS, TABLES, dayOf, type FactStat } from './learn';
import {
  ACCESSORIES,
  COOKIES,
  FLAVORS,
  ICINGS,
  MAX_BASKET,
  MAX_COMPANIONS,
  MAX_SCOOPS,
  PASS_ROWS,
  PRODUCE,
  STAMPS,
  STICKERS,
  TOPPINGS,
  TRICKS,
  type AccessoryId,
  type BasketItem,
  type Care,
  type Produce,
  type Slot,
  type StampId,
  type StickerId,
  type TrickId,
} from './village';
import { moveHomeFromVillage } from './world';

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
  /** wat het vandaag al gegeten en gedaan heeft (hartjesgrens per dag) */
  care?: Care;
  /** ontdekte lievelingen */
  found?: ('ijs' | 'koek')[];
  /** accessoires van de kapper */
  wear?: Partial<Record<Slot, AccessoryId>>;
  tricks?: TrickId[];
  stickers?: StickerId[];
  /** laatste check-up: kilo en centimeter */
  weight?: number;
  height?: number;
  medals?: { goud: number; zilver: number };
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
  /** sterren per stap per tafel: steps["7"] = [3, 2, 0, 0, 0, 0]
   *  (Uitleg, Op volgorde, Slim rekenen, Door elkaar, Omgekeerd, Vlot) */
  steps: Record<string, number[]>;
  diplomas: number[];
  /** tafels met een bliksemdiploma (alles uit je hoofd) */
  bolts: number[];
  /** gespeelde rondes per dag (YYYY-MM-DD), voor het ouderscherm */
  log: Record<string, number>;
  /** bliksemsnelle sommen in de laatste Vlot-ronde, per tafel (zo vergelijk je met jezelf) */
  lastFast: Record<string, number>;
  mixStars: Record<string, number>;
  /** beheersing per som, sleutel "3x7" */
  facts: Record<string, FactStat>;

  /** verdiende dieren die nog een plekje moeten krijgen */
  pending: Species[];

  // --- het dorp ---
  /** verblijven met een uitbouw (5 plekjes in plaats van 3) */
  upgraded: AreaId[];
  /** lekkers in je mandje */
  basket: BasketItem[];
  /** dieren die meegaan naar het dorp */
  companions: string[];
  /** gekochte accessoires (elk dier mag ze op) */
  accessories: AccessoryId[];
  /** Dorpspas: stempels, verdiende cadeaus en welke cadeaus al getoond zijn */
  stamps: StampId[];
  passGifts: DecorId[];
  passSeen: DecorId[];
  /** boerderij: wat er vandaag al geoogst is, en wat ooit */
  farm: { day: string; done: Produce[] };
  harvested: Produce[];
  books: string[];
  constellations: string[];
  /** koning(in) van de dag */
  royal?: { id: string; day: string };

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
    bolts: [],
    log: {},
    lastFast: {},
    mixStars: {},
    facts: {},
    pending: [],
    upgraded: [],
    basket: [],
    companions: [],
    accessories: [],
    stamps: [],
    passGifts: [],
    passSeen: [],
    farm: { day: '', done: [] },
    harvested: [],
    books: [],
    constellations: [],
    settings: { order: [...SCHOOL_ORDER], hidden: [], houseName: 'Het Dierenhuis', music: false },
  };
}

const num = (x: unknown, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;
const int = (x: unknown, fallback: number) => Math.floor(num(x, fallback));
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown, fallback: string, max = 40) => (typeof x === 'string' ? x.slice(0, max) : fallback);
const isTable = (x: unknown): x is number => typeof x === 'number' && TABLES.includes(x);

const oneOf = <T extends string>(list: readonly { id: T }[]) => {
  const ids = new Set<string>(list.map((x) => x.id));
  return (x: unknown): x is T => typeof x === 'string' && ids.has(x);
};
const isFlavor = oneOf(FLAVORS);
const isTopping = oneOf(TOPPINGS);
const isCookie = oneOf(COOKIES);
const isIcing = oneOf(ICINGS);
const isProduce = oneOf(PRODUCE);
const isAccessory = oneOf(ACCESSORIES);
const isTrick = oneOf(TRICKS);
const isSticker = oneOf(STICKERS);
const isStamp = oneOf(STAMPS);
const SLOTS = ['head', 'face', 'neck'] as const;
const strList = (x: unknown, max = 60, len = 30) =>
  Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string').map((v) => v.slice(0, len)))].slice(0, max) : [];
const listOf = <T>(x: unknown, ok: (v: unknown) => v is T): T[] => (Array.isArray(x) ? [...new Set(x.filter(ok))] : []);

/** Het dorpsdeel van een dier: alles optioneel, rommel valt weg. */
function parseAnimalExtras(a: Record<string, unknown>): Partial<OwnedAnimal> {
  const out: Partial<OwnedAnimal> = {};
  if (isObj(a.care) && typeof a.care.day === 'string')
    out.care = { day: a.care.day.slice(0, 10), treats: int(a.care.treats, 0), done: strList(a.care.done, 20) };
  const found = listOf(a.found, (v): v is 'ijs' | 'koek' => v === 'ijs' || v === 'koek');
  if (found.length) out.found = found;
  if (isObj(a.wear)) {
    const wear: Partial<Record<Slot, AccessoryId>> = {};
    for (const slot of SLOTS) {
      const id = a.wear[slot];
      if (isAccessory(id) && ACCESSORIES.find((x) => x.id === id)!.slot === slot) wear[slot] = id;
    }
    if (Object.keys(wear).length) out.wear = wear;
  }
  const tricks = listOf(a.tricks, isTrick);
  if (tricks.length) out.tricks = tricks;
  const stickers = listOf(a.stickers, isSticker);
  if (stickers.length) out.stickers = stickers;
  if (typeof a.weight === 'number' && a.weight > 0) out.weight = int(a.weight, 0);
  if (typeof a.height === 'number' && a.height > 0) out.height = int(a.height, 0);
  if (isObj(a.medals)) out.medals = { goud: int(a.medals.goud, 0), zilver: int(a.medals.zilver, 0) };
  return out;
}

function parseBasket(x: unknown): BasketItem[] {
  if (!Array.isArray(x)) return [];
  const out: BasketItem[] = [];
  let units = 0;
  for (const b of x) {
    if (!isObj(b) || units >= MAX_BASKET) continue;
    if (b.kind === 'ijs') {
      const scoops = Array.isArray(b.scoops) ? b.scoops.filter(isFlavor).slice(0, MAX_SCOOPS) : [];
      if (!scoops.length) continue;
      out.push({ kind: 'ijs', cone: b.cone === 'bakje' ? 'bakje' : 'hoorntje', scoops, topping: isTopping(b.topping) ? b.topping : 'geen' });
      units += 1;
    } else if (b.kind === 'koek' && isCookie(b.shape)) {
      const n = Math.min(int(b.n, 0), MAX_BASKET - units);
      if (n < 1) continue;
      out.push({ kind: 'koek', shape: b.shape, icing: isIcing(b.icing) ? b.icing : 'wit', n });
      units += n;
    } else if (b.kind === 'oogst' && isProduce(b.what)) {
      const n = Math.min(int(b.n, 0), MAX_BASKET - units);
      if (n < 1) continue;
      out.push({ kind: 'oogst', what: b.what, n });
      units += n;
    }
  }
  return out;
}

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
                ...parseAnimalExtras(a),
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
      const list = (placed[area as AreaId] ??= []);
      list.push({ id: key, item: id, ...pos, ...(e.flip === true ? { flip: true } : {}) });
    }
  }

  // Leervoortgang. Versie 1 en 2 hadden alleen "beste sterren per tafel" (dat was
  // de tafel door elkaar): die tellen als stap 3, en de stappen ervoor als gehaald.
  // Een kort uitgeprobeerde versie 4 had vier stappen (zonder Omgekeerd): daar
  // komt Omgekeerd weer tussen, zonder sterren. Tot dec 2026 waren er vijf stappen:
  // Slim rekenen (stap 2) kwam erbij, zonder sterren.
  const steps: Record<string, number[]> = {};
  const fourSteps = raw.v === 4;
  if (isObj(raw.steps)) {
    for (const [k, row] of Object.entries(raw.steps)) {
      if (!isTable(Number(k)) || !Array.isArray(row)) continue;
      const cells = fourSteps
        ? [row[0], row[1], 0, row[2], 0, row[3]]
        : row.length === STEPS.length
          ? row
          : [row[0], row[1], 0, row[2], row[3], row[4]];
      steps[k] = STEPS.map((_, i) => Math.min(3, int(cells[i], 0)));
    }
  } else if (isObj(raw.bestStars)) {
    for (const [k, val] of Object.entries(raw.bestStars)) {
      const n = int(val, 0);
      if (isTable(Number(k)) && n >= 1 && n <= 3) steps[k] = [1, 1, 0, n, 0, 0];
    }
  }

  const diplomas = Array.isArray(raw.diplomas) ? [...new Set((raw.diplomas as unknown[]).filter(isTable))] : [];
  const bolts = Array.isArray(raw.bolts) ? [...new Set((raw.bolts as unknown[]).filter(isTable))].filter((t) => diplomas.includes(t)) : [];

  // Rondes per dag: alleen geldige dagen, de laatste 90.
  const log: Record<string, number> = {};
  if (isObj(raw.log)) {
    const days = Object.keys(raw.log).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-90);
    for (const d of days) {
      const n = int(raw.log[d], 0);
      if (n > 0) log[d] = n;
    }
  }

  const lastFast: Record<string, number> = {};
  if (isObj(raw.lastFast))
    for (const [k, val] of Object.entries(raw.lastFast)) if (isTable(Number(k))) lastFast[k] = Math.min(30, int(val, 0));

  const mixStars: Record<string, number> = {};
  if (isObj(raw.mixStars))
    for (const [k, val] of Object.entries(raw.mixStars)) if (/^[a-z0-9]{1,12}$/.test(k)) mixStars[k] = Math.min(3, int(val, 0));

  const facts: Record<string, FactStat> = {};
  if (isObj(raw.facts))
    for (const [k, val] of Object.entries(raw.facts))
      if (FACT_KEY.test(k) && isObj(val)) {
        const box = Math.min(4, int(val.box, 0));
        const last = num(val.last, 0);
        // Van voor dec 2026 weten we niet op hoeveel dagen het goed ging: één dag als hij al eens goed was.
        const days = typeof val.days === 'number' ? int(val.days, 0) : box > 0 && last > 0 ? 1 : 0;
        const lastDay = typeof val.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.lastDay) ? val.lastDay : days > 0 && last > 0 ? dayOf(last) : '';
        facts[k] = { box, last, ms: num(val.ms, 0), days, lastDay };
      }

  const pending = Array.isArray(raw.pending) ? (raw.pending as unknown[]).filter((s): s is Species => SPECIES_IDS.has(s as string)) : [];

  const animalIds = new Set(animals.map((a) => a.id));
  const isGift = (x: unknown): x is DecorId => PASS_ROWS.some((r) => r.gift === x);
  const farm = isObj(raw.farm) && typeof raw.farm.day === 'string' ? { day: raw.farm.day.slice(0, 10), done: listOf(raw.farm.done, isProduce) } : base.farm;
  const royal = isObj(raw.royal) && typeof raw.royal.id === 'string' && animalIds.has(raw.royal.id) && typeof raw.royal.day === 'string'
    ? { id: raw.royal.id, day: raw.royal.day.slice(0, 10) }
    : undefined;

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
    bolts,
    log,
    lastFast,
    mixStars,
    facts,
    pending,
    upgraded: listOf(raw.upgraded, (x): x is AreaId => AREA_IDS.has(x as string) && !areaDef(x as AreaId).village && areas.includes(x as AreaId)),
    basket: parseBasket(raw.basket),
    companions: strList(raw.companions, MAX_COMPANIONS).filter((id) => animalIds.has(id)),
    accessories: listOf(raw.accessories, isAccessory).filter((id) => !ACCESSORIES.find((x) => x.id === id)!.host),
    stamps: listOf(raw.stamps, isStamp),
    passGifts: listOf(raw.passGifts, isGift),
    passSeen: listOf(raw.passSeen, isGift),
    farm,
    harvested: listOf(raw.harvested, isProduce),
    books: strList(raw.books, 40),
    constellations: strList(raw.constellations, 40),
    ...(royal ? { royal } : {}),
    settings,
  };
  // Diplomabeloningen zijn veranderd (dec 2026): wie al diploma's had, krijgt de nieuwe alsnog.
  catchUpDiplomaRewards(out);
  // Sinds dec 2026 woont er niemand meer in het dorp: wie er woonde, verhuist naar huis.
  moveHomeFromVillage(out);
  return out;
}

/** Is dit echt een back-up van het spel? parseSave vult alles aan wat ontbreekt (goed voor oude
 *  bestanden), dus zonder deze controle zou elk JSON-bestand een leeg spel worden. */
export function isSaveFile(raw: unknown): boolean {
  if (!isObj(raw)) return false;
  const version = raw.v === undefined || (typeof raw.v === 'number' && raw.v >= 1 && raw.v <= 4);
  const number = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
  return version && number(raw.updatedAt) && number(raw.coins) && (isObj(raw.steps) || isObj(raw.bestStars) || Array.isArray(raw.areas));
}
