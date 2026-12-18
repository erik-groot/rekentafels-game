// Het dorp: wat je met je dieren kunt doen, en wat je daar maakt en koopt.
// Puur (werkt op een SaveData-object), zodat alles te testen is.
// Spelregels: er lopen geen meters leeg, en lekkers is een traktatie, geen plicht.
// Per dier per dag zit er een grens op de hartjes; daarboven gaat er niets verloren.
import { decorDef, STREETS, type ActivityId, type DecorId, type Species, type StreetId } from './catalog';
import { dayKey, friendship } from './goals';
import type { OwnedAnimal, SaveData } from './save';

export type Result<T = object> = ({ ok: true } & T) | { ok: false; reason: string };
const fail = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

// ---------------------------------------------------------------- lekkers

export type Flavor = 'aardbei' | 'chocola' | 'vanille' | 'munt' | 'bosbes' | 'banaan';
export const FLAVORS: { id: Flavor; name: string; color: string; dark: string }[] = [
  { id: 'aardbei', name: 'Aardbei', color: '#F4A6B8', dark: '#B9657A' },
  { id: 'chocola', name: 'Chocola', color: '#9A6A4F', dark: '#5E3B2A' },
  { id: 'vanille', name: 'Vanille', color: '#F7E6B5', dark: '#B99A55' },
  { id: 'munt', name: 'Munt', color: '#B5E0C8', dark: '#5E9C7E' },
  { id: 'bosbes', name: 'Bosbes', color: '#A9A2E0', dark: '#5F57A4' },
  { id: 'banaan', name: 'Banaan', color: '#F9E07F', dark: '#B79A2A' },
];
export type Topping = 'geen' | 'spikkels' | 'slagroom' | 'kersje';
export const TOPPINGS: { id: Topping; name: string }[] = [
  { id: 'geen', name: 'Zonder' },
  { id: 'spikkels', name: 'Spikkels' },
  { id: 'slagroom', name: 'Slagroom' },
  { id: 'kersje', name: 'Kersje' },
];
export type Cone = 'hoorntje' | 'bakje';

export type CookieShape = 'botje' | 'visje' | 'hartje' | 'wortel' | 'ster';
export const COOKIES: { id: CookieShape; name: string }[] = [
  { id: 'botje', name: 'Botje' },
  { id: 'visje', name: 'Visje' },
  { id: 'hartje', name: 'Hartje' },
  { id: 'wortel', name: 'Worteltje' },
  { id: 'ster', name: 'Sterretje' },
];
export type Icing = 'roze' | 'wit' | 'geel' | 'blauw' | 'groen';
export const ICINGS: { id: Icing; color: string }[] = [
  { id: 'roze', color: '#F4A6B8' },
  { id: 'wit', color: '#FFFCF6' },
  { id: 'geel', color: '#F9E07F' },
  { id: 'blauw', color: '#9CC9E6' },
  { id: 'groen', color: '#B5E0C8' },
];

/** Van de boerderij (en een schat uit de zandbak). */
export type Produce = 'appel' | 'wortel' | 'ei' | 'aardbei' | 'lolly';
export const PRODUCE: { id: Produce; name: string; plural: string }[] = [
  { id: 'appel', name: 'Appel', plural: 'appels' },
  { id: 'wortel', name: 'Wortel', plural: 'wortels' },
  { id: 'ei', name: 'Eitje', plural: 'eitjes' },
  { id: 'aardbei', name: 'Aardbei', plural: 'aardbeien' },
  { id: 'lolly', name: 'Lolly', plural: 'lolly\'s' },
];

export type BasketItem =
  | { kind: 'ijs'; cone: Cone; scoops: Flavor[]; topping: Topping }
  | { kind: 'koek'; shape: CookieShape; icing: Icing; n: number }
  | { kind: 'oogst'; what: Produce; n: number };

export const SCOOP_PRICE = 2;
export const MAX_SCOOPS = 3;
export const TRAY_PRICE = 5;
/** Zoveel lekkers past er in je mandje. */
export const MAX_BASKET = 30;

export const unitsOf = (b: BasketItem) => (b.kind === 'ijs' ? 1 : b.n);
export const basketUnits = (s: SaveData) => s.basket.reduce((n, b) => n + unitsOf(b), 0);
export const basketRoom = (s: SaveData) => Math.max(0, MAX_BASKET - basketUnits(s));

