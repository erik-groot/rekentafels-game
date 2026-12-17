// Beloningen staan op één plek, zodat we ze makkelijk kunnen bijstellen.
export const REWARD = {
  correct: 1,
  fast: 1, // bliksembonus
  streak: 3, // elke 5 goed op rij
  roundDone: 5,
  perfect: 10,
  newStar: 15, // per nieuwe ster bij een stap of mix
  diploma: 50,
} as const;

/** Antwoord sneller dan dit (ms) geeft een bliksembonus. */
export const FAST_MS = 4000;
export const STREAK_EVERY = 5;

export function coinsForAnswer(correct: boolean, ms: number): number {
  if (!correct) return 0;
  return REWARD.correct + (ms < FAST_MS ? REWARD.fast : 0);
}

export function starsFor(mistakes: number): 1 | 2 | 3 {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

export function roundBonus(mistakes: number): number {
  return REWARD.roundDone + (mistakes === 0 ? REWARD.perfect : 0);
}

const PRAISE = ['Goed zo!', 'Super!', 'Knap hoor!', 'Top!', 'Wauw!', 'Yes!', 'Prima!'];
export function praise(rng: () => number = Math.random): string {
  return PRAISE[Math.floor(rng() * PRAISE.length)];
}
