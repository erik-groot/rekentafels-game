import { describe, expect, it } from 'vitest';
import { emptySave } from '../src/lib/save';
import {
  ACCESSORIES,
  PASS_ROWS,
  STAMPS,
  TRICKS,
  TREATS_PER_DAY,
  bakeCookies,
  basketUnits,
  buyAccessory,
  buyIceCream,
  checkup,
  choices,
  companionsOf,
  crown,
  favorites,
  feed,
  gym,
  harvest,
  knownTables,
  learnTrick,
  MAX_BASKET,
  nextTrick,
  play,
  royalToday,
  setCompanions,
  stamp,
  wash,
  wear,
} from '../src/lib/village';

const rich = () => ({ ...emptySave(), coins: 1000 });
const day = (d: number) => new Date(2026, 11, d, 12);

describe('ijssalon', () => {
  it('kost 2 muntjes per bolletje en gaat in je mandje', () => {
    const s = rich();
    const r = buyIceCream(s, 'hoorntje', ['aardbei', 'munt', 'munt'], 'kersje');
    expect(r).toEqual({ ok: true, index: 0 });
    expect(s.coins).toBe(1000 - 6);
    expect(s.basket).toEqual([{ kind: 'ijs', cone: 'hoorntje', scoops: ['aardbei', 'munt', 'munt'], topping: 'kersje' }]);
    expect(s.stamps).toContain('ijs');
  });
  it('maximaal 3 bolletjes, en niet zonder muntjes', () => {
    const s = rich();
    expect(buyIceCream(s, 'bakje', ['aardbei', 'munt', 'munt', 'banaan'], 'geen').ok).toBe(false);
    expect(buyIceCream(s, 'bakje', [], 'geen').ok).toBe(false);
    const poor = emptySave();
    poor.coins = 3;
    expect(buyIceCream(poor, 'bakje', ['munt', 'munt'], 'geen')).toEqual({ ok: false, reason: 'Niet genoeg muntjes.' });
    expect(poor.coins).toBe(3);
  });
});

describe('bakkerij', () => {
  it('een bakplaat kost 5 muntjes, hoeveel koekjes er ook op liggen', () => {
    const s = rich();
    expect(bakeCookies(s, 'botje', 'roze', 12).ok).toBe(true);
    expect(bakeCookies(s, 'botje', 'roze', 4).ok).toBe(true);
    expect(s.coins).toBe(990);
    expect(s.basket).toEqual([{ kind: 'koek', shape: 'botje', icing: 'roze', n: 16 }]);
  });
  it('het mandje raakt vol', () => {
    const s = rich();
    bakeCookies(s, 'ster', 'geel', 25);
    bakeCookies(s, 'hartje', 'wit', 25);
    expect(basketUnits(s)).toBe(MAX_BASKET);
    expect(bakeCookies(s, 'hartje', 'wit', 2).ok).toBe(false);
    expect(buyIceCream(s, 'bakje', ['munt'], 'geen').ok).toBe(false);
  });
});

