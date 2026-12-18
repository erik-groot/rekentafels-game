import { describe, expect, it } from 'vitest';
import { requeueIfWrong } from '../src/lib/round';
import { coinsForAnswer, FAST_MS, roundBonus, starsFor } from '../src/lib/rewards';
import type { Question } from '../src/lib/learn';

describe('requeueIfWrong', () => {
  const q: Question = { a: 3, b: 4, kind: 'normal' };
  it('zet een fout antwoord één keer achteraan', () => {
    const once = requeueIfWrong([q], q, false);
    expect(once).toEqual([q, { a: 3, b: 4, kind: 'normal', retry: true }]);
    expect(requeueIfWrong(once, once[1], false)).toBe(once);
  });
  it('doet niets bij een goed antwoord', () => {
    expect(requeueIfWrong([q], q, true)).toEqual([q]);
  });
});

describe('beloningen', () => {
  it('geeft alleen in snelheidsrondes een bliksembonus', () => {
    expect(coinsForAnswer(true, FAST_MS - 1, true)).toBe(2);
    expect(coinsForAnswer(true, FAST_MS + 1, true)).toBe(1);
    expect(coinsForAnswer(true, FAST_MS - 1)).toBe(1);
    expect(coinsForAnswer(false, 100, true)).toBe(0);
  });
  it('geeft sterren en een bonus', () => {
    expect([starsFor(0), starsFor(2), starsFor(3)]).toEqual([3, 2, 1]);
    expect(roundBonus(0)).toBeGreaterThan(roundBonus(1));
  });
});
