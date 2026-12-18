// De leercurve: stappen per tafel, diploma's, gemengde levels en slim herhalen.
// Alles hier is puur (geen opslag, geen UI), zodat het goed te testen is.
import { shuffle, type Rng } from './round';

export type Kind = 'groups' | 'normal' | 'missing';

export interface Question {
  /** aantal groepjes */
  a: number;
  /** grootte van een groepje */
  b: number;
  /** groups: met plaatjes; normal: a × b = ?; missing: ? × b = c */
  kind: Kind;
  retry?: boolean;
  /** herhaling van een som uit een andere tafel */
  review?: boolean;
}

export const answerOf = (q: Question) => (q.kind === 'missing' ? q.a : q.a * q.b);
export const factKey = (a: number, b: number) => `${a}x${b}`;

export interface StepDef {
  name: string;
  short: string;
  desc: string;
}

/** De vijf stappen per tafel. De eerste is de uitleg (een korte les, geen sterren om te halen:
 *  klaar is klaar); de andere vier zijn de officiële stappen op weg naar het diploma. */
export const STEPS: StepDef[] = [
  { name: 'Uitleg', short: 'Uitleg', desc: 'Wat betekent keer, en een handig trucje' },
  { name: 'Op volgorde', short: 'Rijtje', desc: 'De tafel van boven naar beneden' },
  { name: 'Door elkaar', short: 'Mix', desc: 'Dezelfde tafel, door elkaar' },
  { name: 'Omgekeerd', short: '? ×', desc: 'Welk getal mist er?' },
  { name: 'Vlot', short: 'Bliksem', desc: 'Door elkaar en snel, voor bliksemsterren' },
];
/** Index van de uitleg. */
export const LESSON_STEP = 0;
/** Index van "Door elkaar": die stap opent de mixen. */
export const MIXED_STEP = 2;
/** Index van "Vlot", de snelheidsstap. */
export const FAST_STEP = 4;

export type PracticeMode = 'drag' | 'choice';

export interface PracticeDef extends StepDef {
  mode: PracticeMode;
}

/** Vrij oefenen: altijd open, geen sterren, wel een paar muntjes. Telt niet mee voor het diploma. */
export const PRACTICE: PracticeDef[] = [
  { mode: 'drag', name: 'Slepen', short: 'Slepen', desc: 'Sleep elk antwoord naar de goede som' },
  { mode: 'choice', name: 'Meerkeuze', short: 'Kiezen', desc: 'Kies het goede antwoord uit vier' },
];
export const practiceDef = (mode: PracticeMode) => PRACTICE.find((p) => p.mode === mode) ?? PRACTICE[0];

export interface MixDef {
  id: string;
  name: string;
  tables: number[];
  /** Meesterlevel: ook omgekeerd en vlot */
  master?: boolean;
}

export const MIXES: MixDef[] = [
  { id: 'mix1', name: 'Mix 1', tables: [1, 2, 10] },
  { id: 'mix2', name: 'Mix 2', tables: [2, 5, 10] },
  { id: 'mix3', name: 'Mix 3', tables: [1, 2, 3, 4, 5, 10] },
  { id: 'mix4', name: 'Mix 4', tables: [6, 7] },
  { id: 'mix5', name: 'Mix 5', tables: [8, 9] },
  { id: 'mix6', name: 'Mix 6', tables: [6, 7, 8, 9] },
  { id: 'groot', name: 'Grote mix', tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { id: 'meester', name: 'Meesterlevel', tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], master: true },
];
export const mixDef = (id: string) => MIXES.find((m) => m.id === id);

export type Level =
  | { type: 'step'; table: number; step: number }
  | { type: 'diploma'; table: number }
  | { type: 'mix'; id: string }
  | { type: 'practice'; table: number; mode: PracticeMode };

