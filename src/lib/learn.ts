// De leercurve: stappen per tafel, diploma's, gemengde levels en slim herhalen.
// Alles hier is puur (geen opslag, geen UI), zodat het goed te testen is.
import { shuffle, type Rng } from './round';

/** groups: met plaatjes; normal: a × b = ?; missing: ? × b = c.
 *  Slim rekenen: derive (afleiden van een steunsom), split (zelf de rechthoek splitsen),
 *  flip (omdraaien: je weet b × a, hoeveel is a × b?). */
export type Kind = 'groups' | 'normal' | 'missing' | 'derive' | 'split' | 'flip';

export interface Question {
  /** aantal groepjes */
  a: number;
  /** grootte van een groepje */
  b: number;
  kind: Kind;
  retry?: boolean;
  /** meteen opnieuw, na een fout (telt niet als extra fout) */
  again?: boolean;
  /** herhaling van een som uit een andere tafel */
  review?: boolean;
  /** de uitleg ("Hoe dan?") is erbij gepakt: telt niet mee voor een hoger bakje */
  helped?: boolean;
  /** zonder plaatje en zonder hint (afleidsommen in de diplomaronde) */
  bare?: boolean;
}

export const answerOf = (q: Question) => (q.kind === 'missing' ? q.a : q.a * q.b);
/** Sommen van Slim rekenen: met hulp uitgerekend, dus niet in de beheersing per som. */
export const isHelpedKind = (k: Kind) => k === 'derive' || k === 'split' || k === 'flip';
export const factKey = (a: number, b: number) => `${a}x${b}`;

export interface StepDef {
  name: string;
  short: string;
  desc: string;
}

/** De zes stappen per tafel. De eerste is de uitleg (een korte les, geen sterren om te halen:
 *  klaar is klaar); de andere vijf zijn de officiële stappen op weg naar het diploma.
 *  Slim rekenen (sinds dec 2026) zit tussen Op volgorde en Door elkaar: daar leer je een som
 *  afleiden van een som die je al weet, zoals Pluspunt en De wereld in getallen dat doen. */
export const STEPS: StepDef[] = [
  { name: 'Uitleg', short: 'Uitleg', desc: 'Wat betekent keer, en een handig trucje' },
  { name: 'Op volgorde', short: 'Rijtje', desc: 'De tafel van boven naar beneden' },
  { name: 'Slim rekenen', short: 'Slim', desc: 'Reken een som uit met een som die je al weet' },
  { name: 'Door elkaar', short: 'Mix', desc: 'Dezelfde tafel, door elkaar' },
  { name: 'Omgekeerd', short: '? ×', desc: 'Welk getal mist er?' },
  { name: 'Vlot', short: 'Bliksem', desc: 'Door elkaar en snel, voor bliksemsterren' },
];
/** Index van de uitleg. */
export const LESSON_STEP = 0;
/** Index van "Slim rekenen". */
export const SMART_STEP = 2;
/** Index van "Door elkaar": die stap opent de mixen. */
export const MIXED_STEP = 3;
/** Index van "Omgekeerd". */
export const MISSING_STEP = 4;
/** Index van "Vlot", de snelheidsstap. */
export const FAST_STEP = 5;

/** Zoveel sterren heb je nodig om een stap te halen. Hooguit 2 foutjes = 2 sterren.
 *  Vlot vraagt er maar 1, zodat snelheid het diploma niet tegenhoudt. */
export const PASS_STARS = [1, 2, 2, 2, 2, 1];

/** Bij de tafels van 1 en 10 valt er niets af te leiden: daar slaan we Slim rekenen over. */
export const hasSmartStep = (table: number) => table !== 1 && table !== 10;

/** De stappen die bij deze tafel horen (met hun echte index). */
export const stepsFor = (table: number) => STEPS.map((_, i) => i).filter((i) => i !== SMART_STEP || hasSmartStep(table));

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

/** Hoe goed een som zit: Leitner-bakje 0 t/m 4, laatst gezien, gemiddelde tijd, en op hoeveel
 *  verschillende dagen hij in één keer goed was (zo zie je of hij na een nacht slapen nog zit). */
