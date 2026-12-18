import { describe, expect, it } from 'vitest';
import {
  answerOf,
  applyResult,
  buildRound,
  choiceOptions,
  diplomaUnlocked,
  factKey,
  MIXES,
  mixUnlocked,
  nextLevel,
  PRACTICE,
  recordAnswer,
  roundStars,
  STEPS,
  stepUnlocked,
  type FactStat,
  type Progress,
} from '../src/lib/learn';

const empty = (): Progress => ({ steps: {}, diplomas: [], mixStars: {}, facts: {} });
/** voorspelbaar "toeval" */
function seeded(seed = 1) {
  let x = seed;
  return () => ((x = (x * 16807) % 2147483647) / 2147483647);
}
const NOW = Date.UTC(2026, 11, 17);

describe('stappen per tafel', () => {
  it('stap 1 (Snappen) is de hele tafel met plaatjes', () => {
    const r = buildRound({ type: 'step', table: 4, step: 0 }, empty(), NOW, seeded());
    expect(r).toHaveLength(10);
    expect(r.every((q) => q.kind === 'groups' && q.b === 4)).toBe(true);
    expect(r.map((q) => q.a).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it('stap 2 gaat op volgorde', () => {
    const r = buildRound({ type: 'step', table: 3, step: 1 }, empty(), NOW);
    expect(r.map((q) => q.a)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it('er zijn vier stappen: Omgekeerd zit er niet meer in', () => {
    expect(STEPS.map((s) => s.name)).toEqual(['Snappen', 'Op volgorde', 'Door elkaar', 'Vlot']);
    for (let step = 0; step < STEPS.length; step++) {
      const r = buildRound({ type: 'step', table: 6, step }, empty(), NOW, seeded());
      expect(r.some((q) => q.kind === 'missing')).toBe(false);
    }
    expect(answerOf({ a: 7, b: 6, kind: 'missing' })).toBe(7);
    expect(answerOf({ a: 7, b: 6, kind: 'normal' })).toBe(42);
  });
  it('door elkaar: zonder eerdere tafels alleen deze tafel, zonder dubbele', () => {
    const r = buildRound({ type: 'step', table: 7, step: 2 }, empty(), NOW, seeded());
    expect(r).toHaveLength(10);
    expect(r.every((q) => q.b === 7)).toBe(true);
    expect(new Set(r.map((q) => q.a)).size).toBe(10);
  });
  it('door elkaar: herhaalt lastige sommen uit eerdere tafels (~30%)', () => {
    const p = empty();
    p.steps['2'] = [3, 3, 3, 0];
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, 2)] = { box: a <= 4 ? 0 : 4, last: NOW, ms: 3000 };
    const r = buildRound({ type: 'step', table: 7, step: 2 }, p, NOW, seeded(3));
    expect(r).toHaveLength(10);
    const reviews = r.filter((q) => q.review);
    expect(reviews).toHaveLength(3);
    expect(reviews.every((q) => q.b === 2 && q.a <= 4)).toBe(true);
  });
  it('een stap gaat open als de vorige minstens één ster heeft', () => {
    const p = empty();
    expect(stepUnlocked(p, 5, 0)).toBe(true);
    expect(stepUnlocked(p, 5, 1)).toBe(false);
    p.steps['5'] = [1, 0, 0, 0];
    expect(stepUnlocked(p, 5, 1)).toBe(true);
    expect(diplomaUnlocked(p, 5)).toBe(false);
    p.steps['5'] = [1, 1, 1, 0];
    expect(diplomaUnlocked(p, 5)).toBe(false);
    p.steps['5'] = [1, 1, 1, 1];
    expect(diplomaUnlocked(p, 5)).toBe(true);
  });
});

describe('gemengde levels', () => {
  it('gaan open als alle tafels erin stap 3 hebben', () => {
    const p = empty();
    const mix1 = MIXES[0];
    expect(mixUnlocked(p, mix1)).toBe(false);
    for (const t of mix1.tables) p.steps[String(t)] = [1, 1, 1, 0];
    expect(mixUnlocked(p, mix1)).toBe(true);
  });
  it('gebruiken alleen sommen uit de tafels van de mix', () => {
    const r = buildRound({ type: 'mix', id: 'mix4' }, empty(), NOW, seeded(5));
    expect(r).toHaveLength(12);
    expect(r.every((q) => [6, 7].includes(q.a) || [6, 7].includes(q.b))).toBe(true);
  });
  it('het meesterlevel heeft ook omgekeerde sommen', () => {
    const r = buildRound({ type: 'mix', id: 'meester' }, empty(), NOW, seeded(2));
    expect(r).toHaveLength(15);
    expect(r.some((q) => q.kind === 'missing')).toBe(true);
  });
});

describe('beheersing (Leitner)', () => {
  it('gaat omhoog bij goed en terug naar 0 bij fout', () => {
    const facts: Record<string, FactStat> = {};
    const q = { a: 3, b: 7, kind: 'normal' as const };
    recordAnswer(facts, q, true, 2000, NOW);
    recordAnswer(facts, q, true, 2000, NOW);
    expect(facts['3x7'].box).toBe(2);
    recordAnswer(facts, q, false, 2000, NOW);
    expect(facts['3x7'].box).toBe(0);
  });
  it('3×7 en 7×3 tellen apart', () => {
    const facts: Record<string, FactStat> = {};
    recordAnswer(facts, { a: 3, b: 7, kind: 'normal' }, true, 2000, NOW);
    expect(facts['7x3']).toBeUndefined();
  });
  it('heel langzaam goed blijft hooguit in bakje 2', () => {
    const facts: Record<string, FactStat> = { '4x8': { box: 2, last: 0, ms: 12000 } };
    recordAnswer(facts, { a: 4, b: 8, kind: 'normal' }, true, 15000, NOW);
    expect(facts['4x8'].box).toBe(2);
  });
});

describe('sterren en voortgang', () => {
  it('Vlot telt ook de bliksemantwoorden', () => {
    expect(roundStars({ type: 'step', table: 3, step: 3 }, 0, 9, 10)).toBe(3);
    expect(roundStars({ type: 'step', table: 3, step: 3 }, 0, 3, 10)).toBe(1);
    expect(roundStars({ type: 'step', table: 3, step: 2 }, 0, 0, 10)).toBe(3);
  });
  it('telt alleen nieuwe sterren', () => {
    const p = empty();
    expect(applyResult(p, { type: 'step', table: 2, step: 0 }, 2, 1).newStars).toBe(2);
    expect(applyResult(p, { type: 'step', table: 2, step: 0 }, 3, 0).newStars).toBe(1);
    expect(applyResult(p, { type: 'step', table: 2, step: 0 }, 1, 3).newStars).toBe(0);
    expect(p.steps['2'][0]).toBe(3);
  });
  it('diploma alleen foutloos', () => {
    const p = empty();
    expect(applyResult(p, { type: 'diploma', table: 4 }, 2, 1).diploma).toBe(false);
    expect(applyResult(p, { type: 'diploma', table: 4 }, 3, 0).diploma).toBe(true);
    expect(p.diplomas).toEqual([4]);
  });
  it('stelt de volgende oefening voor in de schoolvolgorde', () => {
    const p = empty();
    expect(nextLevel(p)).toEqual({ type: 'step', table: 1, step: 0 });
    p.steps['1'] = [3, 3, 3, 3];
    expect(nextLevel(p)).toEqual({ type: 'diploma', table: 1 });
    p.diplomas.push(1);
    expect(nextLevel(p)).toEqual({ type: 'step', table: 2, step: 0 });
    expect(nextLevel(p, [7, 1, 2, 3, 4, 5, 6, 8, 9, 10])).toEqual({ type: 'step', table: 7, step: 0 });
  });
});

describe('vrij oefenen', () => {
  it('Slepen: alle tien sommen van de tafel, op volgorde', () => {
    const r = buildRound({ type: 'practice', table: 6, mode: 'drag' }, empty(), NOW, seeded());
    expect(r.map((q) => q.a)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(r.every((q) => q.b === 6 && q.kind === 'normal')).toBe(true);
  });
  it('Meerkeuze: de hele tafel door elkaar', () => {
    const r = buildRound({ type: 'practice', table: 8, mode: 'choice' }, empty(), NOW, seeded(4));
    expect(r.map((q) => q.a).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(r.every((q) => q.b === 8)).toBe(true);
  });
  it('is altijd open en levert geen sterren of diploma op', () => {
    const p = empty();
    for (const pr of PRACTICE) {
      const level = { type: 'practice' as const, table: 9, mode: pr.mode };
      expect(applyResult(p, level, 3, 0)).toEqual({ newStars: 0, diploma: false });
    }
    expect(p).toEqual(empty());
  });
  it('meerkeuze: vier verschillende positieve antwoorden, waarvan één goed', () => {
    for (let seed = 1; seed < 40; seed++)
      for (const b of [1, 2, 5, 9, 10])
        for (let a = 1; a <= 10; a++) {
          const opts = choiceOptions({ a, b, kind: 'normal' }, seeded(seed));
          expect(opts).toHaveLength(4);
          expect(new Set(opts).size).toBe(4);
          expect(opts.filter((n) => n === a * b)).toHaveLength(1);
          expect(opts.every((n) => n > 0)).toBe(true);
          expect([...opts].sort((x, y) => x - y)).toEqual(opts);
        }
  });
  it('meerkeuze: de foute antwoorden lijken erop (buren in de tafel)', () => {
    const opts = choiceOptions({ a: 7, b: 8, kind: 'normal' }, seeded(7));
    const neighbours = [48, 64, 49, 63];
    expect(opts.filter((n) => neighbours.includes(n)).length).toBeGreaterThanOrEqual(2);
  });
});
