// De uitleg per tafel: wat "keer" betekent, steeds een groepje erbij, omdraaien,
// een handig trucje voor deze tafel, en dan een paar sommen om het zelf te proberen.
// Puur (geen UI), zodat het goed te testen is.
import type { Question } from './learn';
import { shuffle, type Rng } from './round';
import { groupsOf } from './text';

/** Het voorbeeld in de uitleg: 3 groepjes (bij de tafel van 3: 4 groepjes, anders is omdraaien saai). */
export const exampleGroups = (b: number) => (b === 3 ? 4 : 3);

export interface Trick {
  /** korte kop, bv. "Het dubbele" */
  title: string;
  /** de uitleg in één of twee zinnen */
  text: string;
  /** stap voor stap uitgewerkt, één regel per tik */
  steps: string[];
  /** nog een weetje erachteraan (mag leeg) */
  extra?: string;
}

/** Een handig trucje per tafel, met een uitgewerkt voorbeeld. */
export function trickFor(b: number): Trick {
  const a = b === 6 ? 7 : 6; // voorbeeldsom: 6 × b (bij de tafel van 6: 7 × 6)
  const r = a * b;
  switch (b) {
    case 1:
      return {
        title: 'Het getal blijft hetzelfde',
        text: `Keer 1 is makkelijk: ${a} groepjes van 1 is gewoon ${a}.`,
        steps: [`${a} × 1`, `${a} groepjes van 1`, `= ${r}`],
        extra: 'Wat je ook keer 1 doet, het antwoord is altijd dat getal zelf.',
      };
    case 2:
      return {
        title: 'Het dubbele',
        text: 'Keer 2 is het dubbele: tel het getal bij zichzelf op.',
        steps: [`${a} × 2`, `${a} + ${a}`, `= ${r}`],
        extra: 'Alle antwoorden van de tafel van 2 zijn even getallen.',
      };
    case 3:
      return {
        title: 'Het dubbele en nog één keer',
        text: 'Keer 3: neem eerst het dubbele, en tel het getal er dan nog één keer bij.',
        steps: [`${a} × 3`, `${a} + ${a} = ${a * 2}`, `${a * 2} + ${a} = ${r}`],
      };
    case 4:
      return {
        title: 'Twee keer verdubbelen',
        text: 'Keer 4: verdubbel het getal, en verdubbel het dan nog een keer.',
        steps: [`${a} × 4`, `${a} verdubbelen = ${a * 2}`, `${a * 2} verdubbelen = ${r}`],
      };
    case 5:
      return {
        title: 'De helft van keer 10',
        text: 'Keer 5 is de helft van keer 10. Keer 10 is makkelijk, en dan neem je de helft.',
        steps: [`${a} × 5`, `${a} × 10 = ${a * 10}`, `de helft van ${a * 10} = ${r}`],
        extra: 'De antwoorden van de tafel van 5 eindigen altijd op een 0 of een 5.',
      };
    case 6:
      return {
        title: 'Keer 5 en er nog één bij',
        text: 'Keer 6: reken eerst keer 5 uit, en tel het getal er dan nog één keer bij.',
        steps: [`${a} × 6`, `${a} × 5 = ${a * 5}`, `${a * 5} + ${a} = ${r}`],
      };
    case 7:
      return {
        title: 'Keer 5 plus keer 2',
        text: 'Keer 7: reken keer 5 en keer 2 uit, en tel die twee bij elkaar op.',
        steps: [`${a} × 7`, `${a} × 5 = ${a * 5}`, `${a} × 2 = ${a * 2}`, `${a * 5} + ${a * 2} = ${r}`],
      };
    case 8:
      return {
        title: 'Drie keer verdubbelen',
        text: 'Keer 8: verdubbel het getal, nog een keer, en nog een keer.',
        steps: [`${a} × 8`, `${a} → ${a * 2}`, `${a * 2} → ${a * 4}`, `${a * 4} → ${r}`],
      };
    case 9:
      return {
        title: 'Keer 10 en er één af',
        text: 'Keer 9: reken eerst keer 10 uit, en haal het getal er dan één keer af.',
        steps: [`${a} × 9`, `${a} × 10 = ${a * 10}`, `${a * 10} − ${a} = ${r}`],
        extra: `De cijfers van een antwoord zijn samen altijd 9: ${Math.floor(r / 10)} + ${r % 10} = 9.`,
      };
    default:
      return {
        title: 'Er komt een 0 achter',
        text: 'Keer 10: zet een 0 achter het getal.',
        steps: [`${a} × 10`, `${a} met een 0 erachter`, `= ${r}`],
      };
  }
}