export function itemName(b: BasketItem): string {
  if (b.kind === 'ijs') {
    const names = [...new Set(b.scoops)].map((f) => FLAVORS.find((x) => x.id === f)!.name.toLowerCase());
    return `${b.scoops.length === 1 ? 'IJsje' : `IJsje met ${b.scoops.length} bolletjes`}: ${names.join(', ')}`;
  }
  if (b.kind === 'koek') return `${COOKIES.find((c) => c.id === b.shape)!.name}koekje`;
  return PRODUCE.find((p) => p.id === b.what)!.name;
}

/** Zelfde soort lekkers bij elkaar in het mandje (ijsjes blijven los, die zijn allemaal anders). */
function addToBasket(s: SaveData, item: BasketItem) {
  if (item.kind !== 'ijs') {
    const same = s.basket.find(
      (b) => b.kind === item.kind && (b.kind === 'koek' ? item.kind === 'koek' && b.shape === item.shape && b.icing === item.icing : item.kind === 'oogst' && b.kind === 'oogst' && b.what === item.what),
    );
    if (same && same.kind !== 'ijs') {
      same.n += item.n;
      return;
    }
  }
  s.basket.push(item);
}

/** Een ijsje kopen: 2 muntjes per bolletje. Het ijsje gaat in je mandje (en kan meteen weggegeven worden). */
export function buyIceCream(s: SaveData, cone: Cone, scoops: Flavor[], topping: Topping): Result<{ index: number }> {
  if (scoops.length < 1 || scoops.length > MAX_SCOOPS) return fail('Kies 1, 2 of 3 bolletjes.');
  const price = scoops.length * SCOOP_PRICE;
  if (s.coins < price) return fail('Niet genoeg muntjes.');
  if (basketRoom(s) < 1) return fail('Je mandje is vol. Geef eerst wat lekkers weg!');
  s.coins -= price;
  s.basket.push({ kind: 'ijs', cone, scoops: [...scoops], topping });
  stamp(s, 'ijs');
  return { ok: true, index: s.basket.length - 1 };
}

/** Een bakplaat koekjes: altijd 5 muntjes, hoeveel koekjes er ook op passen. */
export function bakeCookies(s: SaveData, shape: CookieShape, icing: Icing, n: number): Result {
  if (n < 1 || n > 25) return fail('Zoveel past er niet op de bakplaat.');
  if (s.coins < TRAY_PRICE) return fail('Niet genoeg muntjes.');
  const room = basketRoom(s);
  if (room < 1) return fail('Je mandje is vol. Geef eerst wat lekkers weg!');
  s.coins -= TRAY_PRICE;
  addToBasket(s, { kind: 'koek', shape, icing, n: Math.min(n, room) });
  stamp(s, 'koek');
  return { ok: true };
}

// ---------------------------------------------------------------- per dier, per dag

/** Hoe vaak per dag iets hartjes oplevert. */
export const TREATS_PER_DAY = 3;
export const HEARTS = { treat: 2, favorite: 4, produce: 1, checkup: 3, wash: 3, play: 1, gym: 2, trick: 3, dream: 2, party: 2 } as const;

export interface Care {
  day: string;
  /** lekkers gegeten vandaag */
  treats: number;
  /** wat vandaag al gedaan is: 'dokter', 'kapper', 'gym', 'droom', 'spelen:schommel', ... */
  done: string[];
}

function careOf(a: OwnedAnimal, now: Date): Care {
  const day = dayKey(now);
  if (!a.care || a.care.day !== day) a.care = { day, treats: 0, done: [] };
  return a.care;
}

export function doneToday(a: OwnedAnimal, what: string, now: Date): boolean {
  return a.care?.day === dayKey(now) && a.care.done.includes(what);
}

/** Eén keer per dag hartjes voor iets; geeft het aantal hartjes (0 als het vandaag al gedaan is). */
function onceToday(s: SaveData, a: OwnedAnimal, what: string, hearts: number, now: Date): number {
  const c = careOf(a, now);
  if (c.done.includes(what)) return 0;
  c.done.push(what);
  a.love += hearts;
  s.hearts += hearts;
  return hearts;
}

const findAnimal = (s: SaveData, id: string) => s.animals.find((a) => a.id === id);

// ---------------------------------------------------------------- lievelingseten

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Lievelingsijs en -koekje: vast per dier (niet per soort), afgeleid van het dier-id. */
export function favorites(animalId: string): { ijs: Flavor; koek: CookieShape } {
  const h = hash(animalId);
  return { ijs: FLAVORS[h % FLAVORS.length].id, koek: COOKIES[Math.floor(h / 7) % COOKIES.length].id };
}

