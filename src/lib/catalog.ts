// Alles wat je in het spel kunt hebben: verblijven, dieren en inrichting.
// Coördinaten van plekken (slots) zijn in de scène van 1600 × 1000.

export type Species =
  | 'kitten'
  | 'puppy'
  | 'bunny'
  | 'duckling'
  | 'lamb'
  | 'squirrel'
  | 'glider'
  | 'joey'
  | 'koala'
  // alleen te verdienen met een diploma of een mix
  | 'hedgehog'
  | 'fox'
  | 'penguin'
  | 'fawn'
  | 'piglet'
  | 'otter'
  | 'owl'
  | 'panda'
  | 'elephant'
  | 'polarbear'
  | 'unicorn'
  | 'dragon';
export type AreaId = 'woonkamer' | 'keuken' | 'slaapkamer' | 'speelkamer' | 'tuin' | 'weide' | 'vijver' | 'bos' | 'australie';
export type Place = 'wall' | 'floor' | 'outdoor';
export type DecorId =
  | 'bank'
  | 'mand'
  | 'krabpaal'
  | 'plant'
  | 'speelkist'
  | 'lamp'
  | 'bal'
  | 'schilderij'
  | 'plank'
  | 'klok'
  | 'hok'
  | 'boomstam'
  | 'eucalyptus'
  | 'hooi'
  | 'bloemen'
  | 'bankje'
  | 'voerbak';

export interface SpeciesDef {
  id: Species;
  label: string;
  price: number;
  /** 'binnen' = elke kamer in het huis; 'overal' = elk verblijf; anders één buitenverblijf. */
  home: 'binnen' | 'overal' | 'tuin' | 'weide' | 'vijver' | 'bos' | 'australie';
  /** Niet te koop: verdien je met een tafeldiploma of een mix. */
  exclusive?: 'diploma' | 'mix';
  /** Breedte in de scène (1600 × 1000). */
  width: number;
  names: string[];
}

export const SPECIES: SpeciesDef[] = [
  { id: 'kitten', label: 'Kitten', price: 40, home: 'binnen', width: 250, names: ['Mimi', 'Saartje', 'Tijger', 'Minoes', 'Pip'] },
  { id: 'puppy', label: 'Puppy', price: 50, home: 'binnen', width: 270, names: ['Bobbie', 'Max', 'Lotje', 'Snuf', 'Fien'] },
  { id: 'bunny', label: 'Konijntje', price: 35, home: 'tuin', width: 230, names: ['Pluis', 'Hop', 'Wolkje', 'Flappie', 'Toet'] },
  { id: 'duckling', label: 'Eendje', price: 30, home: 'vijver', width: 200, names: ['Kwak', 'Dotje', 'Pien', 'Flap', 'Sopje'] },
  { id: 'lamb', label: 'Lammetje', price: 60, home: 'weide', width: 290, names: ['Wolly', 'Bella', 'Krul', 'Sneeuw', 'Mats'] },
  { id: 'squirrel', label: 'Eekhoorn', price: 45, home: 'bos', width: 220, names: ['Nootje', 'Rakker', 'Pinda', 'Hazel', 'Eikel'] },
  { id: 'glider', label: 'Suikereekhoorn', price: 70, home: 'bos', width: 210, names: ['Suiker', 'Snoepje', 'Zoefje', 'Glimmer', 'Mochi'] },
  { id: 'joey', label: 'Kangoeroe', price: 80, home: 'australie', width: 260, names: ['Joey', 'Skippy', 'Roo', 'Kira', 'Hopper'] },
  { id: 'koala', label: 'Koala', price: 90, home: 'australie', width: 250, names: ['Kobi', 'Mila', 'Koko', 'Eucy', 'Bluey'] },
  // Diplomadieren (één per tafel) en mixdieren
  { id: 'hedgehog', label: 'Egeltje', price: 0, home: 'overal', exclusive: 'diploma', width: 210, names: ['Prikkie', 'Stekel', 'Bolletje'] },
  { id: 'fox', label: 'Vosje', price: 0, home: 'overal', exclusive: 'diploma', width: 240, names: ['Vos', 'Roosje', 'Sly'] },
  { id: 'penguin', label: 'Pinguïn', price: 0, home: 'overal', exclusive: 'diploma', width: 200, names: ['Pingo', 'Tux', 'IJsje'] },
  { id: 'fawn', label: 'Hertje', price: 0, home: 'overal', exclusive: 'diploma', width: 250, names: ['Bambi', 'Stip', 'Hazel'] },
  { id: 'piglet', label: 'Biggetje', price: 0, home: 'overal', exclusive: 'diploma', width: 240, names: ['Knorrie', 'Roze', 'Babe'] },
  { id: 'otter', label: 'Otter', price: 0, home: 'overal', exclusive: 'diploma', width: 230, names: ['Otto', 'Plons', 'Snorrie'] },
  { id: 'owl', label: 'Uiltje', price: 0, home: 'overal', exclusive: 'diploma', width: 200, names: ['Oehoe', 'Wijsneus', 'Veertje'] },
  { id: 'panda', label: 'Pandaatje', price: 0, home: 'overal', exclusive: 'diploma', width: 250, names: ['Bao', 'Mei', 'Bamboe'] },
  { id: 'elephant', label: 'Olifantje', price: 0, home: 'overal', exclusive: 'diploma', width: 280, names: ['Olly', 'Trompet', 'Dombo'] },
  { id: 'polarbear', label: 'IJsbeertje', price: 0, home: 'overal', exclusive: 'diploma', width: 260, names: ['Sneeuwvlok', 'Knut', 'Poolster'] },
  { id: 'unicorn', label: 'Eenhoorntje', price: 0, home: 'overal', exclusive: 'mix', width: 270, names: ['Sterretje', 'Regenboog', 'Glitter'] },
  { id: 'dragon', label: 'Draakje', price: 0, home: 'overal', exclusive: 'mix', width: 250, names: ['Vonkje', 'Smaug', 'Drakie'] },
];

