import { describe, expect, it } from 'vitest';
import {
  adoptPending,
  CHEST_COINS,
  countRound,
  dayKey,
  friendship,
  grantDiploma,
  moveAnimal,
  nextEggAnimal,
  openChest,
  openEgg,
  pet,
  PETS_PER_DAY,
  renameAnimal,
  weekKey,
} from '../src/lib/goals';
import { emptySave } from '../src/lib/save';

const day = (d: number) => new Date(2026, 11, d, 15, 0);

describe('dag- en weekdoel', () => {
  it('na 3 rondes op een dag staat het cadeaukistje klaar', () => {
    const s = emptySave();
    expect(countRound(s, day(14)).chest).toBe(false);
    countRound(s, day(14));
    expect(countRound(s, day(14)).chest).toBe(true);
    expect(s.daily.chest).toBe('ready');
    const coins = s.coins;
    expect(openChest(s).ok).toBe(true);
    expect(s.coins).toBe(coins + CHEST_COINS);
    expect(openChest(s).ok).toBe(false);
    // de volgende dag opnieuw
    countRound(s, day(15));
    expect(s.daily).toMatchObject({ rounds: 1, chest: 'none' });
  });
  it('na 4 speeldagen in een week ligt er een ei klaar met een bekend dier', () => {
    const s = emptySave();
    for (const d of [14, 15, 16]) expect(countRound(s, day(d)).egg).toBe(false);
    expect(countRound(s, day(17)).egg).toBe(true);
    expect(nextEggAnimal(s)).toBe('unicorn');
    expect(openEgg(s)).toMatchObject({ ok: true, species: 'unicorn' });
    expect(s.pending).toEqual(['unicorn']);
    expect(nextEggAnimal(s)).toBe('dragon');
  });
  it('rekent weken en dagen goed', () => {
    expect(weekKey(new Date(2026, 11, 17))).toBe('2026-W51');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('diploma en verdiende dieren', () => {
  it('geeft muntjes en het diplomadier, dat een plekje kiest', () => {
    const s = emptySave();
    expect(grantDiploma(s, 7)).toBe('owl');
    expect(s.coins).toBe(50);
    expect(s.pending).toEqual(['owl']);
    expect(adoptPending(s, 0, 'tuin').ok).toBe(false); // nog niet gebouwd
    expect(adoptPending(s, 0, 'woonkamer').ok).toBe(true);
    expect(s.pending).toEqual([]);
    expect(s.animals.at(-1)).toMatchObject({ species: 'owl', area: 'woonkamer' });
    grantDiploma(s, 7);
    expect(s.pending).toEqual([]); // geen tweede uil
  });
});

describe('vriendschap', () => {
  it('aaien geeft een paar hartjes per dag', () => {
    const s = emptySave();
    const id = s.animals[0].id;
    for (let i = 0; i < PETS_PER_DAY; i++) expect(pet(s, id, day(14))).toBe(true);
    expect(pet(s, id, day(14))).toBe(false);
    expect(s.hearts).toBe(PETS_PER_DAY);
    expect(pet(s, id, day(15))).toBe(true);
    expect(friendship(s.animals[0].love)).toBe(1);
  });
  it('kan een dier hernoemen en verhuizen', () => {
    const s = emptySave();
    const id = s.animals[0].id;
    expect(renameAnimal(s, id, '  Poekie  ').ok).toBe(true);
    expect(s.animals[0].name).toBe('Poekie');
    expect(renameAnimal(s, id, '   ').ok).toBe(false);
    expect(moveAnimal(s, id, 'keuken').ok).toBe(false);
    s.areas.push('keuken');
    expect(moveAnimal(s, id, 'keuken').ok).toBe(true);
    s.areas.push('tuin');
    expect(moveAnimal(s, id, 'tuin').ok).toBe(false);
  });
});
