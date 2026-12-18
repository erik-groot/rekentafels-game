import { describe, expect, it } from 'vitest';
import { AREAS, DECOR, DECOR_GROUPS, FLOOR_ZONE, WALL_ZONE, animalSpots, areaDef, fitsArea, snapDecor, decorDef, upgradePrice } from '../src/lib/catalog';
import { emptySave } from '../src/lib/save';
import { available, buyAnimal, buyArea, buyDecor, buyUpgrade, capacity, flipDecor, freeHomes, moveDecor, placeDecor, removeDecor } from '../src/lib/world';

const rich = () => ({ ...emptySave(), coins: 1000 });

describe('verblijven bouwen', () => {
  it('kost muntjes en kan maar één keer', () => {
    const s = rich();
    expect(buyArea(s, 'tuin').ok).toBe(true);
    expect(s.coins).toBe(1000 - 60);
    expect(buyArea(s, 'tuin').ok).toBe(false);
  });
  it('lukt niet zonder genoeg muntjes', () => {
    const s = emptySave();
    expect(buyArea(s, 'tuin')).toEqual({ ok: false, reason: 'Niet genoeg muntjes.' });
    expect(s.areas).toEqual(['woonkamer']);
  });
});

describe('dieren kopen', () => {
  it('elk dier mag in elke kamer en elk buitenverblijf thuis', () => {
    const s = rich();
    buyArea(s, 'tuin');
    buyArea(s, 'keuken');
    expect(freeHomes(s, 'bunny')).toEqual(['woonkamer', 'tuin', 'keuken']);
    expect(buyAnimal(s, 'duckling', 'keuken').ok).toBe(true);
    expect(buyAnimal(s, 'kitten', 'tuin').ok).toBe(true);
    expect(s.animals.at(-1)).toMatchObject({ species: 'kitten', area: 'tuin' });
  });
  it('maar niet in een verblijf dat er nog niet is', () => {
    const s = rich();
    expect(buyAnimal(s, 'bunny', 'tuin')).toEqual({ ok: false, reason: 'Daar is geen plek meer.' });
  });
  it('een verblijf raakt vol', () => {
    const s = rich();
    expect(buyAnimal(s, 'puppy', 'woonkamer').ok).toBe(true);
    expect(buyAnimal(s, 'puppy', 'woonkamer').ok).toBe(true);
    expect(buyAnimal(s, 'puppy', 'woonkamer')).toEqual({ ok: false, reason: 'Daar is geen plek meer.' });
  });
  it('geeft elk dier een eigen naam', () => {
    const s = rich();
    buyAnimal(s, 'kitten', 'woonkamer');
    expect(s.animals.map((a) => a.name)).toEqual(['Mimi', 'Saartje']);
  });
});

describe('uitbouw', () => {
  it('maakt van 3 plekjes er 5', () => {
    const s = rich();
    expect(capacity(s, 'woonkamer')).toBe(3);
    expect(buyUpgrade(s, 'woonkamer').ok).toBe(true);
    expect(capacity(s, 'woonkamer')).toBe(5);
    expect(s.coins).toBe(1000 - upgradePrice(areaDef('woonkamer')));
    expect(buyUpgrade(s, 'woonkamer')).toEqual({ ok: false, reason: 'Dit is al groot.' });
    for (let i = 0; i < 4; i++) expect(buyAnimal(s, 'hamster', 'woonkamer').ok).toBe(true);
    expect(buyAnimal(s, 'hamster', 'woonkamer').ok).toBe(false);
  });
  it('kan alleen bij een verblijf dat er al is, en niet in het dorp', () => {
    const s = rich();
    expect(buyUpgrade(s, 'tuin')).toEqual({ ok: false, reason: 'Bouw dit eerst.' });
    buyArea(s, 'bakkerij');
    expect(buyUpgrade(s, 'bakkerij').ok).toBe(false);
  });
  it('kost tussen 80 en 150 muntjes', () => {
    for (const a of AREAS.filter((a) => !a.village)) {
      expect(upgradePrice(a), a.id).toBeGreaterThanOrEqual(80);
      expect(upgradePrice(a), a.id).toBeLessThanOrEqual(150);
    }
  });
});

