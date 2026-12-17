// Grote beloningen: tafeldiploma's en mixen leveren een exclusief dier op.
// En vriendschap met je dieren.
// Puur, zodat het te testen is: alles werkt op een SaveData-object.
import { DIPLOMA_ANIMAL, MIX_ANIMAL, homesFor, speciesDef, type AreaId, type Species } from './catalog';
import { REWARD } from './rewards';
import type { SaveData } from './save';
import { hasRoomFor, type Result } from './world';

export const PETS_PER_DAY = 5; // hartjes per dier per dag

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const owns = (s: SaveData, sp: Species) => s.animals.some((a) => a.species === sp) || s.pending.includes(sp);

/** Tafeldiploma gehaald: muntjes en het diplomadier (wacht op een plekje). */
export function grantDiploma(s: SaveData, table: number): Species {
  s.coins += REWARD.diploma;
  const sp = DIPLOMA_ANIMAL[table];
  if (!owns(s, sp)) s.pending.push(sp);
  return sp;
}

/** Eerste ster bij een mix met een eigen dier (Grote mix, Meesterlevel). */
export function grantMixAnimal(s: SaveData, mixId: string): Species | null {
  const sp = MIX_ANIMAL[mixId];
  if (!sp || owns(s, sp)) return null;
  s.pending.push(sp);
  return sp;
}

/** Een verdiend dier een plekje geven. */
export function adoptPending(s: SaveData, index: number, area: AreaId): Result {
  const sp = s.pending[index];
  if (!sp) return { ok: false, reason: 'Dit dier staat niet klaar.' };
  if (!homesFor(sp).includes(area)) return { ok: false, reason: 'Hier kan dit dier niet wonen.' };
  if (!hasRoomFor(s, area)) return { ok: false, reason: 'Daar is geen plek meer.' };
  const def = speciesDef(sp);
  const taken = new Set(s.animals.map((a) => a.name));
  const name = def.names.find((n) => !taken.has(n)) ?? def.label;
  const id = `a${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  s.animals.push({ id, species: sp, name, area, love: 0, lovedDay: '', lovedToday: 0 });
  s.pending.splice(index, 1);
  return { ok: true };
}

/** Aaien: een hartje, maar hooguit een paar per dier per dag. */
export function pet(s: SaveData, animalId: string, now: Date): boolean {
  const a = s.animals.find((x) => x.id === animalId);
  if (!a) return false;
  const day = dayKey(now);
  if (a.lovedDay !== day) {
    a.lovedDay = day;
    a.lovedToday = 0;
  }
  if (a.lovedToday >= PETS_PER_DAY) return false;
  a.lovedToday += 1;
  a.love += 1;
  s.hearts += 1;
  return true;
}

/** Vriendschapsniveau 0 t/m 5 (hartjes in het paspoort). */
const LOVE_LEVELS = [3, 10, 25, 50, 90];
export const friendship = (love: number) => LOVE_LEVELS.filter((n) => love >= n).length;
export const nextFriendship = (love: number) => LOVE_LEVELS.find((n) => love < n) ?? null;

export function renameAnimal(s: SaveData, animalId: string, name: string): Result {
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!clean) return { ok: false, reason: 'Een naam mag niet leeg zijn.' };
  const a = s.animals.find((x) => x.id === animalId);
  if (!a) return { ok: false, reason: 'Dit dier bestaat niet.' };
  a.name = clean;
  return { ok: true };
}

/** Een dier verhuizen naar een ander verblijf waar het mag wonen. */
export function moveAnimal(s: SaveData, animalId: string, area: AreaId): Result {
  const a = s.animals.find((x) => x.id === animalId);
  if (!a) return { ok: false, reason: 'Dit dier bestaat niet.' };
  if (a.area === area) return { ok: true };
  if (!homesFor(a.species).includes(area)) return { ok: false, reason: 'Hier kan dit dier niet wonen.' };
  if (!hasRoomFor(s, area)) return { ok: false, reason: 'Daar is geen plek meer.' };
  a.area = area;
  return { ok: true };
}
