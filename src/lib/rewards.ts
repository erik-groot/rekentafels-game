// Beloningen staan op één plek, zodat we ze makkelijk kunnen bijstellen.
// Na de eerste testronde (dec 2026) omlaag gezet: een gewone ronde levert nu
// zo'n 15 à 25 muntjes op, een eerste keer met nieuwe sterren rond de 30.
// Sinds eind dec 2026 belonen we leerwinst: een som die vast gaat zitten of die na een paar
// dagen nog zit. Een stap die al 3 sterren heeft, geeft geen muntjes per som meer.
export const REWARD = {
  correct: 1,
  fast: 1, // bliksembonus, alleen bij Vlot en het Meesterlevel
  streak: 2, // elke 5 goed op rij
  roundDone: 3,
  perfect: 5,
  newStar: 5, // per nieuwe ster bij een stap of mix
  diploma: 25, // plus een bijzonder dier (en soms een bijzondere kamer)
  bolt: 15, // bliksemdiploma: de hele tafel uit je hoofd
  stuck: 2, // een som gaat naar bakje 3: "Deze zit!"
  remembered: 3, // goed na minstens 2 dagen niet gezien: "Onthouden!"
  derived: 1, // per goed uitgerekende som in Slim rekenen
  gainMax: 10, // hooguit zoveel leerwinst-muntjes per ronde (na een paar dagen weg zit er veel tegelijk)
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

/** Bonus aan het eind. In een stap die al 3 sterren had, alleen het afmaken. */
export function roundBonus(mistakes: number, mastered = false): number {
  if (mastered) return REWARD.roundDone;
  return REWARD.roundDone + (mistakes === 0 ? REWARD.perfect : 0);
}

/** Extra muntjes voor leerwinst bij één som. */
export function learnCoins(news: { stuck: boolean; remembered: boolean }): number {
  return (news.stuck ? REWARD.stuck : 0) + (news.remembered ? REWARD.remembered : 0);
}

/** Muntjes voor een oefenrondje (Slepen of Meerkeuze). */
export function practiceBonus(mistakes: number): number {
  return REWARD.practiceDone + (mistakes === 0 ? REWARD.practicePerfect : 0);
}

const PRAISE = ['Goed zo!', 'Super!', 'Knap hoor!', 'Top!', 'Wauw!', 'Yes!', 'Prima!'];
export function praise(rng: () => number = Math.random): string {
  return PRAISE[Math.floor(rng() * PRAISE.length)];
}
