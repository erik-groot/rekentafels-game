import { describe, expect, it } from 'vitest';
import { answerOf, makeRound, requeueIfWrong } from '../src/lib/round';
import { coinsForAnswer, FAST_MS, roundBonus, starsFor } from '../src/lib/rewards';

describe('makeRound', () => {
  it('bevat elke som van de tafel precies één keer', () => {
    for (let t = 1; t <= 10; t++) {
      const round = makeRound(t);
      expect(round).toHaveLength(10);
      expect(round.every((q) => q.b === t)).toBe(true);
      expect(round.map((q) => q.a).sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
  });

  it('husselt de volgorde', () => {
    const orders = new Set(Array.from({ length: 20 }, () => makeRound(4).map((q) => q.a).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('berekent het antwoord', () => {
    expect(answerOf({ a: 7, b: 8 })).toBe(56);
  });
});

describe('requeueIfWrong', () => {
  const q = { a: 3, b: 4 };
  it('zet een fout antwoord één keer achteraan', () => {
    const once = requeueIfWrong([q], q, false);
    expect(once).toEqual([q, { a: 3, b: 4, retry: true }]);
    expect(requeueIfWrong(once, once[1], false)).toBe(once);
  });
  it('doet niets bij een goed antwoord', () => {
    expect(requeueIfWrong([q], q, true)).toEqual([q]);
  });
});

describe('beloningen', () => {
  it('geeft een bliksembonus bij snel antwoorden', () => {
    expect(coinsForAnswer(true, FAST_MS - 1)).toBe(2);
    expect(coinsForAnswer(true, FAST_MS + 1)).toBe(1);
    expect(coinsForAnswer(false, 100)).toBe(0);
  });
  it('geeft sterren en een bonus', () => {
    expect([starsFor(0), starsFor(2), starsFor(3)]).toEqual([3, 2, 1]);
    expect(roundBonus(0)).toBeGreaterThan(roundBonus(1));
  });
});