export interface FeedResult {
  /** zit vol: het lekkers blijft in het mandje */
  full: boolean;
  favorite: boolean;
  /** lievelingseten voor het eerst ontdekt */
  discovered: boolean;
  hearts: number;
}

/** Iets uit het mandje aan een dier geven. */
export function feed(s: SaveData, animalId: string, index: number, now: Date): Result<FeedResult> {
  const a = findAnimal(s, animalId);
  const item = s.basket[index];
  if (!a) return fail('Dit dier bestaat niet.');
  if (!item) return fail('Dat zit niet meer in je mandje.');
  const c = careOf(a, now);
  if (c.treats >= TREATS_PER_DAY) return { ok: true, full: true, favorite: false, discovered: false, hearts: 0 };
  const fav = favorites(a.id);
  const kind = item.kind === 'ijs' ? 'ijs' : item.kind === 'koek' ? 'koek' : null;
  const favorite = item.kind === 'ijs' ? item.scoops.includes(fav.ijs) : item.kind === 'koek' ? item.shape === fav.koek : false;
  let discovered = false;
  if (favorite && kind) {
    a.found ??= [];
    if (!a.found.includes(kind)) {
      a.found.push(kind);
      discovered = true;
      stamp(s, kind === 'ijs' ? 'ijs-lief' : 'koek-lief');
    }
  }
  if (item.kind === 'ijs' || item.n <= 1) s.basket.splice(index, 1);
  else item.n -= 1;
  c.treats += 1;
  const hearts = favorite ? HEARTS.favorite : item.kind === 'oogst' ? HEARTS.produce : HEARTS.treat;
  a.love += hearts;
  s.hearts += hearts;
  return { ok: true, full: false, favorite, discovered, hearts };
}

// ---------------------------------------------------------------- dierenarts

export const STICKERS = [
  { id: 'dapper', label: 'Dapper!', color: '#E07A5F' },
  { id: 'kerngezond', label: 'Kerngezond', color: '#81B29A' },
  { id: 'stoer', label: 'Stoer', color: '#3D5A80' },
  { id: 'lief', label: 'Superlief', color: '#F4A6B8' },
  { id: 'sterk', label: 'Sterk', color: '#F2C14E' },
  { id: 'glimlach', label: 'Mooie lach', color: '#B5A0D4' },
  { id: 'oren', label: 'Goede oren', color: '#7FA6B8' },
  { id: 'tanden', label: 'Witte tandjes', color: '#9AD0C2' },
] as const;
export type StickerId = (typeof STICKERS)[number]['id'];

/** Een check-up: hartjes (één keer per dag), een sticker, gewicht en lengte voor in het paspoort. */
export function checkup(s: SaveData, animalId: string, weight: number, height: number, now: Date, rng = Math.random): Result<{ hearts: number; sticker: StickerId | null }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  if (doneToday(a, 'dokter', now)) return fail(`${a.name} is vandaag al nagekeken. Morgen mag het weer!`);
  const hearts = onceToday(s, a, 'dokter', HEARTS.checkup, now);
  a.weight = weight;
  a.height = height;
  a.stickers ??= [];
  const fresh = STICKERS.filter((x) => !a.stickers!.includes(x.id));
  const pool = fresh.length ? fresh : STICKERS;
  const sticker = pool[Math.floor(rng() * pool.length)].id;
  if (!a.stickers.includes(sticker)) a.stickers.push(sticker);
  stamp(s, 'dokter');
  const all = new Set(s.animals.flatMap((x) => x.stickers ?? []));
  if (all.size >= 5) stamp(s, 'stickers');
  return { ok: true, hearts, sticker };
}

// ---------------------------------------------------------------- kapper

export type Slot = 'head' | 'face' | 'neck';
export type AccessoryId =
  | 'strik-roze'
  | 'strik-blauw'
  | 'strik-geel'
  | 'bloem'
  | 'haarband'
  | 'petje'
  | 'strohoed'
  | 'zweetband'
  | 'koksmuts'
  | 'zonnebril'
  | 'brilletje'
  | 'sjaal'
  | 'bandana'
  | 'vlinderdas'
  | 'belletje'
  | 'stethoscoop';

export interface AccessoryDef {
  id: AccessoryId;
  name: string;
  slot: Slot;
  price: number;
  /** alleen voor de winkeliers, niet te koop */
  host?: boolean;
}

