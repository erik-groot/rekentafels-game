// Beloningen staan op één plek, zodat we ze makkelijk kunnen bijstellen.
// Na de eerste testronde (dec 2026) omlaag gezet: een gewone ronde levert nu
// zo'n 15 à 25 muntjes op, een eerste keer met nieuwe sterren rond de 30.
export const REWARD = {
  correct: 1,
  fast: 1, // bliksembonus, alleen bij Vlot en het Meesterlevel
  streak: 2, // elke 5 goed op rij
  roundDone: 3,
  perfect: 5,
  newStar: 5, // per nieuwe ster bij een stap of mix
  diploma: 25, // plus een bijzonder dier (en soms een bijzondere kamer)
  // Vrij oefenen (Slepen, Meerkeuze): geen muntjes per som, wel aan het eind.
  // Samen hooguit 10, ongeveer de helft van een gewone ronde.
  practiceDone: 5,
  practicePerfect: 5,
} as const;

/** Antwoord sneller dan dit (ms) geeft een bliksembonus. */
export const FAST_MS = 4000;
export const STREAK_EVERY = 5;

/** Muntjes voor één antwoord. De bliksembonus telt alleen in snelheidsrondes. */
export function coinsForAnswer(correct: boolean, ms: number, speedRound = false): number {
  if (!correct) return 0;
  return REWARD.correct + (speedRound && ms < FAST_MS ? REWARD.fast : 0);
}

export function starsFor(mistakes: number): 1 | 2 | 3 {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

export function roundBonus(mistakes: number): number {
  return REWARD.roundDone + (mistakes === 0 ? REWARD.perfect : 0);
}

/** Muntjes voor een oefenrondje (Slepen of Meerkeuze). */
export function practiceBonus(mistakes: number): number {
  return REWARD.practiceDone + (mistakes === 0 ? REWARD.practicePerfect : 0);
}

const PRAISE = ['Goed zo!', 'Super!', 'Knap hoor!', 'Top!', 'Wauw!', 'Yes!', 'Prima!'];
export function praise(rng: () => number = Math.random): string {
  return PRAISE[Math.floor(rng() * PRAISE.length)];
}