describe('voeren', () => {
  it('geeft hartjes en haalt het lekkers uit het mandje', () => {
    const s = rich();
    const id = s.animals[0].id;
    bakeCookies(s, 'botje', 'roze', 2);
    const r = feed(s, id, 0, day(18));
    expect(r.ok && !r.full && r.hearts).toBeGreaterThan(0);
    expect(s.basket).toEqual([{ kind: 'koek', shape: 'botje', icing: 'roze', n: 1 }]);
    expect(s.hearts).toBe(s.animals[0].love);
  });
  it('na een paar keer zit het dier vol en blijft het lekkers in het mandje', () => {
    const s = rich();
    const id = s.animals[0].id;
    bakeCookies(s, 'botje', 'roze', 10);
    for (let i = 0; i < TREATS_PER_DAY; i++) expect(feed(s, id, 0, day(18))).toMatchObject({ ok: true, full: false });
    expect(feed(s, id, 0, day(18))).toMatchObject({ ok: true, full: true, hearts: 0 });
    expect(basketUnits(s)).toBe(10 - TREATS_PER_DAY);
    // morgen weer
    expect(feed(s, id, 0, day(19))).toMatchObject({ ok: true, full: false });
  });
  it('lievelingseten is vast per dier, geeft dubbele hartjes en wordt ontdekt', () => {
    expect(favorites('a1')).toEqual(favorites('a1'));
    const s = rich();
    const a = s.animals[0];
    const fav = favorites(a.id);
    const other = (['aardbei', 'chocola'] as const).find((f) => f !== fav.ijs)!;
    buyIceCream(s, 'bakje', [other], 'geen');
    const plain = feed(s, a.id, 0, day(18));
    buyIceCream(s, 'hoorntje', [other, fav.ijs], 'spikkels');
    const loved = feed(s, a.id, 0, day(18));
    expect(plain).toMatchObject({ favorite: false, discovered: false });
    expect(loved).toMatchObject({ favorite: true, discovered: true });
    if (plain.ok && loved.ok) expect(loved.hearts).toBe(plain.hearts * 2);
    expect(a.found).toEqual(['ijs']);
    expect(s.stamps).toContain('ijs-lief');
  });
  it('verschillende dieren hebben niet allemaal hetzelfde lievelingsijs', () => {
    const flavors = new Set(Array.from({ length: 30 }, (_, i) => favorites(`a${i}x`).ijs));
    expect(flavors.size).toBeGreaterThan(3);
  });
});

describe('dierenarts', () => {
  it('een check-up één keer per dag, met sticker, gewicht en lengte', () => {
    const s = rich();
    const a = s.animals[0];
    const r = checkup(s, a.id, 8, 30, day(18), () => 0);
    expect(r).toMatchObject({ ok: true, hearts: 3 });
    expect(a).toMatchObject({ weight: 8, height: 30 });
    expect(a.stickers).toHaveLength(1);
    expect(checkup(s, a.id, 8, 30, day(18)).ok).toBe(false);
    expect(checkup(s, a.id, 8, 30, day(19), () => 0).ok).toBe(true);
    expect(a.stickers).toHaveLength(2);
  });
});

describe('kapper', () => {
  it('wassen geeft één keer per dag hartjes', () => {
    const s = rich();
    const id = s.animals[0].id;
    expect(wash(s, id, day(18))).toMatchObject({ ok: true, hearts: 3 });
    expect(wash(s, id, day(18))).toMatchObject({ ok: true, hearts: 0 });
  });
  it('een accessoire koop je één keer en elk dier mag hem op', () => {
    const s = rich();
    const id = s.animals[0].id;
    expect(wear(s, id, 'head', 'strik-roze').ok).toBe(false);
    expect(buyAccessory(s, 'strik-roze').ok).toBe(true);
    expect(buyAccessory(s, 'strik-roze').ok).toBe(false);
    expect(buyAccessory(s, 'koksmuts').ok).toBe(false);
    expect(wear(s, id, 'head', 'strik-roze').ok).toBe(true);
    expect(wear(s, id, 'neck', 'strik-roze').ok).toBe(false);
    expect(s.animals[0].wear).toEqual({ head: 'strik-roze' });
    expect(wear(s, id, 'head', null).ok).toBe(true);
    expect(s.animals[0].wear).toEqual({});
  });
  it('heeft genoeg te koop op elke plek', () => {
    for (const slot of ['head', 'face', 'neck'] as const)
      expect(ACCESSORIES.filter((a) => a.slot === slot && !a.host).length, slot).toBeGreaterThanOrEqual(2);
  });
});