export const ACCESSORIES: AccessoryDef[] = [
  { id: 'strik-roze', name: 'Roze strik', slot: 'head', price: 20 },
  { id: 'strik-blauw', name: 'Blauwe strik', slot: 'head', price: 20 },
  { id: 'strik-geel', name: 'Gele strik', slot: 'head', price: 20 },
  { id: 'bloem', name: 'Bloemetje', slot: 'head', price: 25 },
  { id: 'haarband', name: 'Haarband', slot: 'head', price: 25 },
  { id: 'zweetband', name: 'Sportband', slot: 'head', price: 30 },
  { id: 'petje', name: 'Petje', slot: 'head', price: 35 },
  { id: 'strohoed', name: 'Strohoed', slot: 'head', price: 45 },
  { id: 'brilletje', name: 'Brilletje', slot: 'face', price: 35 },
  { id: 'zonnebril', name: 'Zonnebril', slot: 'face', price: 40 },
  { id: 'belletje', name: 'Belletje', slot: 'neck', price: 25 },
  { id: 'bandana', name: 'Bandana', slot: 'neck', price: 30 },
  { id: 'vlinderdas', name: 'Vlinderdasje', slot: 'neck', price: 30 },
  { id: 'sjaal', name: 'Sjaaltje', slot: 'neck', price: 35 },
  { id: 'koksmuts', name: 'Koksmuts', slot: 'head', price: 0, host: true },
  { id: 'stethoscoop', name: 'Stethoscoop', slot: 'neck', price: 0, host: true },
];
export const accessoryDef = (id: AccessoryId) => ACCESSORIES.find((a) => a.id === id)!;
export const SLOT_NAMES: Record<Slot, string> = { head: 'Op het hoofd', face: 'Op de neus', neck: 'Om de nek' };

/** Wassen, föhnen en borstelen: hartjes, één keer per dag. */
export function wash(s: SaveData, animalId: string, now: Date): Result<{ hearts: number }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  const hearts = onceToday(s, a, 'kapper', HEARTS.wash, now);
  stamp(s, 'wassen');
  return { ok: true, hearts };
}

/** Een accessoire koop je één keer; daarna mag elk dier hem op. */
export function buyAccessory(s: SaveData, id: AccessoryId): Result {
  const def = accessoryDef(id);
  if (def.host) return fail('Die is niet te koop.');
  if (s.accessories.includes(id)) return fail('Die heb je al.');
  if (s.coins < def.price) return fail('Niet genoeg muntjes.');
  s.coins -= def.price;
  s.accessories.push(id);
  stamp(s, 'accessoire');
  return { ok: true };
}

/** Opzetten (of met null afdoen). Eén ding per plek: hoofd, neus, nek. */
export function wear(s: SaveData, animalId: string, slot: Slot, id: AccessoryId | null): Result {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  if (id && (!s.accessories.includes(id) || accessoryDef(id).slot !== slot)) return fail('Die heb je nog niet.');
  a.wear ??= {};
  if (id) a.wear[slot] = id;
  else delete a.wear[slot];
  return { ok: true };
}

// ---------------------------------------------------------------- spelen en leren

export type Toy = 'schommel' | 'glijbaan' | 'wip' | 'zandbak';
export const TOYS: { id: Toy; name: string }[] = [
  { id: 'schommel', name: 'Schommel' },
  { id: 'glijbaan', name: 'Glijbaan' },
  { id: 'wip', name: 'Wip' },
  { id: 'zandbak', name: 'Zandbak' },
];

/** Spelen in de speeltuin: per toestel per dier één keer per dag een hartje. De zandbak geeft soms een schat. */
export function play(s: SaveData, animalId: string, toy: Toy, now: Date, rng = Math.random): Result<{ hearts: number; treasure: boolean }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  const hearts = onceToday(s, a, `spelen:${toy}`, HEARTS.play, now);
  // Een schat uit de zandbak: alleen de eerste keer vandaag graven, en als er plek is.
  const treasure = toy === 'zandbak' && hearts > 0 && basketRoom(s) > 0 && rng() < 0.7;
  if (treasure) addToBasket(s, { kind: 'oogst', what: 'lolly', n: 1 });
  stamp(s, 'spelen');
  return { ok: true, hearts, treasure };
}

