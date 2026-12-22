// Twee apparaten hebben allebei nieuwe voortgang: hoe voeg je die samen?
// Puur, zodat het te testen is.
import { catchUpDiplomaRewards, grantMixAnimal } from './goals';
import type { FactStat } from './learn';
import type { SaveData } from './save';

function highest(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out = { ...a };
  for (const [k, n] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, n);
  return out;
}

/**
 * Het huis (dieren, spullen, kamers, instellingen) komt van `base`: de versie die al bewaard was.
 * Wat er geleerd is komt van allebei. Muntjes: die van `base`, plus wat er in `mine` sinds de
 * laatste keer bewaren verdiend is. Iets dat alleen in `mine` gekocht was verdwijnt, en omdat de
 * prijs er niet afgaat zijn die muntjes dan gewoon terug. ("Het hoogste aantal muntjes" kan niet:
 * wie iets koopt heeft terecht minder, en zou dan het ding én het geld houden.)
 */
export function mergeSaves(base: SaveData, mine: SaveData, earned: number): SaveData {
  const out = structuredClone(base);
  out.coins = base.coins + Math.max(0, Math.floor(earned));
  out.rounds = Math.max(base.rounds, mine.rounds);
  out.onboarded = base.onboarded || mine.onboarded;
  for (const [t, row] of Object.entries(mine.steps)) {
    const old = out.steps[t] ?? [];
    out.steps[t] = row.map((n, i) => Math.max(n, old[i] ?? 0));
  }
  out.diplomas = [...new Set([...base.diplomas, ...mine.diplomas])];
  out.bolts = [...new Set([...base.bolts, ...mine.bolts])];
  out.log = highest(base.log, mine.log);
  out.lastFast = { ...base.lastFast, ...mine.lastFast };
  const facts: Record<string, FactStat> = { ...out.facts };
  for (const [k, f] of Object.entries(mine.facts)) if (!facts[k] || f.last > facts[k].last) facts[k] = { ...f };
  out.facts = facts;
  out.mixStars = highest(base.mixStars, mine.mixStars);
  // Dieren die bij nieuwe diploma's en mixen horen, alsnog geven.
  for (const [id, n] of Object.entries(out.mixStars)) if (n >= 1 && !(base.mixStars[id] >= 1)) grantMixAnimal(out, id);
  catchUpDiplomaRewards(out);
  return out;
}
