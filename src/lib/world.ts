// Regels voor kopen en inrichten. Puur (zonder opslag), zodat ze te testen zijn.
import {
  AREAS,
  areaDef,
  BASE_SPOTS,
  BIG_SPOTS,
  decorDef,
  fitsArea,
  homesFor,
  MAX_ITEMS_PER_AREA,
  snapDecor,
  speciesDef,
  type AreaId,
  type DecorId,
  type Species,
  upgradePrice,
} from './catalog';
import type { PlacedDecor, SaveData } from './save';

export type Result = { ok: true } | { ok: false; reason: string };

const fail = (reason: string): Result => ({ ok: false, reason });

export function placedCount(s: SaveData, item: DecorId): number {
  let n = 0;
  for (const list of Object.values(s.placed)) for (const p of list ?? []) if (p.item === item) n++;
  return n;
}

/** Hoeveel van dit voorwerp nog in je "rugzak" zit (gekocht maar niet geplaatst). */
export function available(s: SaveData, item: DecorId): number {
  return (s.decor[item] ?? 0) - placedCount(s, item);
}

export function animalsIn(s: SaveData, area: AreaId) {
  return s.animals.filter((a) => a.area === area);
}

/** Hoeveel dieren er in een verblijf passen: 3, of 5 met een uitbouw. In het dorp woont niemand. */
export function capacity(s: SaveData, area: AreaId): number {
  if (areaDef(area).village) return 0;
  return s.upgraded.includes(area) ? BIG_SPOTS : BASE_SPOTS;
}

export function hasRoomFor(s: SaveData, area: AreaId): boolean {
  return s.areas.includes(area) && animalsIn(s, area).length < capacity(s, area);
}

/** Dieren die nog in een dorpsgebouw logeren (van vóór dec 2026) en een plekje thuis zoeken. */
export function guests(s: SaveData) {
  return s.animals.filter((a) => areaDef(a.area).village);
}

/** Verblijven waar dit dier nu zou kunnen wonen. */
export function freeHomes(s: SaveData, species: Species): AreaId[] {
  return homesFor(species).filter((a) => hasRoomFor(s, a));
}

export function buyArea(s: SaveData, area: AreaId): Result {
  if (s.areas.includes(area)) return fail('Dit heb je al.');
  const def = areaDef(area);
  if (s.coins < def.price) return fail('Niet genoeg muntjes.');
  s.coins -= def.price;
  s.areas.push(area);
  return { ok: true };
}

/** Een uitbouw: van 3 naar 5 plekjes. */
export function buyUpgrade(s: SaveData, area: AreaId): Result {
  const def = areaDef(area);
  if (def.village) return fail('In het dorp woont niemand.');
  if (!s.areas.includes(area)) return fail('Bouw dit eerst.');
  if (s.upgraded.includes(area)) return fail('Dit is al groot.');
  const price = upgradePrice(def);
  if (s.coins < price) return fail('Niet genoeg muntjes.');
  s.coins -= price;
  s.upgraded.push(area);
  return { ok: true };
}

/**
 * Sinds dec 2026 woont er niemand meer in het dorp. Wie er woonde, verhuist naar huis:
 * eerst naar een vrij plekje, dieren van de Boerderij naar het Erf (dat krijg je dan gratis),
 * en is alles vol, dan krijgt een verblijf gratis een uitbouw. Past het dan nog niet,
 * dan blijft het dier logeren tot je een plekje kiest. Er raakt nooit een dier kwijt.
 */
export function moveHomeFromVillage(s: SaveData) {
  const away = guests(s);
  if (!away.length) return;
  if (away.some((a) => a.area === 'boerderij') && !s.areas.includes('erf')) s.areas.push('erf');
  const homes = () => AREAS.filter((a) => !a.village && s.areas.includes(a.id)).map((a) => a.id);
  for (const a of away) {
    const prefer: AreaId[] = a.area === 'boerderij' ? ['erf'] : [];
    let to = [...prefer, ...homes()].find((h) => hasRoomFor(s, h));
    if (!to) {
      const grow = [...prefer, ...homes()].find((h) => !s.upgraded.includes(h));
      if (grow) {
        s.upgraded.push(grow);
        to = grow;
      }
    }
    if (to) a.area = to;
  }
}

export function buyDecor(s: SaveData, item: DecorId): Result {
  const def = decorDef(item);
  if (s.coins < def.price) return fail('Niet genoeg muntjes.');
  s.coins -= def.price;
  s.decor[item] = (s.decor[item] ?? 0) + 1;
  return { ok: true };
}

