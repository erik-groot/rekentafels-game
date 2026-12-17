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
