// Berekeningen voor het ouderscherm: hoe een tafel ervoor staat, de lastigste sommen en
// hoeveel rondes er per dag gespeeld zijn. Puur (geen opslag, geen UI), zodat het goed te testen is.
import { dayOf, factKey, factLevel, needScore, type FactLevel, type FactStat } from './learn';
import { strategyFor } from './lesson';

/** Hoe de ouder de niveaus ziet. */
export const LEVEL_LABEL: Record<FactLevel, string> = {
  weet: 'uit het hoofd',
  rekent: 'rekent het uit',
  'nog-niet': 'nog niet goed',
  nieuw: 'nog niet geoefend',
};

export type LevelCounts = Record<FactLevel, number>;

/** Hoeveel van de sommen 1 × t t/m 10 × t ze uit het hoofd weet, uitrekent, nog niet goed kan,
 *  of nog niet geoefend heeft. Samen altijd 10. */
export function tableLevels(facts: Record<string, FactStat>, table: number): LevelCounts {
  const counts: LevelCounts = { weet: 0, rekent: 0, 'nog-niet': 0, nieuw: 0 };
  for (let a = 1; a <= 10; a++) counts[factLevel(facts[factKey(a, table)])]++;
  return counts;
}

export interface HardPair {
  /** de zwakste volgorde, bv. "6x7" */
  key: string;
  a: number;
  b: number;
  /** "6 × 7 en 7 × 6" (of "7 × 7") */
  label: string;
  level: FactLevel;
  /** hoe je hem slim uitrekent */
  strategy: string;
}

/** "6 × 7 en 7 × 6"; een kwadraat maar één keer. */
export const pairLabel = (a: number, b: number) => (a === b ? `${a} × ${b}` : `${a} × ${b} en ${b} × ${a}`);

/** De lastigste sommen (bakje 2 of lager), het hardst nodig eerst. 6 × 7 en 7 × 6 tellen als
 *  één paar: staan ze er allebei in, dan komt het paar één keer, bij de zwakste volgorde. */
export function hardestPairs(facts: Record<string, FactStat>, now: number, n = 8): HardPair[] {
  const weak = Object.entries(facts)
    .filter(([, f]) => f.box <= 2)
    .sort((x, y) => needScore(y[1], now) - needScore(x[1], now) || y[1].ms - x[1].ms);
  const seen = new Set<string>();
  const out: HardPair[] = [];
  for (const [key, f] of weak) {
    const [a, b] = key.split('x').map(Number);
    const pair = a < b ? `${a}x${b}` : `${b}x${a}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    out.push({ key, a, b, label: pairLabel(a, b), level: factLevel(f), strategy: strategyFor(a, b).text });
    if (out.length >= n) break;
  }
  return out;
}

const WEEKDAY_SHORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const WEEKDAY = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const MONTH = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

/** De dag `back` dagen vóór `now`, om 12 uur 's middags lokale tijd (zo gaat het goed rond de zomertijd). */
function daysBack(now: number, back: number): Date {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 12);
}

const rondes = (n: number) => `${n} ${n === 1 ? 'ronde' : 'rondes'}`;
const dagen = (n: number) => `${n} ${n === 1 ? 'dag' : 'dagen'}`;

export interface DayBar {
  /** YYYY-MM-DD, zoals in het spelbestand */
  day: string;
  /** "ma", "di", … */
  short: string;
  /** dag van de maand */
  date: number;
  /** gespeelde rondes */
  n: number;
  today: boolean;
  /** maandag: hier begint een nieuwe week */
  monday: boolean;
  /** "maandag 14 december: 3 rondes" */
  title: string;
}

/** De laatste `count` dagen (vandaag als laatste), met het aantal rondes per dag. */
export function recentDays(log: Record<string, number>, now: number, count = 14): DayBar[] {
  return Array.from({ length: count }, (_, i) => {
    const d = daysBack(now, count - 1 - i);
    const day = dayOf(d.getTime());
    const n = log[day] ?? 0;
    const wd = d.getDay();
    return {
      day,
      short: WEEKDAY_SHORT[wd],
      date: d.getDate(),
      n,
      today: i === count - 1,
      monday: wd === 1,
      title: `${WEEKDAY[wd]} ${d.getDate()} ${MONTH[d.getMonth()]}: ${n ? rondes(n) : 'geen rondes'}`,
    };
  });
}

/** Rondes en speeldagen in een week (maandag t/m zondag). 0 = deze week (t/m vandaag), 1 = vorige week. */
export function weekTotals(log: Record<string, number>, now: number, weeksAgo = 0): { rounds: number; days: number } {
  const sinceMonday = (new Date(now).getDay() + 6) % 7;
  const first = sinceMonday + 7 * weeksAgo;
  const last = weeksAgo === 0 ? 0 : first - 6;
  let rounds = 0;
  let days = 0;
  for (let back = first; back >= last; back--) {
    const n = log[dayOf(daysBack(now, back).getTime())] ?? 0;
    if (n > 0) {
      rounds += n;
      days++;
    }
  }
  return { rounds, days };
}

/** "Deze week 9 rondes op 4 dagen." of "Vorige week 1 ronde op 1 dag." */
export function weekSentence(log: Record<string, number>, now: number, weeksAgo = 0): string {
  const when = weeksAgo === 0 ? 'Deze week' : 'Vorige week';
  const t = weekTotals(log, now, weeksAgo);
  if (!t.rounds) return weeksAgo === 0 ? 'Deze week nog geen rondes.' : 'Vorige week geen rondes.';
  return `${when} ${rondes(t.rounds)} op ${dagen(t.days)}.`;
}