/** Hoe je een som slim uitrekent vanuit een som die je al weet (een steunsom: 1×, 2×, 5× of 10×).
 *  We gaan uit van het aantal groepjes, zoals Pluspunt en De wereld in getallen ("1× meer,
 *  1× minder"). Is het aantal groepjes lastig maar de tafel makkelijk (7 × 2), dan draaien we om. */
export interface Strategy {
  /** de uitleg in één of twee zinnen, met de uitkomst */
  text: string;
  /** kort, als tip na een traag goed antwoord: "Zo gaat hij sneller: …" */
  short: string;
  /** zoveel groepjes is de steunsom (bij afleiden vanuit het aantal groepjes) */
  from?: number;
  /** van de steunsom naar de som: groepjes erbij, verdubbelen, of groepjes eraf */
  how?: 'plus' | 'double' | 'minus';
  /** uitgelegd als b × a */
  flipped?: boolean;
}

const EASY = [1, 2, 5, 10];

/** Strategie voor a groepjes van b, vanuit het aantal groepjes. */
function byGroups(a: number, b: number): Strategy {
  const r = (n: number) => n * b;
  const one = (n: number) => (n === 1 ? 'groepje' : 'groepjes');
  if (b === 1) return { text: `${a} ${one(a)} van 1 is gewoon ${a}.`, short: `${a} ${one(a)} van 1 is ${a}` };
  switch (a) {
    case 1:
      return { text: `1 groepje van ${b} is gewoon ${b}.`, short: `1 groepje van ${b} is ${b}` };
    case 2:
      return { text: `Het dubbele van ${b}: ${b} + ${b} = ${r(2)}.`, short: `${b} + ${b}` };
    case 3:
      return { text: `2 × ${b} = ${r(2)}. Nog één groepje van ${b} erbij: ${r(2)} + ${b} = ${r(3)}.`, short: `2 × ${b} = ${r(2)}, plus ${b}`, from: 2, how: 'plus' };
    case 4:
      return { text: `2 × ${b} = ${r(2)}. Verdubbel: ${r(2)} + ${r(2)} = ${r(4)}.`, short: `2 × ${b} = ${r(2)}, en dat verdubbelen`, from: 2, how: 'double' };
    case 5:
      return { text: `10 × ${b} = ${r(10)}. De helft is ${r(5)}.`, short: `de helft van 10 × ${b} = ${r(10)}` };
    case 6:
      return { text: `5 × ${b} = ${r(5)}. Nog één groepje van ${b} erbij: ${r(5)} + ${b} = ${r(6)}.`, short: `5 × ${b} = ${r(5)}, plus ${b}`, from: 5, how: 'plus' };
    case 7:
      return { text: `5 × ${b} = ${r(5)} en 2 × ${b} = ${r(2)}. Samen ${r(7)}.`, short: `5 × ${b} = ${r(5)}, plus 2 × ${b} = ${r(2)}`, from: 5, how: 'plus' };
    case 8:
      return { text: `4 × ${b} = ${r(4)}. Verdubbel: ${r(4)} + ${r(4)} = ${r(8)}.`, short: `4 × ${b} = ${r(4)}, en dat verdubbelen`, from: 4, how: 'double' };
    case 9:
      return { text: `10 × ${b} = ${r(10)}. Eén groepje van ${b} eraf: ${r(10)} − ${b} = ${r(9)}.`, short: `10 × ${b} = ${r(10)}, min ${b}`, from: 10, how: 'minus' };
    default:
      return { text: `Zet een 0 achter de ${b}: ${r(10)}.`, short: `zet een 0 achter de ${b}` };
  }
}

/** De strategie voor a × b (a groepjes van b). Met groups nooit omdraaien (Slim rekenen). */
export function strategyFor(a: number, b: number, groups = false): Strategy {
  if (groups) return byGroups(a, b);
  if (!EASY.includes(a) && EASY.includes(b) && b !== 1) {
    const s = byGroups(b, a);
    return { text: `Draai om: ${b} × ${a}. ${s.text}`, short: `draai hem om naar ${b} × ${a}, dat is ${s.short}`, flipped: true };
  }
  return byGroups(a, b);
}

/** De steunsom en de hint bij een afleidsom (Slim rekenen): "Je weet 5 × 7 = 35".
 *  Hier altijd vanuit het aantal groepjes, ook bij de tafels van 2, 5 en 10. */