/** Kangoeroesprongen in de gymzaal: altijd een medaille, goud als het foutloos was. */
export function gym(s: SaveData, animalId: string, mistakes: number, now: Date): Result<{ hearts: number; medal: 'goud' | 'zilver' }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  const medal = mistakes === 0 ? 'goud' : 'zilver';
  a.medals ??= { goud: 0, zilver: 0 };
  a.medals[medal] += 1;
  const hearts = onceToday(s, a, 'gym', HEARTS.gym, now);
  stamp(s, 'gym');
  if (medal === 'goud') stamp(s, 'gym-goud');
  return { ok: true, hearts, medal };
}

export type TrickId = 'zwaaien' | 'rondje' | 'pootje' | 'dansje' | 'koprol' | 'highfive';
/** Een kunstje bestaat uit een paar bewegingen die je in de goede volgorde aantikt. */
export type Move = 'poot' | 'draai' | 'spring' | 'buig';
export const MOVES: { id: Move; name: string }[] = [
  { id: 'poot', name: 'Pootje' },
  { id: 'draai', name: 'Draaien' },
  { id: 'spring', name: 'Springen' },
  { id: 'buig', name: 'Buigen' },
];
export const TRICKS: { id: TrickId; name: string; moves: Move[] }[] = [
  { id: 'zwaaien', name: 'Zwaaien', moves: ['poot', 'poot'] },
  { id: 'rondje', name: 'Rondje draaien', moves: ['draai', 'spring'] },
  { id: 'pootje', name: 'Pootje geven', moves: ['buig', 'poot', 'poot'] },
  { id: 'dansje', name: 'Dansje', moves: ['spring', 'draai', 'spring'] },
  { id: 'koprol', name: 'Koprol', moves: ['buig', 'draai', 'spring', 'buig'] },
  { id: 'highfive', name: 'High five', moves: ['spring', 'poot', 'draai', 'poot'] },
];
export const trickDef = (id: TrickId) => TRICKS.find((t) => t.id === id)!;

/** Hoeveel kunstjes dit dier mag leren: één per vriendschapsniveau (minstens 1 hartjesniveau). */
export const trickSlots = (a: OwnedAnimal) => Math.max(0, friendship(a.love));

/** Het volgende kunstje dat dit dier kan leren, of waarom nog niet. */
export function nextTrick(a: OwnedAnimal): { trick: TrickId } | { trick: null; reason: string } {
  const known = a.tricks ?? [];
  const next = TRICKS.find((t) => !known.includes(t.id));
  if (!next) return { trick: null, reason: `${a.name} kent alle kunstjes al!` };
  if (known.length >= trickSlots(a))
    return { trick: null, reason: `${a.name} moet je eerst nog wat beter kennen. Aai en verwen het, dan leert het straks een nieuw kunstje.` };
  return { trick: next.id };
}

export function learnTrick(s: SaveData, animalId: string, trick: TrickId): Result<{ hearts: number }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  const next = nextTrick(a);
  if (next.trick !== trick) return fail(next.trick === null ? next.reason : 'Eerst een ander kunstje.');
  // niet (a.tricks ??= []).push(...): bij het spel (een $state-proxy) gaat die push naar een los lijstje
  a.tricks ??= [];
  a.tricks.push(trick);
  a.love += HEARTS.trick;
  s.hearts += HEARTS.trick;
  stamp(s, 'kunstje');
  return { ok: true, hearts: HEARTS.trick };
}

// ---------------------------------------------------------------- ontdekken

/** Oogsten op de boerderij: elke soort één keer per dag. */
export const HARVEST: Record<Exclude<Produce, 'lolly'>, number> = { appel: 3, wortel: 3, ei: 2, aardbei: 4 };

export function harvestedToday(s: SaveData, what: Produce, now: Date): boolean {
  return s.farm.day === dayKey(now) && s.farm.done.includes(what);
}

export function harvest(s: SaveData, what: Exclude<Produce, 'lolly'>, now: Date): Result<{ n: number }> {
  const day = dayKey(now);
  if (s.farm.day !== day) s.farm = { day, done: [] };
  if (s.farm.done.includes(what)) return fail('Morgen is er weer nieuw!');
  const n = Math.min(HARVEST[what], basketRoom(s));
  if (n < 1) return fail('Je mandje is vol. Geef eerst wat lekkers weg!');
  s.farm.done.push(what);
  addToBasket(s, { kind: 'oogst', what, n });
  if (!s.harvested.includes(what)) s.harvested.push(what);
  stamp(s, 'oogst');
  if (Object.keys(HARVEST).every((p) => s.harvested.includes(p as Produce))) stamp(s, 'alle-oogst');
  return { ok: true, n };
}