describe('spelen en leren', () => {
  it('elk toestel één keer per dag een hartje', () => {
    const s = rich();
    const id = s.animals[0].id;
    expect(play(s, id, 'schommel', day(18))).toMatchObject({ hearts: 1 });
    expect(play(s, id, 'schommel', day(18))).toMatchObject({ hearts: 0 });
    expect(play(s, id, 'glijbaan', day(18))).toMatchObject({ hearts: 1 });
  });
  it('de zandbak geeft soms een schat', () => {
    const s = rich();
    expect(play(s, s.animals[0].id, 'zandbak', day(18), () => 0)).toMatchObject({ treasure: true });
    expect(s.basket).toEqual([{ kind: 'oogst', what: 'lolly', n: 1 }]);
  });
  it('kangoeroesprongen: altijd een medaille, goud als het foutloos was', () => {
    const s = rich();
    const id = s.animals[0].id;
    expect(gym(s, id, 0, day(18))).toMatchObject({ medal: 'goud' });
    expect(gym(s, id, 2, day(18))).toMatchObject({ medal: 'zilver', hearts: 0 });
    expect(s.animals[0].medals).toEqual({ goud: 1, zilver: 1 });
    expect(s.stamps).toEqual(expect.arrayContaining(['gym', 'gym-goud']));
  });
  it('een dier leert een kunstje pas als het je kent', () => {
    const s = rich();
    const a = s.animals[0];
    expect(nextTrick(a).trick).toBeNull();
    expect(learnTrick(s, a.id, 'zwaaien').ok).toBe(false);
    a.love = 3; // vriendschap 1
    expect(nextTrick(a).trick).toBe(TRICKS[0].id);
    expect(learnTrick(s, a.id, 'zwaaien').ok).toBe(true);
    expect(nextTrick(a).trick).toBeNull();
    a.love = 10;
    expect(learnTrick(s, a.id, 'rondje').ok).toBe(true);
    expect(a.tricks).toEqual(['zwaaien', 'rondje']);
  });
});

describe('ontdekken', () => {
  it('oogsten: elke soort één keer per dag', () => {
    const s = rich();
    expect(harvest(s, 'appel', day(18))).toEqual({ ok: true, n: 3 });
    expect(harvest(s, 'appel', day(18)).ok).toBe(false);
    expect(harvest(s, 'ei', day(18)).ok).toBe(true);
    expect(harvest(s, 'appel', day(19)).ok).toBe(true);
    expect(s.basket).toEqual([
      { kind: 'oogst', what: 'appel', n: 6 },
      { kind: 'oogst', what: 'ei', n: 2 },
    ]);
  });
  it('koning(in) van de dag', () => {
    const s = rich();
    const id = s.animals[0].id;
    expect(crown(s, id, day(18)).ok).toBe(true);
    expect(royalToday(s, day(18))).toBe(id);
    expect(royalToday(s, day(19))).toBeNull();
  });
});

describe('wandelgroepje', () => {
  it('hooguit 3 eigen dieren gaan mee', () => {
    const s = rich();
    for (const sp of ['puppy', 'bunny', 'lamb'] as const) s.animals.push({ ...s.animals[0], id: sp, species: sp });
    expect(companionsOf(s).map((a) => a.id)).toEqual(['a1', 'puppy', 'bunny']);
    expect(setCompanions(s, ['lamb', 'nep', 'lamb', 'a1', 'puppy', 'bunny']).ok).toBe(true);
    expect(s.companions).toEqual(['lamb', 'a1', 'puppy']);
    expect(setCompanions(s, []).ok).toBe(false);
  });
});

describe('Dorpspas', () => {
  it('elke stempel hoort bij precies één rij', () => {
    const all = PASS_ROWS.flatMap((r) => r.stamps);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual(STAMPS.map((x) => x.id).sort());
  });
  it('een volle rij geeft een cadeau, maar maar één keer', () => {
    const s = rich();
    for (const id of PASS_ROWS[0].stamps) stamp(s, id);
    expect(s.passGifts).toEqual([PASS_ROWS[0].gift]);
    expect(s.decor[PASS_ROWS[0].gift]).toBe(1);
    expect(stamp(s, PASS_ROWS[0].stamps[0])).toBe(false);
    expect(s.decor[PASS_ROWS[0].gift]).toBe(1);
  });
});

describe('sommen in het dorp', () => {
  it('komen uit tafels die ze al geoefend heeft', () => {
    const s = rich();
    expect(knownTables(s)).toEqual([2, 5, 10]);
    s.steps['7'] = [1, 0, 0, 0, 0];
    s.diplomas = [3];
    expect(knownTables(s)).toEqual([2, 3, 5, 7, 10]);
  });
  it('drie verschillende antwoorden, waaronder het goede', () => {
    for (let i = 0; i < 20; i++) {
      const c = choices(12, 4);
      expect(c).toHaveLength(3);
      expect(c).toContain(12);
      expect(new Set(c).size).toBe(3);
    }
  });
});
