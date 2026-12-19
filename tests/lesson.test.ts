import { describe, expect, it } from 'vitest';
import { deriveFrom, exampleGroups, hintFor, lessonQuiz, mistakeNote, pictureFor, spoken, strategyFor, trickFor } from '../src/lib/lesson';
import { TABLES } from '../src/lib/learn';

/** Reken een regel als "6 + 6 = 12" of "60 − 6 = 54" na. */
function checkLine(line: string) {
  const m = line.match(/^(\d+) ([+×−]) (\d+) = (\d+)$/);
  if (!m) return;
  const [x, op, y, r] = [Number(m[1]), m[2], Number(m[3]), Number(m[4])];
  const want = op === '+' ? x + y : op === '×' ? x * y : x - y;
  expect(r, line).toBe(want);
}

describe('uitleg', () => {
  it('heeft voor elke tafel een trucje dat klopt', () => {
    for (const b of TABLES) {
      const t = trickFor(b);
      expect(t.title.length).toBeGreaterThan(0);
      expect(t.steps.length).toBeGreaterThanOrEqual(3);
      t.steps.forEach(checkLine);
      // De laatste regel eindigt op het goede antwoord van de voorbeeldsom.
      const [a] = t.steps[0].split(' × ').map(Number);
      expect(t.steps[t.steps.length - 1].endsWith(String(a * b)), `tafel ${b}`).toBe(true);
    }
  });
  it('het weetje bij de tafel van 9 klopt', () => {
    expect(trickFor(9).extra).toBe('De cijfers van een antwoord zijn samen altijd 9: 5 + 4 = 9.');
  });
  it('het voorbeeld is nooit een som die met zichzelf omdraait', () => {
    for (const b of TABLES) expect(exampleGroups(b)).not.toBe(b);
  });
  it('de oefensommen zijn van deze tafel, met plaatjes, zonder het voorbeeld en zonder dubbele', () => {
    for (const b of TABLES) {
      const qs = lessonQuiz(b);
      expect(qs).toHaveLength(4);
      expect(qs.every((q) => q.b === b && q.kind === 'groups' && q.a !== exampleGroups(b) && q.a > 1)).toBe(true);
      expect(new Set(qs.map((q) => q.a)).size).toBe(4);
    }
  });
  it('leest tekens voor als woorden', () => {
    expect(spoken('3 × 4 = 12')).toBe('3 keer 4 is 12');
    expect(spoken('60 − 6 = 54')).toBe('60 min 6 is 54');
    expect(spoken('6 + 6')).toBe('6 plus 6');
    expect(spoken('6 → 12')).toBe('6, dat wordt 12');
  });
});