/** Een boek uit de bibliotheek uitgelezen. */
export function readBook(s: SaveData, bookId: string, total: number): Result {
  if (!s.books.includes(bookId)) s.books.push(bookId);
  stamp(s, 'lezen');
  if (s.books.length >= total) stamp(s, 'boekenwurm');
  return { ok: true };
}

/** Een sterrenbeeld gevonden in de sterrenwacht. */
export function findConstellation(s: SaveData, id: string): Result<{ fresh: boolean }> {
  const fresh = !s.constellations.includes(id);
  if (fresh) s.constellations.push(id);
  stamp(s, 'sterren');
  return { ok: true, fresh };
}

/** Een dier kroonen tot koning(in) van de dag in het kasteel. */
export function crown(s: SaveData, animalId: string, now: Date): Result<{ hearts: number }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  s.royal = { id: a.id, day: dayKey(now) };
  const hearts = onceToday(s, a, 'feest', HEARTS.party, now);
  stamp(s, 'feest');
  return { ok: true, hearts };
}

/** Koning(in) van vandaag, als die er is. */
export const royalToday = (s: SaveData, now: Date) => (s.royal?.day === dayKey(now) ? s.royal.id : null);

/** Een dier in het wolkenbed laten dromen. */
export function dream(s: SaveData, animalId: string, now: Date): Result<{ hearts: number }> {
  const a = findAnimal(s, animalId);
  if (!a) return fail('Dit dier bestaat niet.');
  const hearts = onceToday(s, a, 'droom', HEARTS.dream, now);
  stamp(s, 'dromen');
  return { ok: true, hearts };
}

// ---------------------------------------------------------------- wandelgroepje

export const MAX_COMPANIONS = 3;

/** Wie er meegaat naar het dorp (hooguit 3 eigen dieren). */
export function setCompanions(s: SaveData, ids: string[]): Result {
  const own = new Set(s.animals.map((a) => a.id));
  const clean = [...new Set(ids)].filter((id) => own.has(id)).slice(0, MAX_COMPANIONS);
  if (!clean.length) return fail('Kies minstens één dier.');
  s.companions = clean;
  return { ok: true };
}

/** De maatjes die nu meegaan; heb je nog niemand gekozen, dan de eerste drie. */
export function companionsOf(s: SaveData): OwnedAnimal[] {
  const chosen = s.companions.map((id) => findAnimal(s, id)).filter((a): a is OwnedAnimal => !!a);
  return chosen.length ? chosen : s.animals.slice(0, MAX_COMPANIONS);
}

// ---------------------------------------------------------------- Dorpspas

export type StampId =
  | 'ijs'
  | 'ijs-lief'
  | 'koek'
  | 'koek-lief'
  | 'dokter'
  | 'stickers'
  | 'wassen'
  | 'accessoire'
  | 'spelen'
  | 'gym'
  | 'gym-goud'
  | 'kunstje'
  | 'lezen'
  | 'boekenwurm'
  | 'oogst'
  | 'alle-oogst'
  | 'dromen'
  | 'sterren'
  | 'feest';

export interface StampDef {
  id: StampId;
  label: string;
  /** hoe je hem krijgt */
  how: string;
  activity: ActivityId;
}