export interface FactStat {
  box: number;
  last: number;
  ms: number;
  days?: number;
  /** laatste dag (YYYY-MM-DD) met een goed eerste antwoord */
  lastDay?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** De dag (YYYY-MM-DD, lokale tijd) van een tijdstip. */
export function dayOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface Progress {
  /** sterren per stap per tafel: steps["7"] = [3, 2, 0, 0, 0, 0] */
  steps: Record<string, number[]>;
  diplomas: number[];
  mixStars: Record<string, number>;
  facts: Record<string, FactStat>;
}

export const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const range10 = () => Array.from({ length: 10 }, (_, i) => i + 1);
/** Volgorde zoals veel methodes het in groep 4 en 5 doen. */
export const SCHOOL_ORDER = [1, 2, 10, 5, 3, 4, 6, 7, 8, 9];

export const stepStars = (p: Progress, table: number, step: number) => p.steps[String(table)]?.[step] ?? 0;

/** Is deze stap gehaald? (Slim rekenen bij de tafels van 1 en 10 telt vanzelf als gehaald.) */
export function stepPassed(p: Progress, table: number, step: number): boolean {
  if (step === SMART_STEP && !hasSmartStep(table)) return true;
  return stepStars(p, table, step) >= PASS_STARS[step];
}

/** De stap die vóór deze komt bij deze tafel. */
export function prevStep(table: number, step: number): number {
  const steps = stepsFor(table);
  const i = steps.indexOf(step);
  return i > 0 ? steps[i - 1] : 0;
}

/** Een stap gaat open als de vorige gehaald is. Wat al eens sterren had, blijft open. */
export function stepUnlocked(p: Progress, table: number, step: number): boolean {
  return step === 0 || stepStars(p, table, step) >= 1 || stepPassed(p, table, prevStep(table, step));
}

/** Alle stappen van deze tafel gehaald. */
export const stepsPassed = (p: Progress, table: number) => stepsFor(table).every((i) => stepPassed(p, table, i));

/** Op hoeveel verschillende dagen een som goed moet zijn voor het diploma, en voor de bliksem. */
export const DIPLOMA_DAYS = 2;
export const BOLT_DAYS = 3;
/** "Uit je hoofd": gemiddeld zo snel (de 3 seconden van de methodes, plus de tijd om te typen). */
export const BOLT_MS = 4000;

/** Sommen van deze tafel (1 × b t/m 10 × b) die nog niet stevig genoeg zitten voor het diploma:
 *  nog niet in bakje 2, of nog niet op twee verschillende dagen goed. */
export function factsLeft(p: Progress, table: number): number[] {
  return range10().filter((a) => {
    const f = p.facts[factKey(a, table)];
    return !f || f.box < 2 || (f.days ?? 0) < DIPLOMA_DAYS;
  });
}

/** Het diploma gaat open als alle stappen gehaald zijn en elke som op twee dagen goed was. */
export function diplomaUnlocked(p: Progress, table: number): boolean {
  return stepsPassed(p, table) && factsLeft(p, table).length === 0;
}

/** Bliksemdiploma: elke som van de tafel zit in bakje 3 of hoger, was op 3 dagen goed, en gaat
 *  gemiddeld binnen 4 seconden. Dan weet je hem echt uit je hoofd. */
export function boltReady(p: Progress, table: number): boolean {
  if (!p.diplomas.includes(table)) return false;
  return range10().every((a) => {
    const f = p.facts[factKey(a, table)];
    return !!f && f.box >= 3 && (f.days ?? 0) >= BOLT_DAYS && f.ms > 0 && f.ms <= BOLT_MS;
  });
}

/** Hoe een som er voor de ouder voor staat. */
export type FactLevel = 'nieuw' | 'nog-niet' | 'rekent' | 'weet';
export function factLevel(f: FactStat | undefined): FactLevel {
  if (!f) return 'nieuw';
  if (f.box <= 1) return 'nog-niet';
  if (f.box >= 3 && f.ms > 0 && f.ms <= BOLT_MS) return 'weet';
  return 'rekent';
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

/** Mag deze mix nu? Niet als er een tafel in zit die de ouder heeft uitgezet. */
export const mixOpen = (p: Progress, mix: MixDef, hidden: number[] = []) => mixUnlocked(p, mix) && !mix.tables.some((t) => hidden.includes(t));

/** Wat is een goede volgende oefening? Volgt de tafelvolgorde van de ouder. Geeft altijd een
 *  level dat open is; `hidden` zijn de tafels die uitstaan (die komen ook niet via een mix terug). */
export function nextLevel(p: Progress, order: number[] = SCHOOL_ORDER, now = Date.now(), hidden: number[] = []): Level {
  const today = dayOf(now);
  const open = (m: MixDef) => mixOpen(p, m, hidden);
  for (const table of order) {
    for (const step of stepsFor(table)) {
      if (!stepPassed(p, table, step)) return { type: 'step', table, step };
    }
    if (!p.diplomas.includes(table)) {
      if (diplomaUnlocked(p, table)) return { type: 'diploma', table };
      // Nog niet elke som op twee dagen goed: vandaag nog wat oefenen, of morgen verder.
      const left = factsLeft(p, table);
      if (left.some((a) => p.facts[factKey(a, table)]?.lastDay !== today)) return { type: 'step', table, step: MIXED_STEP };
      continue;
    }
    // Na een diploma pas door naar een mix waarin deze tafel zit.
    const mix = MIXES.find((m) => m.tables.includes(table) && open(m) && !(p.mixStars[m.id] ?? 0));
    if (mix) return { type: 'mix', id: mix.id };
  }
  const mix = MIXES.find((m) => open(m) && (p.mixStars[m.id] ?? 0) < 3);
  if (mix) return { type: 'mix', id: mix.id };
  // Alles gedaan wat vandaag kan. Wacht er nog een tafel op zijn diploma (morgen verder)?
  // Dan die nog eens door elkaar. Anders het moeilijkste wat open is.
  const waiting = order.find((t) => !p.diplomas.includes(t));
  const master = mixDef('meester')!;
  if (waiting === undefined && open(master)) return { type: 'mix', id: master.id };
  return { type: 'step', table: waiting ?? order[0] ?? SCHOOL_ORDER[0], step: MIXED_STEP };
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
  // `exclude`: de tafel van deze ronde, en de tafels die uitstaan.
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

/** Slim rekenen: 6 sommen afleiden van een steunsom (3, 4, 6, 7, 8 en 9 groepjes), 2 keer zelf
 *  de rechthoek splitsen, en 2 keer omdraaien vanuit een steunsom (2×, 5× of 10× de tafel). */
export function smartRound(b: number, rng: Rng = Math.random): Question[] {
  const derive = [3, 4, 6, 7, 8, 9].map((a): Question => ({ a, b, kind: 'derive' }));
  const split = shuffle([6, 7, 8, 9], rng)
    .slice(0, 2)
    .map((a): Question => ({ a, b, kind: 'split' }));
  // Omdraaien: "je weet 2 × 7 = 14, hoeveel is 7 × 2?" (a is hier de tafel, b de steunsom).
  const flip = shuffle([2, 5, 10].filter((s) => s !== b), rng)
    .slice(0, 2)
    .map((s): Question => ({ a: b, b: s, kind: 'flip' }));
  // De afleidsommen van makkelijk naar moeilijk, de rest ertussen geschud.
  const rest = shuffle([...split, ...flip], rng);
  return [derive[0], derive[1], rest[0], derive[2], derive[3], rest[1], derive[4], rest[2], derive[5], rest[3]].filter(Boolean);
}

/** Bouw de sommen voor een ronde. */
export function buildRound(level: Level, p: Progress, now = Date.now(), rng: Rng = Math.random, hidden: number[] = []): Question[] {
  if (level.type === 'diploma') {
    // De hele tafel, plus 2 afleidsommen zonder plaatje en 2 sommen met een ontbrekend getal.
    const b = level.table;
    const own = range10().map((a): Question => ({ a, b, kind: 'normal' }));
    const derive = hasSmartStep(b)
      ? shuffle([3, 4, 6, 7, 8, 9], rng)
          .slice(0, 2)
          .map((a): Question => ({ a, b, kind: 'derive', bare: true }))
      : [];
    const missing = shuffle(range10(), rng)
      .slice(0, 4 - derive.length)
      .map((a): Question => ({ a, b, kind: 'missing' }));
    return shuffle([...own, ...derive, ...missing], rng);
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
      case LESSON_STEP:
        return own('groups');
      case 1:
        return range10().map((a) => ({ a, b, kind: 'normal' }));
      case SMART_STEP:
        return smartRound(b, rng);
      case MISSING_STEP:
        return own('missing');
      default: {
        // Door elkaar en Vlot: ~70% deze tafel, ~30% herhaling van eerdere tafels.
        const reviews = reviewFacts(p, [b, ...hidden], 3, now, rng);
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

/** Wat er met een som gebeurde: net in bakje 3 ("Deze zit!"), of goed na een paar dagen niet
 *  gezien ("Onthouden!"). Daar horen extra muntjes bij. */
export interface AnswerNews {
  stuck: boolean;
  remembered: boolean;
}

/** Werk de beheersing van één som bij. */
export function recordAnswer(facts: Record<string, FactStat>, q: Question, correct: boolean, ms: number, now: number): AnswerNews {
  const news: AnswerNews = { stuck: false, remembered: false };
  const key = factKey(q.a, q.b);
  const old = facts[key] ?? { box: 0, last: 0, ms: 0 };
  const next: FactStat = { ...old, last: now };
  if (!correct) next.box = 0;
  else if (!q.retry && !q.helped) {
    // Heel langzaam goed? Dan nog niet naar een hoger bakje dan 2.
    next.box = ms > 9000 ? Math.max(old.box, Math.min(old.box + 1, 2)) : Math.min(4, old.box + 1);
    next.ms = old.ms ? Math.round(old.ms * 0.7 + Math.min(ms, 20000) * 0.3) : Math.round(Math.min(ms, 20000));
    const today = dayOf(now);
    if (old.lastDay !== today) {
      next.days = (old.days ?? 0) + 1;
      next.lastDay = today;
    }
    news.stuck = old.box < 3 && next.box >= 3;
    news.remembered = old.box >= 1 && old.last > 0 && now - old.last >= 2 * DAY;
  }
  facts[key] = next;
  return news;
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
