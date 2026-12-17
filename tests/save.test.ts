import { describe, expect, it } from 'vitest';
import { emptySave, parseSave, pickNewer } from '../src/lib/save';

describe('parseSave', () => {
  it('vult ontbrekende velden aan en negeert rommel', () => {
    const s = parseSave({ coins: 12, bestStars: { '3': 2, '11': 3, x: 1, '4': 9 }, hearts: -5 });
    expect(s).toMatchObject({ coins: 12, hearts: 0, bestStars: { '3': 2 }, sound: true });
  });
  it('geeft null bij geen object', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave('hoi')).toBeNull();
  });
  it('geeft een oud bestand (v1) het starthuis, met behoud van muntjes', () => {
    const s = parseSave({ v: 1, coins: 25, rounds: 3, bestStars: { '4': 2 } })!;
    expect(s.coins).toBe(25);
    expect(s.areas).toEqual(['woonkamer']);
    expect(s.animals).toHaveLength(1);
    expect(s.placed.woonkamer).toEqual({ f1: 'mand', f2: 'plant' });
  });
  it('gooit onbekende verblijven, dieren en spullen weg', () => {
    const s = parseSave({
      areas: ['woonkamer', 'zolder'],
      animals: [
        { id: 'a', species: 'draak', name: 'X', area: 'woonkamer' },
        { id: 'b', species: 'bunny', name: 'Hop', area: 'tuin' },
        { id: 'c', species: 'kitten', name: 'Mimi', area: 'woonkamer' },
      ],
      decor: { bank: 1, raket: 3 },
      placed: { woonkamer: { f1: 'bank', f2: 'bank' } },
    })!;
    expect(s.areas).toEqual(['woonkamer']);
    expect(s.animals.map((a) => a.id)).toEqual(['c']);
    expect(s.decor).toEqual({ bank: 1 });
    // één bank kan maar op één plek staan
    expect(Object.values(s.placed.woonkamer ?? {})).toEqual(['bank']);
  });
});

describe('pickNewer', () => {
  it('kiest de nieuwste versie', () => {
    const a = { ...emptySave(), updatedAt: 10, coins: 1 };
    const b = { ...emptySave(), updatedAt: 20, coins: 2 };
    expect(pickNewer(a, b)).toBe(b);
    expect(pickNewer(b, a)).toBe(b);
    expect(pickNewer(null, a)).toBe(a);
    expect(pickNewer(null, null).coins).toBe(0);
  });
});
