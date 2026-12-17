// Kleine hulpjes voor rondes: schudden en een fout antwoord later nog eens.
import type { Question } from './learn';

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Zet een fout beantwoorde som achteraan de rij, maar hooguit één keer. */
export function requeueIfWrong(queue: Question[], q: Question, correct: boolean): Question[] {
  if (correct || q.retry) return queue;
  return [...queue, { ...q, retry: true }];
}
