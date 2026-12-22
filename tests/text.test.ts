import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countAlong } from '../src/lib/countAlong';
import { mistakeNote, pictureFor } from '../src/lib/lesson';
import { isPhone } from '../src/lib/phone';
import { emptySave } from '../src/lib/save';
import { groupsOf, rowsOf } from '../src/lib/text';
import * as world from '../src/lib/world';

describe('enkelvoud en meervoud', () => {
  it('klopt voor 1 en 2', () => {
    expect(rowsOf(1, 3)).toBe('1 rijtje van 3');
    expect(groupsOf(2, 3)).toBe('2 groepjes van 3');
    expect(mistakeNote(1, 3, 4)).toContain('betekent 1 groepje van 3.');
  });
  it('"neem de helft" laat tien rijen zien', () => {
    for (const [a, b] of [[5, 7], [7, 5]]) expect(pictureFor(a, b)).toMatchObject({ rows: 5, cols: 7, ghost: 5 });
    expect(pictureFor(5, 1).ghost).toBe(0);
  });
});

describe('samen tellen', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  it('stopt meteen bij een antwoord', () => {
    const c = countAlong();
    let n = 0;
    c.start(() => ++n < 3, 100, 50);
    vi.advanceTimersByTime(60);
    expect(n).toBe(1);
    c.stop();
    vi.advanceTimersByTime(1000);
    expect(n).toBe(1);
    c.start(() => ++n < 3, 100, 50);
    vi.advanceTimersByTime(1000);
    expect(n).toBe(3);
  });
});

describe('telefoon', () => {
  it('telefoons wel, iPads en computers niet', () => {
    expect(isPhone('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 430, 932, true)).toBe(true);
    expect(isPhone('Android Mobile', 412, 915, true)).toBe(true);
    expect(isPhone('Macintosh; Intel Mac OS X', 744, 1133, true)).toBe(false); // iPad mini
    expect(isPhone('Macintosh; Intel Mac OS X', 1440, 900, false)).toBe(false);
  });
});

describe('aankoop ongedaan maken', () => {
  it('geeft precies terug wat het kostte', () => {
    const s = emptySave();
    s.coins = 2000;
    const before = JSON.parse(JSON.stringify(s));
    expect(world.buyDecor(s, 'mand').ok).toBe(true);
    expect(world.refund(s, { kind: 'decor', item: 'mand' }).ok).toBe(true);
    expect(world.buyArea(s, 'keuken').ok).toBe(true);
    expect(world.refund(s, { kind: 'area', area: 'keuken' }).ok).toBe(true);
    expect(world.buyUpgrade(s, 'woonkamer').ok).toBe(true);
    expect(world.refund(s, { kind: 'upgrade', area: 'woonkamer' }).ok).toBe(true);
    expect(world.buyAnimal(s, 'bunny', 'woonkamer').ok).toBe(true);
    expect(world.refund(s, { kind: 'animal', id: s.animals[s.animals.length - 1].id }).ok).toBe(true);
    expect(s).toEqual(before);
  });
  it('niet als het al in gebruik is', () => {
    const s = emptySave();
    s.coins = 2000;
    world.buyDecor(s, 'mand');
    world.placeDecor(s, 'woonkamer', 'mand', 500, 820);
    expect(world.refund(s, { kind: 'decor', item: 'mand' }).ok).toBe(false);
    world.buyArea(s, 'keuken');
    world.buyAnimal(s, 'bunny', 'keuken');
    const coins = s.coins;
    expect(world.refund(s, { kind: 'area', area: 'keuken' }).ok).toBe(false);
    expect(s.coins).toBe(coins);
  });
});
