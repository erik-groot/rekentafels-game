import { describe, expect, it } from 'vitest';
import { emptySave, parseSave, isSaveFile } from '../src/lib/save';

describe('parseSave', () => {
  it('zet Omgekeerd terug in een bestand met vier stappen (versie 4)', () => {
    const v4 = parseSave({ v: 4, steps: { '4': [3, 2, 3, 2] } })!;
    expect(v4.steps).toEqual({ '4': [3, 2, 0, 3, 0, 2] });
    expect(v4.v).toBe(3);
    // Daarna wordt het niet nog eens omgezet.
    expect(parseSave(JSON.parse(JSON.stringify(v4)))!.steps).toEqual(v4.steps);
    // Bestanden met vijf stappen (tot dec 2026) krijgen Slim rekenen erbij, zonder sterren.
    const five = parseSave({ v: 3, steps: { '6': [2, 1, 1, 1, 3] } })!;
    expect(five.steps).toEqual({ '6': [2, 1, 0, 1, 1, 3] });
    // Met zes stappen blijft het zoals het is.
    expect(parseSave(JSON.parse(JSON.stringify(five)))!.steps).toEqual(five.steps);
  });
  it('vult ontbrekende velden aan en negeert rommel', () => {
    const s = parseSave({ coins: 12, bestStars: { '3': 2, '11': 3, x: 1, '4': 9 }, hearts: -5 });
    expect(s).toMatchObject({ coins: 12, hearts: 0, steps: { '3': [1, 1, 0, 2, 0, 0] }, sound: true, v: 3 });
    expect(Object.keys(s!.steps)).toEqual(['3']);
  });
  it('leest voortgang, sommen en instellingen en negeert rommel', () => {
    const s = parseSave({
      areas: ['woonkamer'],
      steps: { '7': [3, 2, 9, 'x'], '12': [1] },
      diplomas: [7, 7, 11],
      facts: { '3x7': { box: 9, last: 5, ms: 2000 }, '0x3': { box: 1 } },
      settings: { order: [1, 2, 3], hidden: [9, 9, 'x'], houseName: '  ', music: true },
      pending: ['owl', 'draak'],
      animals: [{ id: 'a1', species: 'kitten', name: 'Mimi', area: 'woonkamer', love: 7 }],
    })!;
    expect(s.steps).toEqual({ '7': [3, 2, 0, 3, 0, 0] });
    expect(s.diplomas).toEqual([7]);
    // Oude sommen: één dag goed als hij al eens goed was.
    expect(s.facts).toEqual({ '3x7': { box: 4, last: 5, ms: 2000, days: 1, lastDay: '1970-01-01' } });
    expect(s.settings.order).toHaveLength(10);
    expect(s.settings).toMatchObject({ hidden: [9], houseName: 'Het Dierenhuis', music: true });
    // Oud uiltje blijft; het nieuwe diplomadier van tafel 7 komt er alsnog bij.
    expect(s.pending).toEqual(['owl', 'wizard-owl']);
    expect(s.animals[0]).toMatchObject({ love: 7, lovedToday: 0 });
    expect(s.onboarded).toBe(false);
  });
  it('geeft oude saves met diploma\'s alsnog de nieuwe beloningen, maar maar één keer', () => {
    const old = {
      areas: ['woonkamer'],
      diplomas: [1, 2, 3],
      coins: 40,
      animals: [
        { id: 'a1', species: 'kitten', name: 'Mimi', area: 'woonkamer' },
        { id: 'a2', species: 'hedgehog', name: 'Prikkie', area: 'woonkamer' },
        { id: 'a3', species: 'rainbow-bunny', name: 'Regenboog', area: 'woonkamer' },
      ],
    };
    const s = parseSave(old)!;
    expect(s.pending).toEqual(['princess-kitten', 'pirate-puppy']);
    expect(s.areas).toContain('regenbooghuis');
    expect(s.placed.regenbooghuis).toEqual([{ id: 'cadeau', item: 'wolkenbed', x: 1200, y: 770 }]);
    expect(s.decor.wolkenbed).toBe(1);
    expect(s.coins).toBe(40);
    const again = parseSave(JSON.parse(JSON.stringify(s)))!;
    expect(again.pending).toEqual(s.pending);
    expect(again.decor.wolkenbed).toBe(1);
    expect(again.areas.filter((a) => a === 'regenbooghuis')).toHaveLength(1);
  });
  it('leest bliksemdiploma\'s, oefendagen per som en rondes per dag', () => {
    const log: Record<string, unknown> = { '2026-12-18': 3, '2026-12-19': 2, gisteren: 4, '2026-12-17': -1 };
    for (let d = 1; d <= 95; d++) log[`2026-0${1 + Math.floor(d / 31)}-${String((d % 28) + 1).padStart(2, '0')}`] = 1;
    const s = parseSave({
      diplomas: [3, 4],
      bolts: [3, 5, 'x'],
      facts: { '6x7': { box: 3, last: 9, ms: 3000, days: 4, lastDay: '2026-12-18' }, '2x7': { box: 0, last: 0, ms: 0 } },
      log,
    })!;
    expect(s.bolts).toEqual([3]);
    expect(s.facts['6x7']).toEqual({ box: 3, last: 9, ms: 3000, days: 4, lastDay: '2026-12-18' });
    expect(s.facts['2x7']).toEqual({ box: 0, last: 0, ms: 0, days: 0, lastDay: '' });
    expect(s.log['2026-12-18']).toBe(3);
    expect(s.log['2026-12-19']).toBe(2);
    expect(s.log.gisteren).toBeUndefined();
    expect(s.log['2026-12-17']).toBeUndefined();
    expect(Object.keys(s.log).length).toBeLessThanOrEqual(90);
    expect(emptySave()).toMatchObject({ bolts: [], log: {} });
  });
  it('geeft null bij geen object', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave('hoi')).toBeNull();
  });
  it('geeft een oud bestand (v1) het starthuis, met behoud van muntjes', () => {
    const s = parseSave({ v: 1, coins: 25, rounds: 3, bestStars: { '4': 2 } })!;
    expect(s.coins).toBe(25);
    expect(s.areas).toEqual(['woonkamer']);
    expect(s.animals).toHaveLength(1);
    expect(s.placed.woonkamer?.map((p) => p.item)).toEqual(['mand', 'plant']);
  });
  it('gooit onbekende verblijven, dieren en spullen weg', () => {
    const s = parseSave({
      areas: ['woonkamer', 'kelder'],
      animals: [
        { id: 'a', species: 'draak', name: 'X', area: 'woonkamer' },
        { id: 'b', species: 'bunny', name: 'Hop', area: 'tuin' },
        { id: 'c', species: 'kitten', name: 'Mimi', area: 'woonkamer' },
      ],
      decor: { bank: 1, raket: 3 },
      placed: { woonkamer: { f1: 'bank', f2: 'bank' } },
    })!;
    expect(s.areas).toEqual(['woonkamer']);
    expect(s.animals.map((a) => a.id)).toEqual(['c']);
    expect(s.decor).toEqual({ bank: 1 });
    // één bank kan maar op één plek staan
    expect(s.placed.woonkamer?.map((p) => p.item)).toEqual(['bank']);
  });
  it('zet spullen van de oude vaste plekken op dezelfde plek neer', () => {
    const s = parseSave({
      areas: ['woonkamer', 'tuin'],
      decor: { klok: 1, bank: 1, hok: 1, plant: 1 },
      placed: { woonkamer: { w2: 'klok', f1: 'bank', o1: 'plant' }, tuin: { o2: 'hok' } },
    })!;
    expect(s.placed.woonkamer).toEqual([
      { id: 'w2', item: 'klok', x: 1260, y: 300 },
      { id: 'f1', item: 'bank', x: 400, y: 770 },
    ]);
    expect(s.placed.tuin).toEqual([{ id: 'o2', item: 'hok', x: 1220, y: 720 }]);
  });
  it('houdt vrije plekken vast en zet rare plekken recht', () => {
    const s = parseSave({
      areas: ['woonkamer', 'tuin'],
      decor: { klok: 1, bank: 2, hok: 1 },
      placed: {
        woonkamer: [
          { id: 'a', item: 'klok', x: 900, y: 5000 },
          { id: 'a', item: 'bank', x: 321, y: 800, flip: true },
          { id: 'c', item: 'bank', x: 'links', y: 800 },
        ],
        // een hok hoort buiten, niet in de woonkamer
        tuin: [{ id: 'h', item: 'hok', x: 700, y: 900 }],
      },
    })!;
    expect(s.placed.woonkamer).toEqual([
      { id: 'a', item: 'klok', x: 900, y: 540 },
      { id: 'a+', item: 'bank', x: 321, y: 800, flip: true },
    ]);
    expect(s.placed.tuin).toEqual([{ id: 'h', item: 'hok', x: 700, y: 900 }]);
  });
});