export function deriveFrom(a: number, b: number): { from: number; hint: string } {
  const s = byGroups(a, b);
  const from = s.from ?? (a > 5 ? 5 : 2);
  const diff = Math.abs(a - from);
  const groups = `${diff} ${diff === 1 ? 'groepje' : 'groepjes'} van ${b}`;
  const hint = s.how === 'double' ? `Twee keer zoveel groepjes: verdubbel ${from * b}.` : s.how === 'minus' ? `${groups} eraf.` : `Nog ${groups} erbij.`;
  return { from, hint };
}

/** Een duwtje zonder het antwoord ("Hoe dan?"): de steunsom en wat je ermee doet. */
export function hintFor(a: number, b: number, groups = false): { known: string | null; hint: string } {
  const s = strategyFor(a, b, groups);
  if (s.flipped) {
    const inner = hintFor(b, a, true);
    return { known: inner.known, hint: `Draai om: ${b} × ${a}. ${inner.hint}` };
  }
  if (s.from) return { known: `${s.from} × ${b} = ${s.from * b}`, hint: deriveFrom(a, b).hint };
  if (b === 1) return { known: null, hint: 'Elk groepje is maar 1.' };
  if (a === 1) return { known: null, hint: `Eén groepje van ${b}.` };
  if (a === 2) return { known: null, hint: `Het dubbele van ${b}: ${b} + ${b}.` };
  if (a === 5) return { known: `10 × ${b} = ${10 * b}`, hint: 'Neem de helft.' };
  return { known: null, hint: `Zet een 0 achter de ${b}.` };
}

/** Het plaatje bij de uitleg: de rechthoek in stukken zoals de strategie hem splitst.
 *  Met reveal staan de uitkomsten erbij (na een fout); zonder alleen de steunsom. */
export interface Picture {
  rows: number;
  cols: number;
  parts: number[];
  ghost: number;
  labels: string[];
}
export function pictureFor(a: number, b: number, opts: { reveal?: boolean; groups?: boolean } = {}): Picture {
  const s = opts.groups ? byGroups(a, b) : strategyFor(a, b);
  // "Neem de helft": tien rijen, waarvan er vijf overblijven.
  if ((s.flipped ? b : a) === 5 && b !== 1) {
    const cols = s.flipped ? a : b;
    return { rows: 5, cols, parts: [5], ghost: 5, labels: [opts.reveal ? `5 × ${cols} = ${5 * cols}` : 'de helft', 'de andere helft'] };
  }
  if (s.flipped) return { rows: b, cols: a, parts: [b], ghost: 0, labels: [] };
  const eq = (n: number) => `${n} × ${b} = ${n * b}`;
  const rest = (n: number) => (opts.reveal ? eq(n) : `+ ${n} × ${b}`);
  const from = s.from ?? a;
  if (s.how === 'plus') return { rows: a, cols: b, parts: [from, a - from], ghost: 0, labels: [eq(from), rest(a - from)] };
  if (s.how === 'double') return { rows: a, cols: b, parts: [from, from], ghost: 0, labels: [eq(from), rest(from)] };
  if (s.how === 'minus') {
    const g = from - a;
    return { rows: a, cols: b, parts: [a], ghost: g, labels: [opts.reveal ? eq(a) : '', `${g} × ${b} eraf`] };
  }
  return { rows: a, cols: b, parts: [a], ghost: 0, labels: [] };
}

/** Welke fout is dit? Plus in plaats van keer, of één groepje ernaast. */
export function mistakeNote(a: number, b: number, given: number): string | null {
  if (given === a + b && a + b !== a * b) return `Let op: dit is keer, niet plus. ${a} × ${b} betekent ${groupsOf(a, b)}.`;
  if (given > 0 && (given === (a - 1) * b || given === (a + 1) * b)) return `Je zat er één groepje van ${b} naast.`;
  return null;
}

/** Een paar sommen om het zelf te proberen, met plaatjes (niet het voorbeeld uit de uitleg). */
export function lessonQuiz(b: number, n = 4, rng: Rng = Math.random): Question[] {
  const ex = exampleGroups(b);
  const pool = [2, 4, 5, 6, 7, 8, 9, 10].filter((a) => a !== ex);
  return shuffle(pool, rng)
    .slice(0, n)
    .map((a) => ({ a, b, kind: 'groups' }));
}

/** Tekst om voor te lezen: tekens worden woorden. */
export function spoken(text: string): string {
  return text
    .replace(/×/g, ' keer ')
    .replace(/=/g, ' is ')
    .replace(/\+/g, ' plus ')
    .replace(/[−-](?=\s*\d)/g, ' min ')
    .replace(/\s*→\s*/g, ', dat wordt ')
    .replace(/\s+/g, ' ')
    .trim();
}
