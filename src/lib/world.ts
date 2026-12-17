// Regels voor kopen en inrichten. Puur (zonder opslag), zodat ze te testen zijn.
import {
  areaDef,
  decorDef,
  fitsSlot,
  homesFor,
  speciesDef,
  type AreaId,
  type DecorId,
  type Species,
} from './catalog';
import type { SaveData } from './save';

export type Result = { ok: true } | { ok: false; reason: string };

const fail = (reason: string): Result => ({ ok: false, reason });

export function placedCount(s: SaveData, item: DecorId): number {
  let n = 0;
  for (const slots of Object.values(s.placed)) for (const id of Object.values(slots ?? {})) if (id === item) n++;
  return n;
}

/** Hoeveel van dit voorwerp nog in je "rugzak" zit (gekocht maar niet geplaatst). */
export function available(s: SaveData, item: DecorId): number {
  return (s.decor[item] ?? 0) - placedCount(s, item);
}

export function animalsIn(s: SaveData, area: AreaId) {
  return s.animals.filter((a) => a.area === area);
}

export function hasRoomFor(s: SaveData, area: AreaId): boolean {
  return s.areas.includes(area) && animalsIn(s, area).length < areaDef(area).spots.length;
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

export function placeDecor(s: SaveData, area: AreaId, slotId: string, item: DecorId): Result {
  if (!s.areas.includes(area)) return fail('Dit verblijf is nog niet gebouwd.');
  const slot = areaDef(area).slots.find((x) => x.id === slotId);
  if (!slot) return fail('Onbekende plek.');
  if (!fitsSlot(decorDef(item), slot)) return fail('Past hier niet.');
  const current = s.placed[area]?.[slotId];
  if (current !== item && available(s, item) < 1) return fail('Die heb je niet meer over.');
  (s.placed[area] ??= {})[slotId] = item;
  return { ok: true };
}

export function removeDecor(s: SaveData, area: AreaId, slotId: string): Result {
  const slots = s.placed[area];
  if (!slots?.[slotId]) return fail('Hier staat niets.');
  delete slots[slotId];
  return { ok: true };
}
