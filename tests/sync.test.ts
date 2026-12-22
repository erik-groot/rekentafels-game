import { describe, expect, it } from 'vitest';
import { DIPLOMA_ANIMAL, MIX_ANIMAL } from '../src/lib/catalog';
import { emptySave, type SaveData } from '../src/lib/save';
import { mergeSaves } from '../src/lib/sync';
import { buyArea } from '../src/lib/world';

const base = (patch: Partial<SaveData> = {}): SaveData => ({ ...emptySave(), coins: 900, ...patch });

describe('twee apparaten samenvoegen', () => {
  it('een aankoop op het andere apparaat blijft, met de verdiende muntjes van hier erbij', () => {
    const server = base();
    expect(buyArea(server, 'speelkamer').ok).toBe(true);
    const mine = base({ coins: 920, rounds: 1, steps: { '2': [1, 3, 0, 0, 0, 0] } });
    const out = mergeSaves(server, mine, 20);
    expect(out.areas).toContain('speelkamer');
    expect(out.coins).toBe(server.coins + 20);
    expect(out.steps['2']).toEqual([1, 3, 0, 0, 0, 0]);
    expect(out.rounds).toBe(1);
  });
  it('iets dat alleen hier gekocht is verdwijnt, en de muntjes zijn terug', () => {
    const server = base();
    const mine = base();
    buyArea(mine, 'speelkamer');
    const out = mergeSaves(server, mine, 0);
    expect(out.areas).not.toContain('speelkamer');
    expect(out.coins).toBe(900);
  });
  it('houdt van elke stap het beste en van elke som het laatste', () => {
    const server = base({ steps: { '2': [1, 2, 3, 0, 0, 0] }, facts: { '2x2': { box: 3, last: 50, ms: 1 }, '3x2': { box: 1, last: 10, ms: 1 } }, log: { '2026-12-20': 4 } });
    const mine = base({ steps: { '2': [1, 3, 0, 0, 0, 0] }, facts: { '2x2': { box: 0, last: 20, ms: 1 }, '3x2': { box: 2, last: 30, ms: 1 } }, log: { '2026-12-20': 1, '2026-12-21': 2 } });
    const out = mergeSaves(server, mine, 0);
    expect(out.steps['2']).toEqual([1, 3, 3, 0, 0, 0]);
    expect(out.facts['2x2'].box).toBe(3);
    expect(out.facts['3x2'].box).toBe(2);
    expect(out.log).toEqual({ '2026-12-20': 4, '2026-12-21': 2 });
  });
  it('geeft de dieren bij een nieuw diploma en een nieuwe mix, maar nooit dubbel', () => {
    const mine = base({ diplomas: [2], mixStars: { groot: 1 }, pending: [DIPLOMA_ANIMAL[2]] });
    const out = mergeSaves(base(), mine, 0);
    expect(out.diplomas).toEqual([2]);
    expect([...out.pending].sort()).toEqual([DIPLOMA_ANIMAL[2], MIX_ANIMAL.groot].sort());
    expect(mergeSaves(out, mine, 0).pending).toHaveLength(2);
  });
  it('een leeg nieuw spel wist niets', () => {
    const server = base({ rounds: 42, diplomas: [1], onboarded: true });
    const out = mergeSaves(server, { ...emptySave(), onboarded: true }, 0);
    expect(out).toMatchObject({ rounds: 42, diplomas: [1], coins: 900 });
  });
  it('laat de originelen met rust', () => {
    const server = base();
    const before = structuredClone(server);
    mergeSaves(server, base({ diplomas: [1, 2, 3] }), 5);
    expect(server).toEqual(before);
  });
});
