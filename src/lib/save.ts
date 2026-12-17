// Het spelbestand. Alles wat bewaard moet blijven staat hierin.
export interface SaveData {
  v: 1;
  updatedAt: number;
  coins: number;
  hearts: number;
  rounds: number;
  /** Beste aantal sterren per tafel (1 t/m 10). */
  bestStars: Record<string, number>;
  sound: boolean;
}

export function emptySave(): SaveData {
  return { v: 1, updatedAt: 0, coins: 0, hearts: 0, rounds: 0, bestStars: {}, sound: true };
}

const num = (x: unknown, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;

/** Leest een (mogelijk oud of kapot) bestand en vult ontbrekende velden aan. */
export function parseSave(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const base = emptySave();
  const stars: Record<string, number> = {};
  if (r.bestStars && typeof r.bestStars === 'object') {
    for (const [k, val] of Object.entries(r.bestStars as Record<string, unknown>)) {
      const n = num(val, 0);
      if (/^(10|[1-9])$/.test(k) && n >= 1 && n <= 3) stars[k] = Math.floor(n);
    }
  }
  return {
    v: 1,
    updatedAt: num(r.updatedAt, 0),
    coins: Math.floor(num(r.coins, base.coins)),
    hearts: Math.floor(num(r.hearts, base.hearts)),
    rounds: Math.floor(num(r.rounds, base.rounds)),
    bestStars: stars,
    sound: typeof r.sound === 'boolean' ? r.sound : base.sound,
  };
}

/** Kies de nieuwste van twee bestanden (lokaal op de iPad of back-up op de server). */
export function pickNewer(local: SaveData | null, remote: SaveData | null): SaveData {
  if (local && remote) return remote.updatedAt > local.updatedAt ? remote : local;
  return local ?? remote ?? emptySave();
}