/** Snelheidsronde: alleen Vlot en het Meesterlevel (bliksemmuntjes en -sterren). */
export const isSpeedRound = (level: Level) =>
  (level.type === 'step' && level.step === FAST_STEP) || (level.type === 'mix' && !!mixDef(level.id)?.master);

/** Hoe goed een som zit: Leitner-bakje 0 t/m 4, laatst gezien, gemiddelde tijd. */
export interface FactStat {
  box: number;
  last: number;
  ms: number;
}

export interface Progress {
  /** sterren per stap per tafel: steps["7"] = [3, 2, 0, 0, 0] */
  steps: Record<string, number[]>;
  diplomas: number[];
  mixStars: Record<string, number>;
  facts: Record<string, FactStat>;
}

export const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Volgorde zoals veel methodes het in groep 4 en 5 doen. */
export const SCHOOL_ORDER = [1, 2, 10, 5, 3, 4, 6, 7, 8, 9];

export const stepStars = (p: Progress, table: number, step: number) => p.steps[String(table)]?.[step] ?? 0;

export function stepUnlocked(p: Progress, table: number, step: number): boolean {
  return step === 0 || stepStars(p, table, step - 1) >= 1;
}

export function diplomaUnlocked(p: Progress, table: number): boolean {
  return STEPS.every((_, i) => stepStars(p, table, i) >= 1);
}

export function mixUnlocked(p: Progress, mix: MixDef): boolean {
  if (mix.master) return (p.mixStars.groot ?? 0) >= 1;
  return mix.tables.every((t) => stepStars(p, t, MIXED_STEP) >= 1);
}

export function levelUnlocked(p: Progress, level: Level): boolean {
  if (level.type === 'practice') return true;
  if (level.type === 'step') return stepUnlocked(p, level.table, level.step);
  if (level.type === 'diploma') return diplomaUnlocked(p, level.table);
  const mix = mixDef(level.id);
  return !!mix && mixUnlocked(p, mix);
}

/** Hoeveel sterren je nu voor dit level hebt (diploma: 3 als behaald). */
export function levelStars(p: Progress, level: Level): number {
  if (level.type === 'step') return stepStars(p, level.table, level.step);
  if (level.type === 'diploma') return p.diplomas.includes(level.table) ? 3 : 0;
  if (level.type === 'practice') return 0;
  return p.mixStars[level.id] ?? 0;
}

export function levelTitle(level: Level): string {
  if (level.type === 'step') return `Tafel van ${level.table} · ${STEPS[level.step].name}`;
  if (level.type === 'diploma') return `Diploma tafel van ${level.table}`;
  if (level.type === 'practice') return `Tafel van ${level.table} · ${practiceDef(level.mode).name}`;
  return mixDef(level.id)?.name ?? 'Mix';
}

/** Wat is een goede volgende oefening? Volgt de tafelvolgorde van de ouder. */
export function nextLevel(p: Progress, order: number[] = SCHOOL_ORDER): Level {
  for (const table of order) {
    for (let step = 0; step < STEPS.length; step++) {
      if (stepStars(p, table, step) < 1) return { type: 'step', table, step };
    }
    if (!p.diplomas.includes(table)) return { type: 'diploma', table };
    // Na een diploma pas door naar een mix waarin deze tafel zit.
    const mix = MIXES.find((m) => m.tables.includes(table) && mixUnlocked(p, m) && !(p.mixStars[m.id] ?? 0));
    if (mix) return { type: 'mix', id: mix.id };
  }
  const mix = MIXES.find((m) => mixUnlocked(p, m) && (p.mixStars[m.id] ?? 0) < 3);
  return mix ? { type: 'mix', id: mix.id } : { type: 'mix', id: 'meester' };
}

// ---------- slim herhalen ----------

const DAY = 24 * 60 * 60 * 1000;
/** Na hoeveel dagen een som in dit bakje weer aan de beurt is. */
const DUE_AFTER = [0, 1, 2, 5, 12];

