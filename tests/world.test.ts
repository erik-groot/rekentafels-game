import { describe, expect, it } from 'vitest';
import { AREAS, DECOR, DECOR_GROUPS, FLOOR_ZONE, WALL_ZONE, areaDef, fitsArea, snapDecor, decorDef } from '../src/lib/catalog';
import { emptySave } from '../src/lib/save';
import { available, buyAnimal, buyArea, buyDecor, flipDecor, freeHomes, moveDecor, placeDecor, removeDecor } from '../src/lib/world';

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
  it('een konijntje kan pas als de tuin er is', () => {
    const s = rich();
    expect(freeHomes(s, 'bunny')).toEqual([]);
    expect(buyAnimal(s, 'bunny', 'tuin').ok).toBe(false);
    buyArea(s, 'tuin');
    expect(buyAnimal(s, 'bunny', 'tuin').ok).toBe(true);
    expect(s.animals.at(-1)).toMatchObject({ species: 'bunny', area: 'tuin', name: 'Pluis' });
  });
  it('een kitten mag in elke kamer, maar niet buiten', () => {
    const s = rich();
    buyArea(s, 'keuken');
    buyArea(s, 'tuin');
    expect(freeHomes(s, 'kitten')).toEqual(['woonkamer', 'keuken']);
    expect(buyAnimal(s, 'kitten', 'tuin').ok).toBe(false);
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

describe('catalogus', () => {
  it('elk buitendier heeft een bestaand buitenverblijf', async () => {
    const { SPECIES, areaDef, residentsOf } = await import('../src/lib/catalog');
    for (const s of SPECIES.filter((s) => s.home !== 'binnen' && s.home !== 'overal')) {
      const a = areaDef(s.home as Parameters<typeof areaDef>[0]);
      expect(a?.kind, s.id).toBe('outdoor');
    }
    for (const a of AREAS) expect(residentsOf(a).length, a.id).toBeGreaterThan(0);
  });
  it('nieuwe dieren kunnen in bos en Australië wonen', () => {
    const s = rich();
    expect(buyArea(s, 'bos').ok).toBe(true);
    expect(buyAnimal(s, 'squirrel', 'bos').ok).toBe(true);
    expect(buyAnimal(s, 'glider', 'bos').ok).toBe(true);
    expect(buyAnimal(s, 'koala', 'bos').ok).toBe(false);
    expect(buyArea(s, 'australie').ok).toBe(true);
    expect(buyAnimal(s, 'joey', 'australie').ok).toBe(true);
    expect(buyAnimal(s, 'koala', 'australie').ok).toBe(true);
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
  it('elk dier mag in een dorpsgebouw wonen', async () => {
    const { SPECIES, VILLAGE_AREAS, homesFor, residentsOf } = await import('../src/lib/catalog');
    expect(VILLAGE_AREAS.length).toBeGreaterThanOrEqual(8);
    for (const sp of SPECIES) for (const a of VILLAGE_AREAS) expect(homesFor(sp.id), `${sp.id} in ${a.id}`).toContain(a.id);
    for (const a of VILLAGE_AREAS) expect(residentsOf(a).length).toBe(SPECIES.filter((s) => !s.exclusive).length);
  });
  it('een eendje kan bij de bakker wonen, maar niet in de keuken', () => {
    const s = rich();
    expect(buyArea(s, 'bakkerij').ok).toBe(true);
    expect(buyArea(s, 'keuken').ok).toBe(true);
    expect(buyAnimal(s, 'duckling', 'keuken').ok).toBe(false);
    expect(buyAnimal(s, 'duckling', 'bakkerij').ok).toBe(true);
  });
  it('het huisoverzicht bevat geen dorpsgebouwen', async () => {
    const { HOUSE_AREAS } = await import('../src/lib/catalog');
    expect(HOUSE_AREAS.some((a) => a.village)).toBe(false);
    expect(HOUSE_AREAS.length).toBe(9);
  });
});
