import { describe, expect, it } from 'vitest';
import { adoptPending, dayKey, friendship, grantDiploma, grantMixAnimal, moveAnimal, pet, PETS_PER_DAY, renameAnimal } from '../src/lib/goals';
import { emptySave } from '../src/lib/save';

const day = (d: number) => new Date(2026, 11, d, 15, 0);

describe('datum', () => {
  it('maakt een dagsleutel', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('mixdieren', () => {
  it('Grote mix geeft het eenhoorntje, maar maar één keer', () => {
    const s = emptySave();
    expect(grantMixAnimal(s, 'mix1')).toBeNull();
    expect(grantMixAnimal(s, 'groot')).toBe('unicorn');
    expect(grantMixAnimal(s, 'groot')).toBeNull();
    expect(grantMixAnimal(s, 'meester')).toBe('dragon');
    expect(s.pending).toEqual(['unicorn', 'dragon']);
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