describe('isSaveFile', () => {
  it('weigert elk ander JSON-bestand', () => {
    for (const x of [null, [], 'hoi', {}, { name: 'pakket', version: '1.0.0' }, { updatedAt: 1, coins: 2 }, { ...emptySave(), v: 9 }, { ...emptySave(), coins: '5' }])
      expect(isSaveFile(x)).toBe(false);
  });
  it('herkent back-ups van alle versies', () => {
    expect(isSaveFile(emptySave())).toBe(true);
    expect(isSaveFile({ v: 1, updatedAt: 5, coins: 25, hearts: 0, rounds: 3, bestStars: {}, sound: true })).toBe(true);
    expect(isSaveFile({ v: 2, updatedAt: 5, coins: 25, areas: ['woonkamer'], animals: [] })).toBe(true);
    expect(isSaveFile({ v: 4, updatedAt: 5, coins: 25, steps: { '4': [3, 2, 1, 0] } })).toBe(true);
  });
});

describe('verhuizen uit het dorp (dec 2026)', () => {
  const animal = (id: string, species: string, area: string) => ({ id, species, name: id, area, love: 4 });
  it('verhuist dieren uit dorpsgebouwen naar een vrij plekje thuis', () => {
    const s = parseSave({
      areas: ['woonkamer', 'tuin', 'bakkerij'],
      animals: [animal('a', 'kitten', 'woonkamer'), animal('b', 'puppy', 'bakkerij'), animal('c', 'duckling', 'bakkerij')],
    })!;
    expect(s.animals.map((a) => a.area)).toEqual(['woonkamer', 'woonkamer', 'woonkamer']);
    expect(s.animals[1]).toMatchObject({ name: 'b', love: 4 });
  });
  it('geeft het erf gratis aan dieren van de boerderij', () => {
    const s = parseSave({ areas: ['woonkamer', 'boerderij'], animals: [animal('a', 'goat', 'boerderij'), animal('b', 'calf', 'boerderij')] })!;
    expect(s.areas).toContain('erf');
    expect(s.animals.map((a) => a.area)).toEqual(['erf', 'erf']);
  });
  it('geeft een gratis uitbouw als alles vol is', () => {
    const s = parseSave({
      areas: ['woonkamer', 'school'],
      animals: [
        animal('a', 'kitten', 'woonkamer'),
        animal('b', 'kitten', 'woonkamer'),
        animal('c', 'kitten', 'woonkamer'),
        animal('d', 'owl', 'school'),
        animal('e', 'fox', 'school'),
      ],
    })!;
    expect(s.upgraded).toEqual(['woonkamer']);
    expect(s.animals.every((a) => a.area === 'woonkamer')).toBe(true);
  });
  it('laat een dier logeren als het echt niet past, en raakt niemand kwijt', () => {
    const many = Array.from({ length: 9 }, (_, i) => animal(`a${i}`, 'kitten', i < 3 ? 'woonkamer' : 'kapper'));
    const s = parseSave({ areas: ['woonkamer', 'kapper'], animals: many })!;
    expect(s.animals).toHaveLength(9);
    expect(s.animals.filter((a) => a.area === 'woonkamer')).toHaveLength(5);
    expect(s.animals.filter((a) => a.area === 'kapper')).toHaveLength(4);
  });
});