describe('plekjes voor dieren', () => {
  it('verdeelt de dieren over het zichtbare stuk', () => {
    const spots = animalSpots(areaDef('woonkamer'), 5, 400, 1200);
    expect(spots).toHaveLength(5);
    for (const p of spots) {
      expect(p.cx).toBeGreaterThanOrEqual(400);
      expect(p.cx).toBeLessThanOrEqual(1200);
    }
    expect(spots.map((p) => p.cx)).toEqual([...spots.map((p) => p.cx)].sort((a, b) => a - b));
    expect(animalSpots(areaDef('tuin'), 1)[0].cx).toBe(800);
  });
});

describe('inrichten', () => {
  it('zet gekochte spullen neer en haalt ze weer weg', () => {
    const s = rich();
    buyDecor(s, 'klok');
    expect(available(s, 'klok')).toBe(1);
    const r = placeDecor(s, 'woonkamer', 'klok', 500, 300);
    expect(r.ok).toBe(true);
    expect(available(s, 'klok')).toBe(0);
    expect(placeDecor(s, 'woonkamer', 'klok', 900, 300).ok).toBe(false);
    expect(removeDecor(s, 'woonkamer', r.placed!.id).ok).toBe(true);
    expect(available(s, 'klok')).toBe(1);
  });
  it('zet spullen precies waar je ze loslaat', () => {
    const s = rich();
    buyDecor(s, 'bank');
    const r = placeDecor(s, 'woonkamer', 'bank', 612, 840);
    expect(r.placed).toMatchObject({ item: 'bank', x: 612, y: 840 });
    expect(moveDecor(s, 'woonkamer', r.placed!.id, 1000, 900).ok).toBe(true);
    expect(s.placed.woonkamer?.at(-1)).toMatchObject({ item: 'bank', x: 1000, y: 900 });
    expect(flipDecor(s, 'woonkamer', r.placed!.id).ok).toBe(true);
    expect(s.placed.woonkamer?.at(-1)?.flip).toBe(true);
  });
  it('een meubel dat je op de muur loslaat, zakt naar de vloer', () => {
    const s = rich();
    buyDecor(s, 'bank');
    const r = placeDecor(s, 'woonkamer', 'bank', 800, 200);
    expect(r.placed?.y).toBe(FLOOR_ZONE.min);
  });
  it('een schilderij dat je op de vloer loslaat, gaat aan de muur hangen', () => {
    const s = rich();
    buyDecor(s, 'schilderij');
    const r = placeDecor(s, 'woonkamer', 'schilderij', 800, 900);
    const d = decorDef('schilderij');
    expect(r.placed!.y + d.h / 2).toBe(WALL_ZONE.bottom);
  });
  it('blijft binnen de kamer', () => {
    const bank = decorDef('bank');
    expect(snapDecor(bank, -300, 800).x).toBe(bank.w / 2);
    expect(snapDecor(bank, 5000, 800).x).toBe(1600 - bank.w / 2);
    // alleen het zichtbare stuk telt
    expect(snapDecor(bank, 0, 800, 100, 1500).x).toBe(100 + bank.w / 2);
  });
  it('buitenspullen gaan niet naar binnen en andersom', () => {
    const s = rich();
    buyArea(s, 'tuin');
    buyDecor(s, 'hok');
    buyDecor(s, 'bank');
    expect(placeDecor(s, 'woonkamer', 'hok', 800, 800)).toEqual({ ok: false, reason: 'Dit hoort buiten.' });
    expect(placeDecor(s, 'tuin', 'bank', 800, 800)).toEqual({ ok: false, reason: 'Dit hoort binnen.' });
    expect(placeDecor(s, 'tuin', 'hok', 800, 800).ok).toBe(true);
  });
  it('kan van hetzelfde meer dan één neerzetten', () => {
    const s = rich();
    buyDecor(s, 'bal');
    buyDecor(s, 'bal');
    const a = placeDecor(s, 'woonkamer', 'bal', 300, 800);
    const b = placeDecor(s, 'woonkamer', 'bal', 700, 800);
    expect(a.placed!.id).not.toBe(b.placed!.id);
    expect(available(s, 'bal')).toBe(0);
  });
  it('elk voorwerp past ergens', () => {
    for (const d of DECOR) expect(AREAS.some((a) => fitsArea(d, a)), d.id).toBe(true);
    expect(fitsArea(decorDef('klok'), areaDef('woonkamer'))).toBe(true);
    expect(fitsArea(decorDef('klok'), areaDef('tuin'))).toBe(false);
  });
});

