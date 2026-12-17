// Doelen en grote beloningen: dagdoel (cadeaukistje), weekdoel (verrassingsei),
// tafeldiploma's (een exclusief dier) en vriendschap met je dieren.
// Puur, zodat het te testen is: alles werkt op een SaveData-object.
import { DIPLOMA_ANIMAL, EGG_ANIMALS, homesFor, speciesDef, type AreaId, type Species } from './catalog';
import { REWARD } from './rewards';
import type { SaveData } from './save';
import { hasRoomFor, type Result } from './world';

export const DAILY_GOAL = 3; // rondes per dag
export const WEEK_GOAL = 4; // speeldagen per week
export const CHEST_COINS = 25;
export const EGG_FALLBACK_COINS = 60;
export const PETS_PER_DAY = 5; // hartjes per dier per dag

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** ISO-weeknummer, bv. "2026-W51". */
export function weekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${pad(week)}`;
}

/** Zet dag- en weekdoel op de juiste dag (nieuwe dag = opnieuw beginnen). */
export function rollOver(s: SaveData, now: Date) {
  const day = dayKey(now);
  if (s.daily.day !== day) s.daily = { day, rounds: 0, chest: 'none' };
  const week = weekKey(now);
  if (s.week.id !== week) s.week = { id: week, days: [], egg: 'none' };
}

/** Na elke ronde: tel mee voor het dag- en weekdoel. Geeft terug wat er nu klaarstaat. */
export function countRound(s: SaveData, now: Date): { chest: boolean; egg: boolean } {
  rollOver(s, now);
  s.rounds += 1;
  s.daily.rounds += 1;
  const day = dayKey(now);
  if (!s.week.days.includes(day)) s.week.days.push(day);
  const chest = s.daily.chest === 'none' && s.daily.rounds >= DAILY_GOAL;
  if (chest) s.daily.chest = 'ready';
  const egg = s.week.egg === 'none' && s.week.days.length >= WEEK_GOAL;
  if (egg) s.week.egg = 'ready';
  return { chest, egg };
}

export function openChest(s: SaveData): Result & { coins?: number } {
  if (s.daily.chest !== 'ready') return { ok: false, reason: 'Er staat geen kistje klaar.' };
  s.daily.chest = 'opened';
  s.coins += CHEST_COINS;
  return { ok: true, coins: CHEST_COINS };
}

const owns = (s: SaveData, sp: Species) => s.animals.some((a) => a.species === sp) || s.pending.includes(sp);

/** Wat zit er in het volgende ei? (Vooraf te zien: geen gokje.) */
export function nextEggAnimal(s: SaveData): Species | null {
  return EGG_ANIMALS.find((sp) => !owns(s, sp)) ?? null;
}

export function openEgg(s: SaveData): Result & { species?: Species; coins?: number } {
  if (s.week.egg !== 'ready') return { ok: false, reason: 'Er ligt geen ei klaar.' };
  s.week.egg = 'opened';
  const sp = nextEggAnimal(s);
  if (sp) {
    s.pending.push(sp);
    return { ok: true, species: sp };
  }
  s.coins += EGG_FALLBACK_COINS;
  return { ok: true, coins: EGG_FALLBACK_COINS };
}

/** Tafeldiploma gehaald: muntjes en het diplomadier (wacht op een plekje). */
export function grantDiploma(s: SaveData, table: number): Species {
  s.coins += REWARD.diploma;
  const sp = DIPLOMA_ANIMAL[table];
  if (!owns(s, sp)) s.pending.push(sp);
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