/** Welk dier je krijgt bij het diploma van een tafel. */
export const DIPLOMA_ANIMAL: Record<number, Species> = {
  1: 'hedgehog',
  2: 'fox',
  3: 'penguin',
  4: 'fawn',
  5: 'piglet',
  6: 'otter',
  7: 'owl',
  8: 'panda',
  9: 'elephant',
  10: 'polarbear',
};
/** Welk dier je krijgt bij de eerste ster van een mix. */
export const MIX_ANIMAL: Record<string, Species> = { groot: 'unicorn', meester: 'dragon' };

export interface Slot {
  id: string;
  place: Place;
  /** midden (x) en onderkant (y) van het voorwerp; bij muurplekken: het midden. */
  x: number;
  y: number;
  maxW: number;
}

export interface Spot {
  cx: number;
  feet: number;
}

export type Theme = 'sage' | 'cream-tiles' | 'dusty-blue' | 'mustard' | 'garden' | 'meadow' | 'pond' | 'forest' | 'outback';

export interface AreaDef {
  id: AreaId;
  name: string;
  /** Lidwoord voor in zinnen ("de Tuin", "het Bos", "Australië"). Standaard "de". */
  article?: 'de' | 'het' | '';
  kind: 'indoor' | 'outdoor';
  price: number;
  theme: Theme;
  slots: Slot[];
  spots: Spot[];
  /** Plek in het huisoverzicht (scène 3060 × 1000). */
  box: { x: number; y: number; w: number; h: number };
}

const INDOOR_SLOTS: Slot[] = [
  { id: 'w1', place: 'wall', x: 340, y: 300, maxW: 330 },
  { id: 'w2', place: 'wall', x: 1260, y: 300, maxW: 330 },
  { id: 'f1', place: 'floor', x: 400, y: 770, maxW: 560 },
  { id: 'f2', place: 'floor', x: 1200, y: 770, maxW: 560 },
  { id: 'f3', place: 'floor', x: 800, y: 950, maxW: 360 },
];
const INDOOR_SPOTS: Spot[] = [
  { cx: 700, feet: 820 },
  { cx: 1020, feet: 870 },
  { cx: 500, feet: 920 },
];
const OUTDOOR_SLOTS: Slot[] = [
  { id: 'o1', place: 'outdoor', x: 390, y: 720, maxW: 500 },
  { id: 'o2', place: 'outdoor', x: 1220, y: 720, maxW: 500 },
  { id: 'o3', place: 'outdoor', x: 800, y: 950, maxW: 400 },
];
const OUTDOOR_SPOTS: Spot[] = [
  { cx: 760, feet: 770 },
  { cx: 1060, feet: 880 },
  { cx: 500, feet: 890 },
];

