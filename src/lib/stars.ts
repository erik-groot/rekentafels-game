// Sterrenwacht: sterren verbinden in tafelsprongen (4, 8, 12, ...) tot er een
// sterrenbeeld verschijnt. De vormen staan in een vlak van 900 × 520.

export interface Constellation {
  id: string;
  name: string;
  /** de sterren, in de volgorde waarin je ze verbindt */
  points: [number, number][];
  /** na de laatste ster terug naar de eerste */
  closed: boolean;
}

const starShape = (): [number, number][] =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 90 : 210;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return [Math.round(450 + r * Math.cos(a)), Math.round(275 + r * Math.sin(a))];
  });

export const CONSTELLATIONS: Constellation[] = [
  { id: 'kat', name: 'de Kat', closed: true, points: [[330, 310], [350, 140], [430, 225], [470, 225], [550, 140], [570, 310], [510, 410], [390, 410]] },
  { id: 'vis', name: 'de Vis', closed: true, points: [[200, 270], [320, 180], [470, 170], [600, 225], [710, 150], [700, 380], [600, 330], [470, 370], [320, 360]] },
  { id: 'konijn', name: 'het Konijn', closed: true, points: [[450, 450], [360, 390], [385, 270], [350, 70], [430, 235], [470, 235], [550, 70], [515, 270], [540, 390]] },
  { id: 'vogel', name: 'de Vogel', closed: true, points: [[180, 300], [320, 230], [430, 250], [520, 140], [570, 240], [720, 220], [580, 310], [430, 340]] },
  { id: 'ster', name: 'de Ster', closed: true, points: starShape() },
];

/** Het volgende sterrenbeeld: eerst de nieuwe, daarna een willekeurige. */
export function nextConstellation(found: string[], rng = Math.random): Constellation {
  const fresh = CONSTELLATIONS.filter((c) => !found.includes(c.id));
  const pool = fresh.length ? fresh : CONSTELLATIONS;
  return pool[Math.floor(rng() * pool.length)];
}

/** Getallen op de losse sterren die er niet bij horen: geen veelvoud van de tafel. */
export function decoys(table: number, count: number, n: number, rng = Math.random): number[] {
  const max = table * (count + 1);
  const out = new Set<number>();
  let guard = 0;
  while (out.size < n && guard++ < 500) {
    const v = 1 + Math.floor(rng() * max);
    if (v % table !== 0) out.add(v);
  }
  return [...out];
}
