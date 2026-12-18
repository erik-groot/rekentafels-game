import { describe, expect, it } from 'vitest';
import { BOOKS, pageText } from '../src/lib/books';
import { areaDef } from '../src/lib/catalog';
import { CONSTELLATIONS, decoys, nextConstellation } from '../src/lib/stars';

describe('bibliotheek', () => {
  it('zet de namen van de maatjes in het verhaal', () => {
    expect(pageText('{a}, {b} en {c} spelen.', ['Mimi', 'Bobbie', 'Pluis'])).toBe('Mimi, Bobbie en Pluis spelen.');
  });

  it('vult aan met vriendjes uit het boek als er minder maatjes zijn, zonder dubbele namen', () => {
    expect(pageText('{a}, {b} en {c}', ['Mimi'])).toBe('Mimi, Pip en Mo');
    expect(pageText('{a}, {b} en {c}', ['Pip'])).toBe('Pip, Mo en Lotje');
    expect(pageText('{a}, {b} en {c}', [])).toBe('Pip, Mo en Lotje');
  });

  it('heeft boekjes met unieke id’s, bestaande plaatjes en geen open {plekken}', () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
    for (const b of BOOKS) {
      expect(b.pages.length).toBeGreaterThanOrEqual(4);
      for (const p of b.pages) {
        expect(areaDef(p.scene)).toBeTruthy();
        expect(pageText(p.text, ['A', 'B', 'C'])).not.toMatch(/[{}]/);
      }
    }
  });
});

describe('sterrenwacht', () => {
  it('heeft hooguit 10 sterren per beeld (dus tot 10 keer de tafel)', () => {
    for (const c of CONSTELLATIONS) {
      expect(c.points.length).toBeGreaterThanOrEqual(5);
      expect(c.points.length).toBeLessThanOrEqual(10);
      for (const [x, y] of c.points) {
        expect(x).toBeGreaterThan(30);
        expect(x).toBeLessThan(870);
        expect(y).toBeGreaterThan(30);
        expect(y).toBeLessThan(490);
      }
    }
  });

  it('losse sterren zijn nooit een sprong van de tafel', () => {
    for (const t of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const d = decoys(t, 8, 4);
      expect(d).toHaveLength(4);
      expect(new Set(d).size).toBe(4);
      for (const v of d) {
        expect(v % t).not.toBe(0);
        expect(v).toBeGreaterThan(0);
      }
    }
  });

  it('kiest eerst een sterrenbeeld dat nog niet gevonden is', () => {
    const all = CONSTELLATIONS.map((c) => c.id);
    expect(nextConstellation(all.slice(1), () => 0.99).id).toBe(all[0]);
    expect(all).toContain(nextConstellation(all, () => 0.5).id);
  });
});