// Huis: twee verdiepingen met elk twee kamers (400 × 250); buiten links en rechts.
export const AREAS: AreaDef[] = [
  { id: 'woonkamer', name: 'Woonkamer', kind: 'indoor', price: 0, theme: 'sage', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, box: { x: 890, y: 600, w: 400, h: 250 } },
  { id: 'tuin', name: 'Tuin', kind: 'outdoor', price: 60, theme: 'garden', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, box: { x: 450, y: 730, w: 400, h: 143 } },
  { id: 'keuken', name: 'Keuken', kind: 'indoor', price: 80, theme: 'cream-tiles', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, box: { x: 1310, y: 600, w: 400, h: 250 } },
  { id: 'slaapkamer', name: 'Slaapkamer', kind: 'indoor', price: 100, theme: 'dusty-blue', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, box: { x: 890, y: 330, w: 400, h: 250 } },
  { id: 'weide', name: 'Weide', kind: 'outdoor', price: 120, theme: 'meadow', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, box: { x: 30, y: 730, w: 400, h: 143 } },
  { id: 'speelkamer', name: 'Speelkamer', kind: 'indoor', price: 150, theme: 'mustard', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, box: { x: 1310, y: 330, w: 400, h: 250 } },
  {
    id: 'vijver',
    name: 'Vijver',
    kind: 'outdoor',
    price: 150,
    theme: 'pond',
    slots: [
      { id: 'o1', place: 'outdoor', x: 290, y: 760, maxW: 380 },
      { id: 'o2', place: 'outdoor', x: 1320, y: 760, maxW: 380 },
      { id: 'o3', place: 'outdoor', x: 800, y: 960, maxW: 400 },
    ],
    spots: [
      { cx: 700, feet: 700 },
      { cx: 960, feet: 740 },
      { cx: 540, feet: 770 },
    ],
    box: { x: 1770, y: 730, w: 400, h: 143 },
  },
  { id: 'bos', name: 'Bos', article: 'het', kind: 'outdoor', price: 140, theme: 'forest', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, box: { x: 2200, y: 730, w: 400, h: 143 } },
  { id: 'australie', name: 'Australië', article: '', kind: 'outdoor', price: 200, theme: 'outback', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, box: { x: 2630, y: 730, w: 400, h: 143 } },
];

export interface DecorDef {
  id: DecorId;
  name: string;
  price: number;
  place: Place;
  /** Natuurlijke maat in de scène. */
  w: number;
  h: number;
}

export const DECOR: DecorDef[] = [
  { id: 'mand', name: 'Dierenmand', price: 20, place: 'floor', w: 340, h: 150 },
  { id: 'plant', name: 'Kamerplant', price: 15, place: 'floor', w: 190, h: 330 },
  { id: 'bal', name: 'Speelbal', price: 5, place: 'floor', w: 110, h: 110 },
  { id: 'lamp', name: 'Staande lamp', price: 20, place: 'floor', w: 170, h: 470 },
  { id: 'speelkist', name: 'Speelgoedkist', price: 25, place: 'floor', w: 300, h: 210 },
  { id: 'krabpaal', name: 'Krabpaal', price: 35, place: 'floor', w: 260, h: 460 },
  { id: 'bank', name: 'Bank', price: 45, place: 'floor', w: 520, h: 290 },
  { id: 'klok', name: 'Klok', price: 10, place: 'wall', w: 150, h: 150 },
  { id: 'schilderij', name: 'Schilderij', price: 15, place: 'wall', w: 250, h: 200 },
  { id: 'plank', name: 'Boekenplank', price: 20, place: 'wall', w: 300, h: 170 },
  { id: 'voerbak', name: 'Voerbak', price: 10, place: 'outdoor', w: 260, h: 130 },
  { id: 'hooi', name: 'Hooibaal', price: 10, place: 'outdoor', w: 270, h: 170 },
  { id: 'bloemen', name: 'Bloembak', price: 15, place: 'outdoor', w: 300, h: 180 },
  { id: 'bankje', name: 'Tuinbankje', price: 25, place: 'outdoor', w: 380, h: 220 },
  { id: 'hok', name: 'Konijnenhok', price: 45, place: 'outdoor', w: 440, h: 360 },
  { id: 'boomstam', name: 'Holle boomstam', price: 20, place: 'outdoor', w: 360, h: 160 },
  { id: 'eucalyptus', name: 'Eucalyptusboompje', price: 30, place: 'outdoor', w: 300, h: 440 },
];

export const speciesDef = (id: Species) => SPECIES.find((s) => s.id === id)!;
export const areaDef = (id: AreaId) => AREAS.find((a) => a.id === id)!;
export const decorDef = (id: DecorId) => DECOR.find((d) => d.id === id)!;

export function fitsSlot(item: DecorDef, slot: Slot): boolean {
  return item.place === slot.place && item.w <= slot.maxW;
}

/** Naam met lidwoord, bv. "de Tuin", "het Bos" of "Australië". */
export function theName(id: AreaId, capital = false): string {
  const a = areaDef(id);
  const art = a.article ?? 'de';
  if (!art) return a.name;
  return `${capital ? art[0].toUpperCase() + art.slice(1) : art} ${a.name}`;
}

/** Welke dieren kunnen in dit verblijf wonen? */
export function residentsOf(area: AreaDef): SpeciesDef[] {
  return SPECIES.filter((s) => !s.exclusive && (s.home === 'binnen' ? area.kind === 'indoor' : s.home === area.id));
}

/** In welke verblijven kan dit dier wonen? */
export function homesFor(species: Species): AreaId[] {
  const home = speciesDef(species).home;
  if (home === 'overal') return AREAS.map((a) => a.id);
  return home === 'binnen' ? AREAS.filter((a) => a.kind === 'indoor').map((a) => a.id) : [home];
}