export function buyAnimal(s: SaveData, species: Species, area: AreaId, name?: string): Result {
  const def = speciesDef(species);
  if (!homesFor(species).includes(area)) return fail('Hier kan dit dier niet wonen.');
  if (!hasRoomFor(s, area)) return fail('Daar is geen plek meer.');
  if (s.coins < def.price) return fail('Niet genoeg muntjes.');
  s.coins -= def.price;
  const taken = new Set(s.animals.map((a) => a.name));
  const free = def.names.find((n) => !taken.has(n)) ?? `${def.label} ${s.animals.length + 1}`;
  const id = `a${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  s.animals.push({ id, species, name: name ?? free, area, love: 0, lovedDay: '', lovedToday: 0 });
  return { ok: true };
}

/** Wat je net kocht, om het nog even terug te kunnen draaien. */
export type Purchase =
  | { kind: 'decor'; item: DecorId }
  | { kind: 'animal'; id: string }
  | { kind: 'area'; area: AreaId }
  | { kind: 'upgrade'; area: AreaId };

/** Een aankoop ongedaan maken: weg ermee en precies de muntjes terug. Alleen als hij nog niet in
 *  gebruik is. Geeft de teruggegeven muntjes. */
export function refund(s: SaveData, p: Purchase): Result & { price?: number } {
  const back = (price: number) => {
    s.coins += price;
    return { ok: true as const, price };
  };
  if (p.kind === 'decor') {
    if (available(s, p.item) < 1) return fail('Dit staat al in een kamer.');
    s.decor[p.item] = s.decor[p.item]! - 1;
    if (!s.decor[p.item]) delete s.decor[p.item];
    return back(decorDef(p.item).price);
  }
  if (p.kind === 'animal') {
    const i = s.animals.findIndex((a) => a.id === p.id);
    if (i < 0) return fail('Dit dier woont hier niet meer.');
    const [a] = s.animals.splice(i, 1);
    s.companions = s.companions.filter((id) => id !== a.id);
    return back(speciesDef(a.species).price);
  }
  if (p.kind === 'area') {
    if (!s.areas.includes(p.area)) return fail('Dit is er niet meer.');
    if (animalsIn(s, p.area).length || s.placed[p.area]?.length || s.upgraded.includes(p.area)) return fail('Hier woont of staat al iets.');
    s.areas = s.areas.filter((a) => a !== p.area);
    return back(areaDef(p.area).price);
  }
  if (!s.upgraded.includes(p.area)) return fail('Dit is er niet meer.');
  if (animalsIn(s, p.area).length > BASE_SPOTS) return fail('Alle plekjes zijn al bezet.');
  s.upgraded = s.upgraded.filter((a) => a !== p.area);
  return back(upgradePrice(areaDef(p.area)));
}

/** Welk stuk van de scène (x) op het scherm te zien is; standaard alles. */
export interface View {
  minX?: number;
  maxX?: number;
}

function findPlaced(s: SaveData, area: AreaId, id: string): PlacedDecor | undefined {
  return s.placed[area]?.find((p) => p.id === id);
}

/** Een voorwerp uit je rugzak neerzetten, zo dicht mogelijk bij (x, y). Geeft de nieuwe plek terug. */
export function placeDecor(
  s: SaveData,
  area: AreaId,
  item: DecorId,
  x: number,
  y: number,
  view: View = {},
): Result & { placed?: PlacedDecor } {
  if (!s.areas.includes(area)) return fail('Dit verblijf is nog niet gebouwd.');
  const def = decorDef(item);
  if (!fitsArea(def, areaDef(area))) return fail(def.place === 'outdoor' ? 'Dit hoort buiten.' : 'Dit hoort binnen.');
  if (available(s, item) < 1) return fail('Die heb je niet meer over.');
  // Niet `??=` gebruiken: bij reactieve state geeft dat het kale array terug, niet de proxy.
  if (!s.placed[area]) s.placed[area] = [];
  const list = s.placed[area]!;
  if (list.length >= MAX_ITEMS_PER_AREA) return fail('Het staat hier al vol.');
  let n = list.length + 1;
  while (list.some((p) => p.id === `p${n}`)) n++;
  const placed: PlacedDecor = { id: `p${n}`, item, ...snapDecor(def, x, y, view.minX, view.maxX) };
  list.push(placed);
  return { ok: true, placed };
}

/** Verschuiven. Wat je verschuift komt vooraan te staan (bij spullen op dezelfde hoogte). */
export function moveDecor(s: SaveData, area: AreaId, id: string, x: number, y: number, view: View = {}): Result {
  const list = s.placed[area];
  const p = findPlaced(s, area, id);
  if (!list || !p) return fail('Hier staat niets.');
  Object.assign(p, snapDecor(decorDef(p.item), x, y, view.minX, view.maxX));
  list.splice(list.indexOf(p), 1);
  list.push(p);
  return { ok: true };
}

export function flipDecor(s: SaveData, area: AreaId, id: string): Result {
  const p = findPlaced(s, area, id);
  if (!p) return fail('Hier staat niets.');
  if (p.flip) delete p.flip;
  else p.flip = true;
  return { ok: true };
}

/** Terug in de rugzak. */
export function removeDecor(s: SaveData, area: AreaId, id: string): Result {
  const list = s.placed[area];
  const i = list?.findIndex((p) => p.id === id) ?? -1;
  if (!list || i < 0) return fail('Hier staat niets.');
  list.splice(i, 1);
  return { ok: true };
}
