// Een ronde = de tafel door elkaar (1×t t/m 10×t). Een fout antwoord komt
// aan het eind van de ronde nog één keer terug.

export interface Question {
  a: number; // aantal groepjes
  b: number; // grootte van een groepje (de tafel)
  retry?: boolean;
}

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function makeRound(table: number, rng: Rng = Math.random): Question[] {
  const factors = Array.from({ length: 10 }, (_, i) => i + 1);
  return shuffle(factors, rng).map((a) => ({ a, b: table }));
}

export function answerOf(q: Question): number {
  return q.a * q.b;
}

/** Zet een fout beantwoorde som achteraan de rij, maar hooguit één keer. */
export function requeueIfWrong(queue: Question[], q: Question, correct: boolean): Question[] {
  if (correct || q.retry) return queue;
  return [...queue, { a: q.a, b: q.b, retry: true }];
}