/** Hoe hard deze som herhaling nodig heeft (hoger = eerder). */
export function needScore(stat: FactStat | undefined, now: number): number {
  if (!stat) return 2.5; // nog nooit gezien
  const days = (now - stat.last) / DAY;
  const due = days >= DUE_AFTER[stat.box] ? 1.5 : 0;
  return 4 - stat.box + due + (stat.ms > 6000 ? 0.5 : 0);
}

/** Kies n sommen, de zwakste het vaakst, maar wel met wat toeval. */
function pickWeighted<T>(items: T[], weight: (x: T) => number, n: number, rng: Rng): T[] {
  const pool = items.map((x) => ({ x, w: Math.max(0.05, weight(x)) }));
  const out: T[] = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = rng() * total;
    let i = 0;
    while (i < pool.length - 1 && r >= pool[i].w) r -= pool[i++].w;
    out.push(pool[i].x);
    pool.splice(i, 1);
  }
  return out;
}

/** Herhaalsommen uit tafels die ze al geoefend heeft (niet de huidige). */
export function reviewFacts(p: Progress, exclude: number[], n: number, now: number, rng: Rng): Question[] {
  const started = TABLES.filter((t) => !exclude.includes(t) && stepStars(p, t, MIXED_STEP) >= 1);
  const candidates: Question[] = [];
  for (const b of started)
    for (let a = 1; a <= 10; a++) {
      const stat = p.facts[factKey(a, b)];
      // Alleen wat nog niet goed zit of al lang niet gezien is.
      if (stat && needScore(stat, now) >= 2) candidates.push({ a, b, kind: 'normal', review: true });
    }
  return pickWeighted(candidates, (q) => needScore(p.facts[factKey(q.a, q.b)], now), n, rng);
}

const range10 = () => Array.from({ length: 10 }, (_, i) => i + 1);

/** Bouw de sommen voor een ronde. */
export function buildRound(level: Level, p: Progress, now = Date.now(), rng: Rng = Math.random): Question[] {
  if (level.type === 'diploma') {
    return shuffle(range10(), rng).map((a) => ({ a, b: level.table, kind: 'normal' }));
  }
  if (level.type === 'practice') {
    // Slepen: de tafel op volgorde (de antwoorden worden apart geschud). Meerkeuze: door elkaar.
    const order = level.mode === 'drag' ? range10() : shuffle(range10(), rng);
    return order.map((a) => ({ a, b: level.table, kind: 'normal' }));
  }
  if (level.type === 'step') {
    const b = level.table;
    const own = (kind: Kind) => shuffle(range10(), rng).map((a): Question => ({ a, b, kind }));
    switch (level.step) {
      case 0:
        return own('groups');
      case 1:
        return range10().map((a) => ({ a, b, kind: 'normal' }));
      case 3:
        return own('missing');
      default: {
        // Door elkaar en Vlot: ~70% deze tafel, ~30% herhaling van eerdere tafels.
        const reviews = reviewFacts(p, [b], 3, now, rng);
        const weakFirst = pickWeighted(range10(), (a) => needScore(p.facts[factKey(a, b)], now), 10 - reviews.length, rng);
        return shuffle([...weakFirst.map((a): Question => ({ a, b, kind: 'normal' })), ...reviews], rng);
      }
    }
  }
  const mix = mixDef(level.id) ?? MIXES[0];
  const facts: Question[] = [];
  for (const b of mix.tables) for (let a = 1; a <= 10; a++) facts.push({ a, b, kind: 'normal' });
  const n = mix.master ? 15 : 12;
  const picked = pickWeighted(facts, (q) => needScore(p.facts[factKey(q.a, q.b)], now), n, rng);
  return picked.map((q, i) => {
    // Soms omgedraaid (7×3 in plaats van 3×7), in het meesterlevel ook "? ×".
    const flip = mix.tables.includes(q.a) && rng() < 0.4;
    const base = flip ? { a: q.b, b: q.a } : { a: q.a, b: q.b };
    const kind: Kind = mix.master && i % 3 === 2 ? 'missing' : 'normal';
    return { ...base, kind };
  });
}

