import { describe, expect, it } from 'vitest';
import { dayOf, factKey, type FactStat } from '../src/lib/learn';
import { hardestPairs, pairLabel, recentDays, tableLevels, weekSentence, weekTotals } from '../src/lib/parent';

// Donderdag 17 december 2026, 's middags (lokale tijd, zodat de test in elke tijdzone klopt).
const NOW = new Date(2026, 11, 17, 12).getTime();
const DAY = 24 * 3600 * 1000;
const stat = (box: number, ms: number, last = NOW - DAY): FactStat => ({ box, ms, last });
/** YYYY-MM-DD van een dag in december 2026 */
const dec = (d: number) => dayOf(new Date(2026, 11, d, 12).getTime());

describe('per tafel', () => {
  it('telt de niveaus van 1 × t t/m 10 × t, samen 10', () => {
    const facts: Record<string, FactStat> = {
      [factKey(1, 7)]: stat(4, 2000), // uit het hoofd
      [factKey(2, 7)]: stat(3, 3500), // uit het hoofd
      [factKey(3, 7)]: stat(3, 5200), // goed, maar te langzaam: rekent het uit
      [factKey(4, 7)]: stat(2, 2500), // nog niet vaak genoeg: rekent het uit
      [factKey(5, 7)]: stat(1, 3000), // nog niet goed
      [factKey(6, 7)]: stat(0, 0), // nog niet goed
      [factKey(7, 6)]: stat(4, 2000), // andere tafel: telt niet mee
    };
    expect(tableLevels(facts, 7)).toEqual({ weet: 2, rekent: 2, 'nog-niet': 2, nieuw: 4 });
    expect(tableLevels({}, 3)).toEqual({ weet: 0, rekent: 0, 'nog-niet': 0, nieuw: 10 });
  });
});

describe('lastigste sommen', () => {
  it('toont een paar maar één keer, bij de zwakste volgorde, met de strategiezin', () => {
    const facts: Record<string, FactStat> = {
      '6x7': stat(0, 0),
      '7x6': stat(1, 5000),
      '3x3': stat(2, 4000),
      '8x9': stat(3, 3000), // zit al goed: niet in de lijst
    };
    const list = hardestPairs(facts, NOW);
    expect(list.map((h) => h.label)).toEqual(['6 × 7 en 7 × 6', '3 × 3']);
    expect(list[0]).toMatchObject({ key: '6x7', a: 6, b: 7, level: 'nog-niet' });
    expect(list[0].strategy).toBe('5 × 7 = 35. Nog één groepje van 7 erbij: 35 + 7 = 42.');
    expect(list[1].level).toBe('rekent');
  });

  it('vult tot 8 paren, ook als er dubbele tussen zitten', () => {
    const facts: Record<string, FactStat> = {};
    for (let a = 2; a <= 9; a++) {
      facts[factKey(a, 9)] = stat(0, 0);
      facts[factKey(9, a)] = stat(1, 0);
    }
    const list = hardestPairs(facts, NOW);
    expect(list).toHaveLength(8);
    expect(new Set(list.map((h) => [h.a, h.b].sort().join()))).toHaveProperty('size', 8);
    expect(hardestPairs(facts, NOW, 3)).toHaveLength(3);
  });

  it('schrijft het paar voluit', () => {
    expect(pairLabel(6, 7)).toBe('6 × 7 en 7 × 6');
    expect(pairLabel(7, 2)).toBe('7 × 2 en 2 × 7');
    expect(pairLabel(4, 4)).toBe('4 × 4');
  });
});

describe('rondes per dag', () => {
  const log = { [dec(3)]: 2, [dec(4)]: 5, [dec(8)]: 1, [dec(11)]: 3, [dec(14)]: 2, [dec(15)]: 4, [dec(17)]: 3 };

  it('geeft de laatste 14 dagen, vandaag als laatste', () => {
    const days = recentDays(log, NOW);
    expect(days).toHaveLength(14);
    expect(days[0].day).toBe(dec(4));
    expect(days[13].day).toBe(dec(17));
    expect(days[13].today).toBe(true);
    expect(days.filter((d) => d.today)).toHaveLength(1);
    expect(days.map((d) => d.n)).toEqual([5, 0, 0, 0, 1, 0, 0, 3, 0, 0, 2, 4, 0, 3]);
  });

  it('heeft korte dagnamen, het dagnummer en een titel', () => {
    const days = recentDays(log, NOW);
    expect(days[13]).toMatchObject({ short: 'do', date: 17, monday: false, title: 'donderdag 17 december: 3 rondes' });
    expect(days[10]).toMatchObject({ short: 'ma', date: 14, monday: true });
    expect(days[1].title).toBe('zaterdag 5 december: geen rondes');
    expect(days[4].title).toBe('dinsdag 8 december: 1 ronde');
    expect(days.filter((d) => d.monday).map((d) => d.date)).toEqual([7, 14]);
  });

  it('loopt goed over de maandgrens', () => {
    const days = recentDays({}, new Date(2027, 0, 3, 9).getTime());
    expect(days[0].day).toBe('2026-12-21');
    expect(days[13].day).toBe('2027-01-03');
    expect(days.every((d) => d.n === 0)).toBe(true);
  });

  it('slaat rond de zomertijd geen dag over en telt er geen dubbel', () => {
    for (const now of [new Date(2026, 2, 31, 0, 30).getTime(), new Date(2026, 10, 1, 23, 30).getTime()]) {
      const days = recentDays({}, now).map((d) => d.day);
      expect(new Set(days).size).toBe(14);
      expect(days[13]).toBe(dayOf(now));
    }
  });

  it('telt deze week vanaf maandag, en vorige week van maandag t/m zondag', () => {
    expect(weekTotals(log, NOW)).toEqual({ rounds: 9, days: 3 });
    expect(weekTotals(log, NOW, 1)).toEqual({ rounds: 4, days: 2 });
    expect(weekSentence(log, NOW)).toBe('Deze week 9 rondes op 3 dagen.');
    expect(weekSentence(log, NOW, 1)).toBe('Vorige week 4 rondes op 2 dagen.');
  });

  it('op maandag telt alleen vandaag als deze week', () => {
    const monday = new Date(2026, 11, 14, 18).getTime();
    expect(weekTotals(log, monday)).toEqual({ rounds: 2, days: 1 });
    expect(weekSentence(log, monday)).toBe('Deze week 2 rondes op 1 dag.');
    expect(weekSentence({ [dec(14)]: 1 }, monday)).toBe('Deze week 1 ronde op 1 dag.');
  });

  it('zegt het als er geen rondes waren', () => {
    expect(weekSentence({}, NOW)).toBe('Deze week nog geen rondes.');
    expect(weekSentence({}, NOW, 1)).toBe('Vorige week geen rondes.');
  });
});