describe('strategie per som', () => {
  it('heeft de zinnen uit het rapport voor de tafel van 7', () => {
    const t = (a: number) => strategyFor(a, 7).text;
    expect(t(1)).toBe('1 groepje van 7 is gewoon 7.');
    expect(t(2)).toBe('Het dubbele van 7: 7 + 7 = 14.');
    expect(t(3)).toBe('2 × 7 = 14. Nog één groepje van 7 erbij: 14 + 7 = 21.');
    expect(t(4)).toBe('2 × 7 = 14. Verdubbel: 14 + 14 = 28.');
    expect(t(5)).toBe('10 × 7 = 70. De helft is 35.');
    expect(t(6)).toBe('5 × 7 = 35. Nog één groepje van 7 erbij: 35 + 7 = 42.');
    expect(t(7)).toBe('5 × 7 = 35 en 2 × 7 = 14. Samen 49.');
    expect(t(8)).toBe('4 × 7 = 28. Verdubbel: 28 + 28 = 56.');
    expect(t(9)).toBe('10 × 7 = 70. Eén groepje van 7 eraf: 70 − 7 = 63.');
    expect(t(10)).toBe('Zet een 0 achter de 7: 70.');
  });
  it('draait om als het aantal groepjes lastig is en de tafel makkelijk', () => {
    expect(strategyFor(7, 2).text).toBe('Draai om: 2 × 7. Het dubbele van 7: 7 + 7 = 14.');
    expect(strategyFor(7, 2).flipped).toBe(true);
    expect(strategyFor(6, 5).text).toBe('Draai om: 5 × 6. 10 × 6 = 60. De helft is 30.');
    expect(strategyFor(7, 1).text).toBe('7 groepjes van 1 is gewoon 7.');
    expect(strategyFor(5, 7).flipped).toBeUndefined();
  });
  it('elke uitleg rekent goed en eindigt op het antwoord', () => {
    for (let a = 1; a <= 10; a++)
      for (let b = 1; b <= 10; b++) {
        const { text } = strategyFor(a, b);
        for (const m of text.matchAll(/(\d+) ([+×−]) (\d+) = (\d+)/g)) checkLine(m[0]);
        expect(text.replace(/\.$/, '').endsWith(String(a * b)), `${a} × ${b}: ${text}`).toBe(true);
      }
  });
  it('afleiden: vanuit 2, 4, 5 of 10 groepjes', () => {
    expect(deriveFrom(6, 7)).toEqual({ from: 5, hint: 'Nog 1 groepje van 7 erbij.' });
    expect(deriveFrom(7, 7)).toEqual({ from: 5, hint: 'Nog 2 groepjes van 7 erbij.' });
    expect(deriveFrom(9, 7)).toEqual({ from: 10, hint: '1 groepje van 7 eraf.' });
    expect(deriveFrom(8, 7).from).toBe(4);
    expect(deriveFrom(3, 7).from).toBe(2);
    expect(deriveFrom(4, 7).from).toBe(2);
    // Ook bij de tafel van 2 vanuit het aantal groepjes (niet omdraaien).
    expect(deriveFrom(7, 2)).toEqual({ from: 5, hint: 'Nog 2 groepjes van 2 erbij.' });
  });
  it('"Hoe dan?" geeft de steunsom, maar nooit het antwoord', () => {
    expect(hintFor(6, 7)).toEqual({ known: '5 × 7 = 35', hint: 'Nog 1 groepje van 7 erbij.' });
    expect(hintFor(7, 2)).toEqual({ known: null, hint: 'Draai om: 2 × 7. Het dubbele van 7: 7 + 7.' });
    expect(hintFor(6, 5)).toEqual({ known: '10 × 6 = 60', hint: 'Draai om: 5 × 6. Neem de helft.' });
    for (let a = 1; a <= 10; a++)
      for (let b = 2; b <= 10; b++) {
        const h = hintFor(a, b);
        if (a * b <= 10) continue; // 2 × 2, 1 × 7: daar staat het getal zelf al
        expect(`${h.known ?? ''} ${h.hint}`, `${a} × ${b}`).not.toContain(`= ${a * b}`);
      }
  });
  it('het plaatje splitst de rechthoek zoals de strategie', () => {
    expect(pictureFor(6, 7)).toEqual({ rows: 6, cols: 7, parts: [5, 1], ghost: 0, labels: ['5 × 7 = 35', '+ 1 × 7'] });
    expect(pictureFor(8, 7, { reveal: true }).labels).toEqual(['4 × 7 = 28', '4 × 7 = 28']);
    expect(pictureFor(9, 7)).toMatchObject({ parts: [9], ghost: 1 });
    // Omgedraaid: 7 × 2 tekenen we als 2 rijen van 7.
    expect(pictureFor(7, 2)).toMatchObject({ rows: 2, cols: 7, parts: [2] });
    expect(pictureFor(7, 2, { groups: true })).toMatchObject({ rows: 7, cols: 2, parts: [5, 2] });
    for (let a = 1; a <= 10; a++)
      for (let b = 1; b <= 10; b++) {
        const p = pictureFor(a, b);
        expect(p.parts.reduce((x, y) => x + y, 0)).toBe(p.rows);
      }
  });
  it('herkent plus in plaats van keer, en één groepje ernaast', () => {
    expect(mistakeNote(6, 7, 13)).toBe('Let op: dit is keer, niet plus. 6 × 7 betekent 6 groepjes van 7.');
    expect(mistakeNote(6, 7, 35)).toBe('Je zat er één groepje van 7 naast.');
    expect(mistakeNote(6, 7, 49)).toBe('Je zat er één groepje van 7 naast.');
    expect(mistakeNote(6, 7, 41)).toBeNull();
    // 2 × 2 = 4 = 2 + 2: dan is plus geen fout.
    expect(mistakeNote(2, 2, 4)).toBeNull();
  });
});