describe('winkel', () => {
  it('heeft een ruim assortiment, elk met een eigen kopje', () => {
    const forSale = DECOR.filter((d) => !d.exclusive);
    expect(forSale.length).toBeGreaterThanOrEqual(90);
    for (const place of ['floor', 'wall', 'outdoor'] as const) {
      const items = forSale.filter((d) => d.place === place);
      expect(items.length, place).toBeGreaterThanOrEqual(20);
      const groups = DECOR_GROUPS[place].map((g) => g.id);
      for (const d of items) expect(groups, d.id).toContain(d.group);
    }
  });
  it('muurspullen passen tussen plafond en plint', () => {
    for (const d of DECOR.filter((d) => d.place === 'wall')) expect(d.h, d.id).toBeLessThanOrEqual(WALL_ZONE.bottom - WALL_ZONE.top);
  });
});

describe('namen van verblijven', () => {
  it('gebruikt het juiste lidwoord', async () => {
    const { theName } = await import('../src/lib/catalog');
    expect(theName('tuin')).toBe('de Tuin');
    expect(theName('bos', true)).toBe('Het Bos');
    expect(theName('australie', true)).toBe('Australië');
  });
});

describe('het dorp', () => {
  it('heeft gebouwen in buurtjes, elk met iets te doen', async () => {
    const { VILLAGE_AREAS, STREETS } = await import('../src/lib/catalog');
    expect(VILLAGE_AREAS.length).toBe(12);
    for (const a of VILLAGE_AREAS) {
      expect(a.activity, a.id).toBeTruthy();
      expect(STREETS.map((x) => x.id), a.id).toContain(a.street);
    }
    // van links naar rechts in de volgorde waarin je ze koopt
    const bought = VILLAGE_AREAS.filter((a) => !a.diplomas);
    expect(bought.map((a) => a.price)).toEqual([...bought.map((a) => a.price)].sort((a, b) => a - b));
    expect(bought.map((a) => a.box.x)).toEqual([...bought.map((a) => a.box.x)].sort((a, b) => a - b));
  });
  it('in het dorp woont niemand', () => {
    const s = rich();
    expect(buyArea(s, 'bakkerij').ok).toBe(true);
    expect(capacity(s, 'bakkerij')).toBe(0);
    expect(buyAnimal(s, 'duckling', 'bakkerij').ok).toBe(false);
    expect(freeHomes(s, 'duckling')).toEqual(['woonkamer']);
  });
  it('het huis heeft 5 kamers en 6 buitenverblijven', async () => {
    const { HOUSE_AREAS } = await import('../src/lib/catalog');
    expect(HOUSE_AREAS.some((a) => a.village)).toBe(false);
    expect(HOUSE_AREAS.filter((a) => a.kind === 'indoor')).toHaveLength(5);
    expect(HOUSE_AREAS.filter((a) => a.kind === 'outdoor')).toHaveLength(6);
  });
});