/** Werk de beheersing van één som bij. */
export function recordAnswer(facts: Record<string, FactStat>, q: Question, correct: boolean, ms: number, now: number) {
  const key = factKey(q.a, q.b);
  const old = facts[key] ?? { box: 0, last: 0, ms: 0 };
  const next: FactStat = { ...old, last: now };
  if (!correct) next.box = 0;
  else if (!q.retry) {
    // Heel langzaam goed? Dan nog niet naar een hoger bakje dan 2.
    next.box = ms > 9000 ? Math.max(old.box, Math.min(old.box + 1, 2)) : Math.min(4, old.box + 1);
    next.ms = old.ms ? Math.round(old.ms * 0.7 + Math.min(ms, 20000) * 0.3) : Math.round(Math.min(ms, 20000));
  }
  facts[key] = next;
}

/** Sterren voor een ronde. Bij Vlot en het meesterlevel tellen ook de bliksemantwoorden. */
export function roundStars(level: Level, mistakes: number, fast: number, total: number): number {
  const base = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
  if (!isSpeedRound(level)) return base;
  const speed = fast >= total * 0.8 ? 3 : fast >= total * 0.5 ? 2 : 1;
  return Math.min(base, speed);
}

/** Leg het resultaat van een ronde vast. Geeft het aantal nieuwe sterren terug. */
export function applyResult(p: Progress, level: Level, stars: number, mistakes: number): { newStars: number; diploma: boolean } {
  if (level.type === 'practice') return { newStars: 0, diploma: false };
  if (level.type === 'diploma') {
    const passed = mistakes === 0 && !p.diplomas.includes(level.table);
    if (passed) p.diplomas.push(level.table);
    return { newStars: 0, diploma: passed };
  }
  if (level.type === 'step') {
    const key = String(level.table);
    const row = (p.steps[key] ??= STEPS.map(() => 0));
    const gained = Math.max(0, stars - (row[level.step] ?? 0));
    row[level.step] = Math.max(row[level.step] ?? 0, stars);
    return { newStars: gained, diploma: false };
  }
  const old = p.mixStars[level.id] ?? 0;
  p.mixStars[level.id] = Math.max(old, stars);
  return { newStars: Math.max(0, stars - old), diploma: false };
}

/** Totaal aantal sterren voor één tafel (max 3 per stap). */
export const tableStars = (p: Progress, table: number) => STEPS.reduce((s, _, i) => s + stepStars(p, table, i), 0);

// ---------- meerkeuze ----------

/** Vier antwoorden om uit te kiezen (oplopend): het goede plus drie die er echt op lijken,
 *  zoals de buren in de tafel ((a±1) × b) en net-ernaast-fouten. */
export function choiceOptions(q: Question, rng: Rng = Math.random): number[] {
  const right = answerOf(q);
  const { a, b } = q;
  // Eerst de fouten die kinderen echt maken, daarna wat er net naast ligt.
  const likely = [(a - 1) * b, (a + 1) * b, a * (b - 1), a * (b + 1)];
  const near = [right - 1, right + 1, right + 2, right - 2, right + 10, right - 10, (a + 2) * b, (a - 2) * b];
  const ok = (n: number, taken: number[]) => n > 0 && n !== right && !taken.includes(n);
  const picked: number[] = [];
  for (const n of shuffle(likely, rng)) if (picked.length < 2 && ok(n, picked)) picked.push(n);
  for (const n of shuffle([...likely, ...near], rng)) if (picked.length < 3 && ok(n, picked)) picked.push(n);
  for (let n = right + 3; picked.length < 3; n++) if (ok(n, picked)) picked.push(n);
  return [right, ...picked].sort((x, y) => x - y);
}
