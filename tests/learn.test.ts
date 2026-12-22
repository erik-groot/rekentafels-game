import { describe, expect, it } from 'vitest';
import {
  answerOf,
  applyResult,
  boltReady,
  buildRound,
  choiceOptions,
  dayOf,
  diplomaUnlocked,
  factKey,
  factLevel,
  factsLeft,
  levelUnlocked,
  mixDef,
  MIXES,
  mixUnlocked,
  nextLevel,
  PRACTICE,
  recordAnswer,
  roundStars,
  SMART_STEP,
  STEPS,
  stepPassed,
  stepsFor,
  stepUnlocked,
  type FactStat,
  type Progress,
} from '../src/lib/learn';
import { shuffle } from '../src/lib/round';

const empty = (): Progress => ({ steps: {}, diplomas: [], mixStars: {}, facts: {} });
/** voorspelbaar "toeval" */
function seeded(seed = 1) {
  let x = seed;
  return () => ((x = (x * 16807) % 2147483647) / 2147483647);
}
const NOW = Date.UTC(2026, 11, 17, 12);
const DAY = 24 * 3600 * 1000;

describe('stappen per tafel', () => {
  it('stap 1 (de uitleg) heeft als ronde de hele tafel met plaatjes', () => {
    const r = buildRound({ type: 'step', table: 4, step: 0 }, empty(), NOW, seeded());
    expect(r).toHaveLength(10);
    expect(r.every((q) => q.kind === 'groups' && q.b === 4)).toBe(true);
    expect(r.map((q) => q.a).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it('stap 2 gaat op volgorde', () => {
    const r = buildRound({ type: 'step', table: 3, step: 1 }, empty(), NOW);
    expect(r.map((q) => q.a)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it('Omgekeerd vraagt het ontbrekende getal', () => {
    expect(STEPS.map((s) => s.name)).toEqual(['Uitleg', 'Op volgorde', 'Slim rekenen', 'Door elkaar', 'Omgekeerd', 'Vlot']);
    const r = buildRound({ type: 'step', table: 6, step: 4 }, empty(), NOW, seeded());
    expect(r.every((q) => q.kind === 'missing')).toBe(true);
    expect(answerOf({ a: 7, b: 6, kind: 'missing' })).toBe(7);
    expect(answerOf({ a: 7, b: 6, kind: 'normal' })).toBe(42);
  });
  it('door elkaar: zonder eerdere tafels alleen deze tafel, zonder dubbele', () => {
    const r = buildRound({ type: 'step', table: 7, step: 3 }, empty(), NOW, seeded());
    expect(r).toHaveLength(10);
    expect(r.every((q) => q.b === 7)).toBe(true);
    expect(new Set(r.map((q) => q.a)).size).toBe(10);
  });
  it('door elkaar: herhaalt lastige sommen uit eerdere tafels (~30%)', () => {
    const p = empty();
    p.steps['2'] = [3, 3, 3, 3, 0, 0];
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, 2)] = { box: a <= 4 ? 0 : 4, last: NOW, ms: 3000 };
    const r = buildRound({ type: 'step', table: 7, step: 3 }, p, NOW, seeded(3));
    expect(r).toHaveLength(10);
    const reviews = r.filter((q) => q.review);
    expect(reviews).toHaveLength(3);
    expect(reviews.every((q) => q.b === 2 && q.a <= 4)).toBe(true);
  });
  it('een stap gaat open als de vorige gehaald is: 2 sterren (de uitleg en Vlot: 1)', () => {
    const p = empty();
    expect(stepUnlocked(p, 5, 0)).toBe(true);
    expect(stepUnlocked(p, 5, 1)).toBe(false);
    p.steps['5'] = [1, 0, 0, 0, 0, 0];
    expect(stepUnlocked(p, 5, 1)).toBe(true);
    p.steps['5'] = [1, 1, 0, 0, 0, 0];
    expect(stepUnlocked(p, 5, SMART_STEP)).toBe(false);
    p.steps['5'] = [1, 2, 0, 0, 0, 0];
    expect(stepUnlocked(p, 5, SMART_STEP)).toBe(true);
    expect(stepUnlocked(p, 5, 3)).toBe(false);
    // Wat al eens sterren had, blijft open (oude spelbestanden).
    p.steps['5'] = [1, 2, 0, 1, 0, 0];
    expect(stepUnlocked(p, 5, 3)).toBe(true);
    expect(stepPassed(p, 5, 3)).toBe(false);
    expect(stepPassed(p, 5, 5)).toBe(false);
    p.steps['5'] = [1, 2, 2, 2, 2, 1];
    expect(stepPassed(p, 5, 5)).toBe(true);
  });
  it('de tafels van 1 en 10 slaan Slim rekenen over', () => {
    expect(stepsFor(1)).toEqual([0, 1, 3, 4, 5]);
    expect(stepsFor(10)).toEqual([0, 1, 3, 4, 5]);
    expect(stepsFor(7)).toEqual([0, 1, 2, 3, 4, 5]);
    const p = empty();
    p.steps['10'] = [1, 2, 0, 0, 0, 0];
    expect(stepUnlocked(p, 10, 3)).toBe(true);
    expect(stepPassed(p, 10, SMART_STEP)).toBe(true);
  });
});

describe('slim rekenen', () => {
  it('6 afleidsommen, 2 keer zelf splitsen en 2 keer omdraaien', () => {
    const r = buildRound({ type: 'step', table: 7, step: SMART_STEP }, empty(), NOW, seeded(2));
    expect(r).toHaveLength(10);
    const derive = r.filter((q) => q.kind === 'derive');
    expect(derive.map((q) => q.a)).toEqual([3, 4, 6, 7, 8, 9]);
    expect(derive.every((q) => q.b === 7)).toBe(true);
    const split = r.filter((q) => q.kind === 'split');
    expect(split).toHaveLength(2);
    expect(split.every((q) => q.b === 7 && q.a >= 6)).toBe(true);
    const flip = r.filter((q) => q.kind === 'flip');
    expect(flip).toHaveLength(2);
    // Omdraaien: 7 × 2 (7 groepjes van 2) reken je uit als 2 × 7.
    expect(flip.every((q) => q.a === 7 && [2, 5, 10].includes(q.b))).toBe(true);
    expect(r.every((q) => answerOf(q) === q.a * q.b)).toBe(true);
  });
  it('bij de tafel van 2 draait hij om naar 5 en 10', () => {
    const r = buildRound({ type: 'step', table: 2, step: SMART_STEP }, empty(), NOW, seeded(4));
    expect(r.filter((q) => q.kind === 'flip').map((q) => q.b).sort((x, y) => x - y)).toEqual([5, 10]);
  });
});

describe('diploma', () => {
  /** Alle stappen gehaald, en elke som zo vaak goed. */
  function ready(table: number, box = 2, days = 2, ms = 3000): Progress {
    const p = empty();
    p.steps[String(table)] = [1, 2, 2, 2, 2, 1];
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, table)] = { box, last: NOW, ms, days, lastDay: dayOf(NOW) };
    return p;
  }
  it('gaat open als alle stappen gehaald zijn en elke som op 2 dagen goed was', () => {
    const p = ready(5);
    expect(diplomaUnlocked(p, 5)).toBe(true);
    p.facts['3x5'].days = 1;
    p.facts['8x5'].box = 1;
    expect(factsLeft(p, 5)).toEqual([3, 8]);
    expect(diplomaUnlocked(p, 5)).toBe(false);
    const q = ready(5);
    q.steps['5'][3] = 1;
    expect(diplomaUnlocked(q, 5)).toBe(false);
  });
  it('de diplomaronde: 10 sommen, 2 afleidsommen zonder plaatje en 2 keer omgekeerd', () => {
    const r = buildRound({ type: 'diploma', table: 7 }, empty(), NOW, seeded(6));
    expect(r).toHaveLength(14);
    expect(r.filter((q) => q.kind === 'normal')).toHaveLength(10);
    const derive = r.filter((q) => q.kind === 'derive');
    expect(derive).toHaveLength(2);
    expect(derive.every((q) => q.bare)).toBe(true);
    expect(r.filter((q) => q.kind === 'missing')).toHaveLength(2);
    // Bij de tafel van 10 valt niets af te leiden: dan 4 keer omgekeerd.
    const ten = buildRound({ type: 'diploma', table: 10 }, empty(), NOW, seeded(6));
    expect(ten.filter((q) => q.kind === 'missing')).toHaveLength(4);
  });
  it('bliksemdiploma: alles in bakje 3, op 3 dagen goed en gemiddeld binnen 4 seconden', () => {
    const p = ready(6, 3, 3, 3500);
    expect(boltReady(p, 6)).toBe(false);
    p.diplomas.push(6);
    expect(boltReady(p, 6)).toBe(true);
    p.facts['7x6'].ms = 5200;
    expect(boltReady(p, 6)).toBe(false);
  });
  it('voor de ouder: uit het hoofd, rekent het uit of nog niet goed', () => {
    expect(factLevel(undefined)).toBe('nieuw');
    expect(factLevel({ box: 1, last: NOW, ms: 2000 })).toBe('nog-niet');
    expect(factLevel({ box: 2, last: NOW, ms: 2000 })).toBe('rekent');
    expect(factLevel({ box: 4, last: NOW, ms: 6000 })).toBe('rekent');
    expect(factLevel({ box: 3, last: NOW, ms: 3000 })).toBe('weet');
  });
});

describe('gemengde levels', () => {
  it('gaan open als alle tafels erin stap 3 hebben', () => {
    const p = empty();
    const mix1 = MIXES[0];
    expect(mixUnlocked(p, mix1)).toBe(false);
    for (const t of mix1.tables) p.steps[String(t)] = [1, 1, 0, 1, 0, 0];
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
  it('telt op hoeveel verschillende dagen een som goed was', () => {
    const facts: Record<string, FactStat> = {};
    const q = { a: 6, b: 7, kind: 'normal' as const };
    recordAnswer(facts, q, true, 2000, NOW);
    recordAnswer(facts, q, true, 2000, NOW + 1000);
    expect(facts['6x7'].days).toBe(1);
    recordAnswer(facts, q, true, 2000, NOW + DAY);
    expect(facts['6x7'].days).toBe(2);
    // Met "Hoe dan?" of bij een herkansing telt het niet.
    recordAnswer(facts, { ...q, helped: true }, true, 2000, NOW + 2 * DAY);
    recordAnswer(facts, { ...q, retry: true }, true, 2000, NOW + 3 * DAY);
    expect(facts['6x7'].days).toBe(2);
    expect(facts['6x7'].box).toBe(3);
  });
  it('meldt "Deze zit!" (naar bakje 3) en "Onthouden!" (goed na 2 dagen niet gezien)', () => {
    const facts: Record<string, FactStat> = { '4x7': { box: 2, last: NOW, ms: 3000 } };
    const q = { a: 4, b: 7, kind: 'normal' as const };
    expect(recordAnswer(facts, q, true, 3000, NOW + 1000)).toEqual({ stuck: true, remembered: false });
    expect(recordAnswer(facts, q, true, 3000, NOW + 2000)).toEqual({ stuck: false, remembered: false });
    expect(recordAnswer(facts, q, true, 3000, NOW + 3 * DAY)).toEqual({ stuck: false, remembered: true });
    // Fout is geen leerwinst.
    expect(recordAnswer(facts, q, false, 3000, NOW + 9 * DAY)).toEqual({ stuck: false, remembered: false });
  });
  it('heel langzaam goed blijft hooguit in bakje 2', () => {
    const facts: Record<string, FactStat> = { '4x8': { box: 2, last: 0, ms: 12000 } };
    recordAnswer(facts, { a: 4, b: 8, kind: 'normal' }, true, 15000, NOW);
    expect(facts['4x8'].box).toBe(2);
  });
});

describe('sterren en voortgang', () => {
  it('Vlot telt ook de bliksemantwoorden', () => {
    expect(roundStars({ type: 'step', table: 3, step: 5 }, 0, 9, 10)).toBe(3);
    expect(roundStars({ type: 'step', table: 3, step: 5 }, 0, 3, 10)).toBe(1);
    expect(roundStars({ type: 'step', table: 3, step: 3 }, 0, 0, 10)).toBe(3);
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
    expect(nextLevel(p, undefined, NOW)).toEqual({ type: 'step', table: 1, step: 0 });
    p.steps['1'] = [3, 3, 0, 3, 3, 3];
    // Alle stappen gehaald, maar de sommen zijn nog niet op 2 dagen goed: vandaag nog niet geoefend.
    expect(nextLevel(p, undefined, NOW)).toEqual({ type: 'step', table: 1, step: 3 });
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, 1)] = { box: 2, last: NOW, ms: 2000, days: 1, lastDay: dayOf(NOW) };
    // Vandaag al geoefend: door naar de volgende tafel, morgen weer verder.
    expect(nextLevel(p, undefined, NOW)).toEqual({ type: 'step', table: 2, step: 0 });
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, 1)].days = 2;
    expect(nextLevel(p, undefined, NOW)).toEqual({ type: 'diploma', table: 1 });
    p.diplomas.push(1);
    expect(nextLevel(p, undefined, NOW)).toEqual({ type: 'step', table: 2, step: 0 });
    expect(nextLevel(p, [7, 1, 2, 3, 4, 5, 6, 8, 9, 10], NOW)).toEqual({ type: 'step', table: 7, step: 0 });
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

describe('voorstellen blijven binnen wat open is', () => {
  const done = (p: Progress, t: number) => {
    p.steps[String(t)] = [3, 3, 3, 3, 3, 3];
  };
  it('alles van tafel 1 gedaan, diploma pas morgen: nooit het Meesterlevel', () => {
    const p = empty();
    done(p, 1);
    for (let a = 1; a <= 10; a++) p.facts[factKey(a, 1)] = { box: 2, last: NOW, ms: 2000, days: 1, lastDay: dayOf(NOW) };
    expect(nextLevel(p, [1], NOW)).toEqual({ type: 'step', table: 1, step: 3 });
    // Zijn er meer tafels, dan gewoon door naar de volgende.
    expect(nextLevel(p, [1, 2], NOW)).toEqual({ type: 'step', table: 2, step: 0 });
  });
  it('in duizenden standen: het voorstel is open en gebruikt geen tafel die uitstaat', () => {
    const rng = seeded(11);
    const rows = [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [3, 2, 0, 0, 0, 0], [3, 3, 3, 2, 1, 0], [3, 3, 3, 3, 3, 3]];
    for (let i = 0; i < 4000; i++) {
      const p = empty();
      for (let t = 1; t <= 10; t++) {
        const k = Math.floor(rng() * 7);
        p.steps[String(t)] = [...rows[Math.min(k, 4)]];
        if (k < 4) continue;
        const days = 1 + Math.floor(rng() * 2);
        for (let a = 1; a <= 10; a++) p.facts[factKey(a, t)] = { box: 2, last: NOW, ms: 2000, days, lastDay: dayOf(rng() < 0.7 ? NOW : NOW - DAY) };
        if (days === 2 && rng() < 0.7) p.diplomas.push(t);
      }
      for (const m of MIXES) if (rng() < 0.4) p.mixStars[m.id] = Math.floor(rng() * 4);
      const hidden = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(() => rng() < 0.3).slice(0, 9);
      const order = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).filter((t) => !hidden.includes(t));
      const level = nextLevel(p, order, NOW, hidden);
      expect(levelUnlocked(p, level)).toBe(true);
      const used = level.type === 'mix' ? mixDef(level.id)!.tables : [level.table];
      expect(used.filter((t) => hidden.includes(t))).toEqual([]);
    }
  });
  it('een tafel die uitstaat komt niet terug als herhaling', () => {
    const p = empty();
    for (const t of [9, 10]) {
      done(p, t);
      for (let a = 1; a <= 10; a++) p.facts[factKey(a, t)] = { box: 0, last: 0, ms: 9000 };
    }
    for (let s = 1; s < 40; s++) {
      const r = buildRound({ type: 'step', table: 10, step: 3 }, p, NOW, seeded(s), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(r).toHaveLength(10);
      expect(r.every((q) => q.b === 10)).toBe(true);
    }
  });
});