export const STAMPS: StampDef[] = [
  { id: 'ijs', label: 'Eerste ijsje', how: 'Maak een ijsje in de ijssalon', activity: 'ijs' },
  { id: 'ijs-lief', label: 'Lievelingsijs', how: 'Ontdek het lievelingsijs van een dier', activity: 'ijs' },
  { id: 'koek', label: 'Bakker', how: 'Bak een plaat koekjes', activity: 'bakken' },
  { id: 'koek-lief', label: 'Lievelingskoekje', how: 'Ontdek het lievelingskoekje van een dier', activity: 'bakken' },
  { id: 'dokter', label: 'Check-up', how: 'Laat een dier nakijken bij de dierenarts', activity: 'dokter' },
  { id: 'stickers', label: 'Stickerboek', how: 'Verzamel 5 verschillende stickers', activity: 'dokter' },
  { id: 'wassen', label: 'Schoon en fris', how: 'Was, föhn en borstel een dier', activity: 'kapper' },
  { id: 'accessoire', label: 'Mooi gemaakt', how: 'Koop een accessoire bij de kapper', activity: 'kapper' },
  { id: 'spelen', label: 'Spelen', how: 'Speel met een dier in de speeltuin', activity: 'spelen' },
  { id: 'gym', label: 'Sportief', how: 'Doe de kangoeroesprongen in de gymzaal', activity: 'gym' },
  { id: 'gym-goud', label: 'Goud!', how: 'Haal een gouden medaille', activity: 'gym' },
  { id: 'kunstje', label: 'Slim dier', how: 'Leer een dier een kunstje op school', activity: 'school' },
  { id: 'lezen', label: 'Voorlezen', how: 'Lees een boek in de bibliotheek', activity: 'lezen' },
  { id: 'boekenwurm', label: 'Boekenwurm', how: 'Lees alle boeken', activity: 'lezen' },
  { id: 'oogst', label: 'Oogsten', how: 'Oogst iets op de boerderij', activity: 'oogsten' },
  { id: 'alle-oogst', label: 'Boer', how: 'Oogst appels, wortels, eitjes en aardbeien', activity: 'oogsten' },
  { id: 'dromen', label: 'Dromen', how: 'Laat een dier dromen in het Regenbooghuis', activity: 'dromen' },
  { id: 'sterren', label: 'Sterrenkijker', how: 'Vind een sterrenbeeld in de Sterrenwacht', activity: 'sterren' },
  { id: 'feest', label: 'Feest!', how: 'Kroon een dier in het Kasteel', activity: 'feest' },
];

/** Per buurtje de stempels, en het cadeau bij een volle rij. */
export const PASS_ROWS: { street: StreetId; stamps: StampId[]; gift: DecorId }[] = [
  { street: 'snoep', stamps: ['ijs', 'ijs-lief', 'koek', 'koek-lief'], gift: 'ijslamp' },
  { street: 'zorg', stamps: ['dokter', 'stickers', 'wassen', 'accessoire'], gift: 'hartjesmand' },
  { street: 'spel', stamps: ['spelen', 'gym', 'gym-goud', 'kunstje'], gift: 'bekerkast' },
  { street: 'rand', stamps: ['lezen', 'boekenwurm', 'oogst', 'alle-oogst'], gift: 'moestuin' },
  { street: 'diploma', stamps: ['dromen', 'sterren', 'feest'], gift: 'sterrenslinger' },
];

/** Nieuwe cadeaus van de Dorpspas die nog getoond moeten worden. */
export const passGiftsWaiting = (s: SaveData) => s.passGifts.filter((g) => !s.passSeen.includes(g));

/** Een stempel zetten. Een volle rij geeft het cadeau van dat buurtje (in je rugzak). */
export function stamp(s: SaveData, id: StampId): boolean {
  if (s.stamps.includes(id)) return false;
  s.stamps.push(id);
  for (const row of PASS_ROWS) {
    if (s.passGifts.includes(row.gift) || !row.stamps.every((x) => s.stamps.includes(x))) continue;
    s.passGifts.push(row.gift);
    s.decor[row.gift] = (s.decor[row.gift] ?? 0) + 1;
  }
  return true;
}

export const stampDef = (id: StampId) => STAMPS.find((x) => x.id === id)!;
export const streetName = (id: StreetId) => STREETS.find((x) => x.id === id)!.name;
export const giftName = (id: DecorId) => decorDef(id).name;

// ---------------------------------------------------------------- winkeliers

export interface ActivityDef {
  /** tekst op de grote knop */
  button: string;
  host: { species: Species; name: string; wear: Partial<Record<Slot, AccessoryId>> };
  /** wat de winkelier zegt als je binnenkomt */
  hello: string;
  /** korte uitleg voor de winkel ("Maak ijsjes voor je dieren") */
  about: string;
}

