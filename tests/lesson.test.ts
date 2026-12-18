import { describe, expect, it } from 'vitest';
import { exampleGroups, lessonQuiz, spoken, trickFor } from '../src/lib/lesson';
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
