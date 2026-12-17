import { describe, expect, it } from 'vitest';
import { AREAS, DECOR, fitsSlot } from '../src/lib/catalog';
import { emptySave } from '../src/lib/save';
import { available, buyAnimal, buyArea, buyDecor, freeHomes, placeDecor, removeDecor } from '../src/lib/world';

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
    expect(placeDecor(s, 'woonkamer', 'w1', 'klok').ok).toBe(true);
    expect(available(s, 'klok')).toBe(0);
    expect(placeDecor(s, 'woonkamer', 'w2', 'klok').ok).toBe(false);
    expect(removeDecor(s, 'woonkamer', 'w1').ok).toBe(true);
    expect(available(s, 'klok')).toBe(1);
  });
  it('een bank past niet aan de muur of op de kleine plek', () => {
    const s = rich();
    buyDecor(s, 'bank');
    expect(placeDecor(s, 'woonkamer', 'w1', 'bank').ok).toBe(false);
    expect(placeDecor(s, 'woonkamer', 'f3', 'bank').ok).toBe(false);
    expect(placeDecor(s, 'woonkamer', 'f2', 'bank').ok).toBe(true);
  });
  it('elk voorwerp past op minstens één plek', () => {
    for (const d of DECOR) {
      expect(AREAS.some((a) => a.slots.some((slot) => fitsSlot(d, slot))), d.id).toBe(true);
    }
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
  it('dorpsspullen passen in de dorpsgebouwen', async () => {
    const { DECOR, VILLAGE_AREAS } = await import('../src/lib/catalog');
    for (const d of DECOR.filter((d) => d.village)) {
      expect(VILLAGE_AREAS.some((a) => a.slots.some((slot) => fitsSlot(d, slot))), d.id).toBe(true);
    }
  });
  it('het huisoverzicht bevat geen dorpsgebouwen', async () => {
    const { HOUSE_AREAS } = await import('../src/lib/catalog');
    expect(HOUSE_AREAS.some((a) => a.village)).toBe(false);
    expect(HOUSE_AREAS.length).toBe(9);
  });
});