export const ACTIVITIES: Record<ActivityId, ActivityDef> = {
  ijs: { button: 'IJsje maken', host: { species: 'polarbear', name: 'IJsbeer Ivo', wear: { head: 'petje', neck: 'vlinderdas' } }, hello: 'Welkom! Hier maak je je eigen ijsje, met wel drie bolletjes. Wie lust er een ijsje?', about: 'Maak ijsjes en geef ze aan je dieren.' },
  bakken: { button: 'Koekjes bakken', host: { species: 'puppy', name: 'Bakker Bas', wear: { head: 'koksmuts' } }, hello: 'Goedemorgen! Zullen we samen koekjes bakken? Ze gaan zo in je mandje.', about: 'Bak koekjes voor in je mandje.' },
  dokter: { button: 'Check-up', host: { species: 'panda', name: 'Dokter Pien', wear: { neck: 'stethoscoop', face: 'brilletje' } }, hello: 'Hallo! Ik kijk of je dieren groot en sterk worden. Wie gaat er op de weegschaal?', about: 'Weeg en meet je dieren bij een check-up.' },
  kapper: { button: 'Wassen en mooi maken', host: { species: 'fox', name: 'Kapper Kiki', wear: { head: 'strik-roze', neck: 'sjaal' } }, hello: 'Hoi! Hier worden je dieren schoon, pluizig en heel mooi. Kies maar wie er in bad gaat.', about: 'Was je dieren en geef ze strikjes en hoedjes.' },
  spelen: { button: 'Spelen', host: { species: 'hedgehog', name: 'Opa Egel', wear: { head: 'strohoed' } }, hello: 'Welkom in de speeltuin! Sleep een dier naar de schommel, de glijbaan, de wip of de zandbak.', about: 'Schommelen, glijden, wippen en graven.' },
  gym: { button: 'Kangoeroesprongen', host: { species: 'joey', name: 'Coach Kangoeroe', wear: { head: 'zweetband' } }, hello: 'Sportief hoor! Op de mat springen we met grote sprongen. Tik waar je dier landt.', about: 'Kangoeroesprongen op de getallenmat.' },
  school: { button: 'Kunstje leren', host: { species: 'lamb', name: 'Juf Wolly', wear: { face: 'brilletje', neck: 'sjaal' } }, hello: 'Welkom in de klas! Ik doe een kunstje voor, en jij leert het aan je dier. Goed opletten!', about: 'Je dieren leren kunstjes.' },
  lezen: { button: 'Voorlezen', host: { species: 'owl', name: 'Meester Uil', wear: { face: 'brilletje' } }, hello: 'Sst, welkom in de bibliotheek. Kies een boek, dan lees ik het voor. Jouw dieren spelen erin mee!', about: 'Verhaaltjes waarin jouw dieren meespelen.' },
  oogsten: { button: 'Oogsten', host: { species: 'goat', name: 'Boer Sikkie', wear: { head: 'strohoed', neck: 'bandana' } }, hello: 'Goeiedag! Help je mee? Raap eitjes, trek wortels en pluk appels en aardbeien voor je mandje.', about: 'Raap eitjes en pluk appels voor je mandje.' },
  dromen: { button: 'Dromen', host: { species: 'rainbow-bunny', name: 'Regenboog', wear: {} }, hello: 'Welkom in het Regenbooghuis. Leg een dier in het wolkenbed, dan zien we wat het droomt.', about: 'Leg een dier in het wolkenbed en zie wat het droomt.' },
  sterren: { button: 'Sterren kijken', host: { species: 'wizard-owl', name: 'Sterrenkijker Merlijn', wear: {} }, hello: 'Kijk door de telescoop! Verbind de sterren met sprongen, dan zie je een sterrenbeeld.', about: 'Verbind de sterren tot een sterrenbeeld.' },
  feest: { button: 'Feest!', host: { species: 'princess-kitten', name: 'Prinses Rosalie', wear: {} }, hello: 'Welkom op het kasteel! Wie wordt vandaag koning of koningin? Kies een dier voor de troon.', about: 'Kies een koning of koningin van de dag.' },
};

// ---------------------------------------------------------------- sommen in het dorp

/** Tafels voor de sommen in het dorp: wat ze al geoefend heeft, en altijd 1, 2, 5 en 10. */
export function knownTables(s: SaveData): number[] {
  const practiced = Object.entries(s.steps)
    .filter(([, row]) => row.some((n) => n > 0))
    .map(([k]) => Number(k));
  return [...new Set([2, 5, 10, ...practiced, ...s.diplomas])].filter((t) => t >= 2 && t <= 10).sort((a, b) => a - b);
}

/** Drie antwoorden om uit te kiezen: het goede en twee die erop lijken. */
export function choices(answer: number, step: number, rng = Math.random): number[] {
  const near = [answer - step, answer + step, answer + 1, answer - 1, answer + 2].filter((n) => n > 0 && n !== answer);
  const picks = new Set<number>([answer]);
  while (picks.size < 3 && near.length) picks.add(near.splice(Math.floor(rng() * near.length), 1)[0]);
  return [...picks].sort((a, b) => a - b);
}
