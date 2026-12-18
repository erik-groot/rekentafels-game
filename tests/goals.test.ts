import { describe, expect, it } from 'vitest';
import { adoptPending, dayKey, friendship, grantDiploma, grantDiplomaAreas, grantMixAnimal, moveAnimal, nextDiplomaArea, pet, PETS_PER_DAY, renameAnimal } from '../src/lib/goals';
import { DIPLOMA_ANIMAL, DIPLOMA_AREAS, SPECIES, speciesDef } from '../src/lib/catalog';
import { REWARD } from '../src/lib/rewards';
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
    expect(grantDiploma(s, 7)).toBe('wizard-owl');
    expect(s.coins).toBe(REWARD.diploma);
    expect(s.pending).toEqual(['wizard-owl']);
    expect(adoptPending(s, 0, 'tuin').ok).toBe(false); // nog niet gebouwd
    expect(adoptPending(s, 0, 'woonkamer').ok).toBe(true);
    expect(s.pending).toEqual([]);
    expect(s.animals.at(-1)).toMatchObject({ species: 'wizard-owl', area: 'woonkamer' });
    grantDiploma(s, 7);
    expect(s.pending).toEqual([]); // geen tweede uil
  });
});

describe('bijzondere diplomabeloningen', () => {
  it('elk diploma geeft een eigen bijzonder dier dat niet te koop is', () => {
    const animals = Object.values(DIPLOMA_ANIMAL);
    expect(new Set(animals).size).toBe(10);
    for (const sp of animals) {
      const d = speciesDef(sp);
      expect(d.exclusive, sp).toBe('diploma');
      expect(d.art, sp).toBeDefined();
      expect(!!(d.outfit?.length || d.effect), sp).toBe(true);
    }
    // Wat niet bij een diploma of mix hoort, is gewoon te koop.
    for (const sp of SPECIES.filter((x) => !x.exclusive)) expect(sp.price, sp.id).toBeGreaterThan(0);
  });
  it('geeft bij 3, 6 en 10 diploma\'s een bijzonder gebouw met cadeau', () => {
    const s = emptySave();
    expect(DIPLOMA_AREAS.map((a) => a.diplomas)).toEqual([3, 6, 10]);
    s.diplomas = [1, 2];
    expect(grantDiplomaAreas(s)).toEqual([]);
    expect(nextDiplomaArea(s)).toMatchObject({ area: { id: 'regenbooghuis' }, left: 1 });
    s.diplomas.push(5);
    expect(grantDiplomaAreas(s)).toEqual(['regenbooghuis']);
    expect(s.placed.regenbooghuis?.map((p) => p.item)).toEqual(['wolkenbed']);
    expect(grantDiplomaAreas(s)).toEqual([]);
    s.diplomas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(grantDiplomaAreas(s)).toEqual(['sterrenwacht', 'kasteel']);
    expect(nextDiplomaArea(s)).toBeNull();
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
    // elk dier mag overal thuis wonen, maar niet in het dorp
    s.areas.push('tuin', 'bakkerij');
    expect(moveAnimal(s, id, 'tuin').ok).toBe(true);
    expect(moveAnimal(s, id, 'bakkerij').ok).toBe(false);
  });
});