describe('het dorp in het spelbestand', () => {
  it('leest mandje, accessoires en dierenspullen, en negeert rommel', () => {
    const s = parseSave({
      areas: ['woonkamer'],
      animals: [
        {
          id: 'a1', species: 'kitten', name: 'Mimi', area: 'woonkamer',
          wear: { head: 'strik-roze', neck: 'strik-blauw', face: 'raket' },
          tricks: ['zwaaien', 'vliegen'], found: ['ijs', 'taart'], stickers: ['dapper'], weight: 6, medals: { goud: 2 },
        },
      ],
      basket: [
        { kind: 'ijs', cone: 'bakje', scoops: ['munt', 'kaas', 'aardbei', 'banaan', 'bosbes'], topping: 'kersje' },
        { kind: 'koek', shape: 'botje', icing: 'paars', n: 4 },
        { kind: 'oogst', what: 'appel', n: 0 },
        { kind: 'pizza' },
      ],
      companions: ['a1', 'a9'],
      accessories: ['strik-roze', 'koksmuts', 'raket'],
      stamps: ['ijs', 'nep'],
      upgraded: ['woonkamer', 'tuin', 'bakkerij'],
    })!;
    expect(s.animals[0]).toMatchObject({ wear: { head: 'strik-roze' }, tricks: ['zwaaien'], found: ['ijs'], stickers: ['dapper'], weight: 6, medals: { goud: 2, zilver: 0 } });
    expect(s.basket).toEqual([
      { kind: 'ijs', cone: 'bakje', scoops: ['munt', 'aardbei', 'banaan'], topping: 'kersje' },
      { kind: 'koek', shape: 'botje', icing: 'wit', n: 4 },
    ]);
    expect(s.companions).toEqual(['a1']);
    expect(s.accessories).toEqual(['strik-roze']);
    expect(s.stamps).toEqual(['ijs']);
    expect(s.upgraded).toEqual(['woonkamer']);
  });
  it('een nieuw spel heeft een leeg mandje', () => {
    const s = parseSave({})!;
    expect(s).toMatchObject({ basket: [], companions: [], accessories: [], stamps: [], upgraded: [] });
  });
});
