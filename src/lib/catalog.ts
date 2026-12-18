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
  | 'hamster'
  | 'chick'
  | 'goat'
  | 'calf'
  | 'foal'
  // vroeger diplomadieren, nu gewoon te koop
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
  // alleen te verdienen met een mix
  | 'unicorn'
  | 'dragon'
  // alleen te verdienen met een tafeldiploma: bijzondere varianten
  | 'rainbow-bunny'
  | 'princess-kitten'
  | 'pirate-puppy'
  | 'fairy-fawn'
  | 'hero-piglet'
  | 'astro-penguin'
  | 'wizard-owl'
  | 'golden-lamb'
  | 'party-elephant'
  | 'snow-polarbear';

/** Kostuums en accessoires voor de bijzondere diplomadieren. */
export type Outfit = 'crown' | 'ice-crown' | 'pirate' | 'wizard' | 'party' | 'flowers' | 'helmet' | 'cape' | 'wings' | 'bow' | 'mask';
/** Effect over het hele dier: regenboogkleuren, goud of glinsters. */
export type Effect = 'rainbow' | 'gold' | 'sparkle' | 'snow';
export type AreaId =
  | 'woonkamer'
  | 'keuken'
  | 'slaapkamer'
  | 'speelkamer'
  | 'tuin'
  | 'weide'
  | 'vijver'
  | 'bos'
  | 'australie'
  // het dorp
  | 'dierenarts'
  | 'bakkerij'
  | 'speeltuin'
  | 'school'
  | 'gymzaal'
  | 'bibliotheek'
  | 'kapper'
  | 'ijssalon'
  | 'boerderij'
  // alleen te verdienen met diploma's
  | 'regenbooghuis'
  | 'sterrenwacht'
  | 'kasteel';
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
  | 'voerbak'
  // extra spullen
  | 'kussen'
  | 'knuffel'
  | 'slinger'
  | 'aquarium'
  | 'vogelhuisje'
  | 'lantaarn'
  // dorp
  | 'onderzoekstafel'
  | 'pleisterkast'
  | 'taart'
  | 'broodkast'
  | 'schoolbank'
  | 'wereldbol'
  | 'trampoline'
  | 'ballenbak'
  | 'zitzak'
  | 'boekenkast'
  | 'badkuip'
  | 'spiegel'
  | 'ijskar'
  | 'schommel'
  | 'glijbaan'
  | 'zandbak'
  | 'trog'
  | 'kruiwagen'
  // alleen te verdienen met diploma's
  | 'wolkenbed'
  | 'telescoop'
  | 'troon';

export interface SpeciesDef {
  id: Species;
  label: string;
  price: number;
  /** 'binnen' = elke kamer in het huis; 'overal' = elk verblijf; anders één buitenverblijf. */
  home: 'binnen' | 'overal' | 'tuin' | 'weide' | 'vijver' | 'bos' | 'australie' | 'boerderij';
  /** Niet te koop: verdien je met een tafeldiploma of een mix. */
  exclusive?: 'diploma' | 'mix';
  /** Bijzondere variant: tekening van dit dier, met kostuum en/of effect. */
  art?: Species;
  outfit?: Outfit[];
  /** Kleur van de cape of het kostuum. */
  tint?: string;
  effect?: Effect;
  /** Breedte in de scène (1600 × 1000). */
  width: number;
  names: string[];
}

export const SPECIES: SpeciesDef[] = [
  { id: 'kitten', label: 'Kitten', price: 55, home: 'binnen', width: 250, names: ['Mimi', 'Saartje', 'Tijger', 'Minoes', 'Pip'] },
  { id: 'puppy', label: 'Puppy', price: 70, home: 'binnen', width: 270, names: ['Bobbie', 'Max', 'Lotje', 'Snuf', 'Fien'] },
  { id: 'bunny', label: 'Konijntje', price: 50, home: 'tuin', width: 230, names: ['Pluis', 'Hop', 'Wolkje', 'Flappie', 'Toet'] },
  { id: 'duckling', label: 'Eendje', price: 45, home: 'vijver', width: 200, names: ['Kwak', 'Dotje', 'Pien', 'Flap', 'Sopje'] },
  { id: 'lamb', label: 'Lammetje', price: 85, home: 'weide', width: 290, names: ['Wolly', 'Bella', 'Krul', 'Sneeuw', 'Mats'] },
  { id: 'squirrel', label: 'Eekhoorn', price: 65, home: 'bos', width: 220, names: ['Nootje', 'Rakker', 'Pinda', 'Hazel', 'Eikel'] },
  { id: 'glider', label: 'Suikereekhoorn', price: 100, home: 'bos', width: 210, names: ['Suiker', 'Snoepje', 'Zoefje', 'Glimmer', 'Mochi'] },
  { id: 'joey', label: 'Kangoeroe', price: 110, home: 'australie', width: 260, names: ['Joey', 'Skippy', 'Roo', 'Kira', 'Hopper'] },
  { id: 'koala', label: 'Koala', price: 125, home: 'australie', width: 250, names: ['Kobi', 'Mila', 'Koko', 'Eucy', 'Bluey'] },
  { id: 'hamster', label: 'Hamster', price: 45, home: 'binnen', width: 200, names: ['Hammie', 'Pindakaas', 'Wangetje', 'Muis', 'Koekje'] },
  { id: 'chick', label: 'Kuikentje', price: 55, home: 'boerderij', width: 180, names: ['Piep', 'Geeltje', 'Tjilp', 'Donsje', 'Kuiken'] },
  { id: 'goat', label: 'Geitje', price: 100, home: 'boerderij', width: 240, names: ['Sikkie', 'Mekker', 'Heidi', 'Hupsie', 'Kaatje'] },
  { id: 'calf', label: 'Kalfje', price: 125, home: 'boerderij', width: 270, names: ['Klara', 'Boe', 'Melkie', 'Vlekje', 'Bertha'] },
  { id: 'foal', label: 'Veulen', price: 150, home: 'boerderij', width: 260, names: ['Storm', 'Pluk', 'Hazel', 'Sterre', 'Bliksem'] },
  // Vroeger diplomadieren; nu te koop, met een eigen verblijf.
  { id: 'hedgehog', label: 'Egeltje', price: 60, home: 'tuin', width: 210, names: ['Prikkie', 'Stekel', 'Bolletje', 'Speldje', 'Egbert'] },
  { id: 'fox', label: 'Vosje', price: 80, home: 'bos', width: 240, names: ['Vos', 'Roosje', 'Sly', 'Rakker', 'Vuurtje'] },
  { id: 'penguin', label: 'Pinguïn', price: 75, home: 'vijver', width: 200, names: ['Pingo', 'Tux', 'IJsje', 'Waggel', 'Pinkie'] },
  { id: 'fawn', label: 'Hertje', price: 90, home: 'bos', width: 250, names: ['Bambi', 'Stip', 'Hazel', 'Dauw', 'Lente'] },
  { id: 'piglet', label: 'Biggetje', price: 80, home: 'boerderij', width: 240, names: ['Knorrie', 'Roze', 'Babe', 'Modder', 'Snuitje'] },
  { id: 'otter', label: 'Otter', price: 90, home: 'vijver', width: 230, names: ['Otto', 'Plons', 'Snorrie', 'Spetter', 'Glibber'] },
  { id: 'owl', label: 'Uiltje', price: 85, home: 'bos', width: 200, names: ['Oehoe', 'Wijsneus', 'Veertje', 'Nachtje', 'Hoot'] },
  { id: 'panda', label: 'Pandaatje', price: 130, home: 'bos', width: 250, names: ['Bao', 'Mei', 'Bamboe', 'Ling', 'Panky'] },
  { id: 'elephant', label: 'Olifantje', price: 140, home: 'weide', width: 280, names: ['Olly', 'Trompet', 'Dombo', 'Flapoor', 'Stampie'] },
  { id: 'polarbear', label: 'IJsbeertje', price: 130, home: 'vijver', width: 260, names: ['Sneeuwvlok', 'Knut', 'Poolster', 'Wolkje', 'Frost'] },
  // Mixdieren
  { id: 'unicorn', label: 'Eenhoorntje', price: 0, home: 'overal', exclusive: 'mix', width: 270, names: ['Sterretje', 'Regenboog', 'Glitter'] },
  { id: 'dragon', label: 'Draakje', price: 0, home: 'overal', exclusive: 'mix', width: 250, names: ['Vonkje', 'Smaug', 'Drakie'] },
  // Diplomadieren: één bijzondere variant per tafel, nooit te koop.
  { id: 'rainbow-bunny', label: 'Regenboogkonijntje', price: 0, home: 'overal', exclusive: 'diploma', art: 'bunny', effect: 'rainbow', width: 230, names: ['Regenboog', 'Kleurtje', 'Glinster'] },
  { id: 'princess-kitten', label: 'Prinsessenkitten', price: 0, home: 'overal', exclusive: 'diploma', art: 'kitten', outfit: ['cape', 'crown'], tint: '#C9607A', effect: 'sparkle', width: 250, names: ['Prinses', 'Juweeltje', 'Rosalie'] },
  { id: 'pirate-puppy', label: 'Piratenpuppy', price: 0, home: 'overal', exclusive: 'diploma', art: 'puppy', outfit: ['pirate'], width: 270, names: ['Kapitein', 'Schatje', 'Haak'] },
  { id: 'fairy-fawn', label: 'Feeënhertje', price: 0, home: 'overal', exclusive: 'diploma', art: 'fawn', outfit: ['wings', 'flowers'], effect: 'sparkle', width: 250, names: ['Fee', 'Bloesem', 'Tinkel'] },
  { id: 'hero-piglet', label: 'Superbiggetje', price: 0, home: 'overal', exclusive: 'diploma', art: 'piglet', outfit: ['cape', 'mask'], tint: '#3D7DCA', width: 240, names: ['Superknor', 'Flits', 'Held'] },
  { id: 'astro-penguin', label: 'Astronautpinguïn', price: 0, home: 'overal', exclusive: 'diploma', art: 'penguin', outfit: ['helmet'], width: 200, names: ['Raket', 'Komeet', 'Maantje'] },
  { id: 'wizard-owl', label: 'Tovenaarsuiltje', price: 0, home: 'overal', exclusive: 'diploma', art: 'owl', outfit: ['cape', 'wizard'], tint: '#5B4A9E', effect: 'sparkle', width: 200, names: ['Merlijn', 'Toverveer', 'Abra'] },
  { id: 'golden-lamb', label: 'Gouden lammetje', price: 0, home: 'overal', exclusive: 'diploma', art: 'lamb', effect: 'gold', outfit: ['bow'], tint: '#C9607A', width: 290, names: ['Goudje', 'Schat', 'Zonnetje'] },
  { id: 'party-elephant', label: 'Feestolifantje', price: 0, home: 'overal', exclusive: 'diploma', art: 'elephant', outfit: ['party', 'bow'], tint: '#E07A5F', width: 280, names: ['Feestje', 'Confetti', 'Toeter'] },
  { id: 'snow-polarbear', label: 'Sneeuwkoninkje', price: 0, home: 'overal', exclusive: 'diploma', art: 'polarbear', outfit: ['cape', 'ice-crown'], tint: '#7FB6D9', effect: 'snow', width: 260, names: ['Vorst', 'Kristal', 'IJskoning'] },
];

/** Welk dier je krijgt bij het diploma van een tafel. */
export const DIPLOMA_ANIMAL: Record<number, Species> = {
  1: 'rainbow-bunny',
  2: 'princess-kitten',
  3: 'pirate-puppy',
  4: 'fairy-fawn',
  5: 'hero-piglet',
  6: 'astro-penguin',
  7: 'wizard-owl',
  8: 'golden-lamb',
  9: 'party-elephant',
  10: 'snow-polarbear',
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

export type Theme =
  | 'sage'
  | 'cream-tiles'
  | 'dusty-blue'
  | 'mustard'
  | 'garden'
  | 'meadow'
  | 'pond'
  | 'forest'
  | 'outback'
  // dorp
  | 'vet'
  | 'bakery'
  | 'school'
  | 'gym'
  | 'library'
  | 'salon'
  | 'icecream'
  | 'playground'
  | 'farm'
  | 'rainbow'
  | 'stars'
  | 'castle';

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
  /** Plek in het huisoverzicht (scène 3060 × 1000) of, in het dorp, het kavel (scène 3600 × 1000). */
  box: { x: number; y: number; w: number; h: number };
  /** Staat in het dorp in plaats van bij het huis. Elk dier mag hier wonen. */
  village?: boolean;
  /** Kleuren van de gevel in het dorp. */
  facade?: { wall: string; roof: string; trim: string };
  /** Niet te koop: krijg je vanzelf bij zoveel tafeldiploma's. */
  diplomas?: number;
  /** Cadeau bij een diplomagebouw: dit voorwerp staat er meteen op deze plek. */
  gift?: { slot: string; item: DecorId };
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
  // Het dorp: gebouwen langs de straat (kavels in een scène van 3600 × 1000, grond op y = 800).
  { id: 'dierenarts', name: 'Dierenarts', kind: 'indoor', price: 250, theme: 'vet', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#F4F1EA', roof: '#81B29A', trim: '#4E7563' }, box: { x: 140, y: 800, w: 340, h: 380 } },
  { id: 'bakkerij', name: 'Bakkerij', kind: 'indoor', price: 300, theme: 'bakery', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#F2CC8F', roof: '#B5604B', trim: '#8C4F3A' }, box: { x: 530, y: 800, w: 320, h: 340 } },
  { id: 'speeltuin', name: 'Speeltuin', kind: 'outdoor', price: 300, theme: 'playground', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, village: true, box: { x: 900, y: 800, w: 400, h: 200 } },
  { id: 'school', name: 'School', kind: 'indoor', price: 350, theme: 'school', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#C9705A', roof: '#5B6B7F', trim: '#F4ECDD' }, box: { x: 1350, y: 800, w: 400, h: 440 } },
  { id: 'gymzaal', name: 'Gymzaal', kind: 'indoor', price: 400, theme: 'gym', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#AFC2D4', roof: '#3D5A80', trim: '#26394F' }, box: { x: 1800, y: 800, w: 380, h: 340 } },
  { id: 'bibliotheek', name: 'Bibliotheek', kind: 'indoor', price: 450, theme: 'library', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#9C6B8E', roof: '#5E3F57', trim: '#F4ECDD' }, box: { x: 2230, y: 800, w: 340, h: 400 } },
  { id: 'kapper', name: 'Dierenkapper', kind: 'indoor', price: 500, theme: 'salon', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#F4C9D0', roof: '#C9607A', trim: '#8E3F54' }, box: { x: 2620, y: 800, w: 300, h: 330 } },
  { id: 'ijssalon', name: 'IJssalon', kind: 'indoor', price: 550, theme: 'icecream', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#CDE7DD', roof: '#E07A5F', trim: '#9C4D3B' }, box: { x: 2970, y: 800, w: 300, h: 320 } },
  { id: 'boerderij', name: 'Boerderij', kind: 'outdoor', price: 600, theme: 'farm', slots: OUTDOOR_SLOTS, spots: OUTDOOR_SPOTS, village: true, box: { x: 3320, y: 800, w: 440, h: 200 } },
  // Diplomaplein: bijzondere gebouwen die je niet kunt kopen, alleen verdienen met diploma's.
  { id: 'regenbooghuis', name: 'Regenbooghuis', article: 'het', kind: 'indoor', price: 0, diplomas: 3, gift: { slot: 'f2', item: 'wolkenbed' }, theme: 'rainbow', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#FBEFF6', roof: '#B5A0D4', trim: '#7A64A8' }, box: { x: 3960, y: 800, w: 340, h: 380 } },
  { id: 'sterrenwacht', name: 'Sterrenwacht', kind: 'indoor', price: 0, diplomas: 6, gift: { slot: 'f2', item: 'telescoop' }, theme: 'stars', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#3D4F7A', roof: '#C9D3E6', trim: '#F2C14E' }, box: { x: 4350, y: 800, w: 320, h: 360 } },
  { id: 'kasteel', name: 'Kasteel', article: 'het', kind: 'indoor', price: 0, diplomas: 10, gift: { slot: 'f2', item: 'troon' }, theme: 'castle', slots: INDOOR_SLOTS, spots: INDOOR_SPOTS, village: true, facade: { wall: '#D8CFC4', roof: '#C9485A', trim: '#8A7F74' }, box: { x: 4730, y: 800, w: 420, h: 440 } },
];

/** Gebouwen die je met diploma's verdient, van weinig naar veel. */
export const DIPLOMA_AREAS = AREAS.filter((a) => a.diplomas).sort((a, b) => a.diplomas! - b.diplomas!);

export const HOUSE_AREAS = AREAS.filter((a) => !a.village);
export const VILLAGE_AREAS = AREAS.filter((a) => a.village);

export interface DecorDef {
  id: DecorId;
  name: string;
  price: number;
  place: Place;
  /** Natuurlijke maat in de scène. */
  w: number;
  h: number;
  /** Hoort bij een gebouw in het dorp (staat in de winkel onder "Dorp"). */
  village?: boolean;
  /** Niet te koop: cadeau bij een diplomagebouw. */
  exclusive?: boolean;
}

export const DECOR: DecorDef[] = [
  { id: 'mand', name: 'Dierenmand', price: 50, place: 'floor', w: 340, h: 150 },
  { id: 'plant', name: 'Kamerplant', price: 40, place: 'floor', w: 190, h: 330 },
  { id: 'bal', name: 'Speelbal', price: 15, place: 'floor', w: 110, h: 110 },
  { id: 'lamp', name: 'Staande lamp', price: 50, place: 'floor', w: 170, h: 470 },
  { id: 'speelkist', name: 'Speelgoedkist', price: 60, place: 'floor', w: 300, h: 210 },
  { id: 'krabpaal', name: 'Krabpaal', price: 80, place: 'floor', w: 260, h: 460 },
  { id: 'bank', name: 'Bank', price: 100, place: 'floor', w: 520, h: 290 },
  { id: 'klok', name: 'Klok', price: 25, place: 'wall', w: 150, h: 150 },
  { id: 'schilderij', name: 'Schilderij', price: 40, place: 'wall', w: 250, h: 200 },
  { id: 'plank', name: 'Boekenplank', price: 50, place: 'wall', w: 300, h: 170 },
  { id: 'voerbak', name: 'Voerbak', price: 25, place: 'outdoor', w: 260, h: 130 },
  { id: 'hooi', name: 'Hooibaal', price: 25, place: 'outdoor', w: 270, h: 170 },
  { id: 'bloemen', name: 'Bloembak', price: 40, place: 'outdoor', w: 300, h: 180 },
  { id: 'bankje', name: 'Tuinbankje', price: 60, place: 'outdoor', w: 380, h: 220 },
  { id: 'hok', name: 'Konijnenhok', price: 100, place: 'outdoor', w: 440, h: 360 },
  { id: 'boomstam', name: 'Holle boomstam', price: 50, place: 'outdoor', w: 360, h: 160 },
  { id: 'eucalyptus', name: 'Eucalyptusboompje', price: 70, place: 'outdoor', w: 300, h: 440 },
  { id: 'kussen', name: 'Grote kussens', price: 40, place: 'floor', w: 320, h: 140 },
  { id: 'knuffel', name: 'Knuffelbeer', price: 50, place: 'floor', w: 200, h: 220 },
  { id: 'slinger', name: 'Vlaggetjes', price: 25, place: 'wall', w: 320, h: 120 },
  { id: 'aquarium', name: 'Aquarium', price: 90, place: 'floor', w: 340, h: 330 },
  { id: 'vogelhuisje', name: 'Vogelhuisje', price: 50, place: 'outdoor', w: 180, h: 380 },
  { id: 'lantaarn', name: 'Lantaarn', price: 60, place: 'outdoor', w: 120, h: 470 },
  // spullen voor het dorp (passen ook in het huis)
  { id: 'onderzoekstafel', name: 'Onderzoekstafel', price: 90, place: 'floor', w: 420, h: 250, village: true },
  { id: 'pleisterkast', name: 'Pleisterkastje', price: 50, place: 'wall', w: 220, h: 220, village: true },
  { id: 'taart', name: 'Taart', price: 60, place: 'floor', w: 240, h: 230, village: true },
  { id: 'broodkast', name: 'Broodkast', price: 80, place: 'floor', w: 400, h: 330, village: true },
  { id: 'schoolbank', name: 'Schoolbankje', price: 70, place: 'floor', w: 360, h: 250, village: true },
  { id: 'wereldbol', name: 'Wereldbol', price: 60, place: 'floor', w: 190, h: 270, village: true },
  { id: 'trampoline', name: 'Trampoline', price: 100, place: 'floor', w: 420, h: 170, village: true },
  { id: 'ballenbak', name: 'Ballenbak', price: 90, place: 'floor', w: 400, h: 200, village: true },
  { id: 'zitzak', name: 'Zitzak', price: 60, place: 'floor', w: 280, h: 200, village: true },
  { id: 'boekenkast', name: 'Boekenkast', price: 80, place: 'floor', w: 320, h: 440, village: true },
  { id: 'badkuip', name: 'Badkuip met bubbels', price: 90, place: 'floor', w: 420, h: 260, village: true },
  { id: 'spiegel', name: 'Grote spiegel', price: 60, place: 'wall', w: 200, h: 260, village: true },
  { id: 'ijskar', name: 'IJskar', price: 110, place: 'floor', w: 400, h: 400, village: true },
  { id: 'schommel', name: 'Schommel', price: 100, place: 'outdoor', w: 440, h: 400, village: true },
  { id: 'glijbaan', name: 'Glijbaan', price: 110, place: 'outdoor', w: 460, h: 380, village: true },
  { id: 'zandbak', name: 'Zandbak', price: 70, place: 'outdoor', w: 400, h: 150, village: true },
  { id: 'trog', name: 'Drinktrog', price: 50, place: 'outdoor', w: 340, h: 140, village: true },
  { id: 'kruiwagen', name: 'Kruiwagen', price: 60, place: 'outdoor', w: 360, h: 200, village: true },
  // cadeaus bij de diplomagebouwen
  { id: 'wolkenbed', name: 'Wolkenbed', price: 0, place: 'floor', w: 420, h: 230, exclusive: true },
  { id: 'telescoop', name: 'Telescoop', price: 0, place: 'floor', w: 260, h: 400, exclusive: true },
  { id: 'troon', name: 'Troon', price: 0, place: 'floor', w: 300, h: 420, exclusive: true },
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

/** Welke dieren kunnen in dit verblijf wonen? In het dorp mag iedereen komen. */
export function residentsOf(area: AreaDef): SpeciesDef[] {
  return SPECIES.filter(
    (s) => !s.exclusive && (area.village || (s.home === 'binnen' ? area.kind === 'indoor' : s.home === area.id)),
  );
}

/** In welke verblijven kan dit dier wonen? Eerst bij het huis, dan in het dorp. */
export function homesFor(species: Species): AreaId[] {
  const home = speciesDef(species).home;
  if (home === 'overal') return AREAS.map((a) => a.id);
  const own = home === 'binnen' ? HOUSE_AREAS.filter((a) => a.kind === 'indoor').map((a) => a.id) : [home];
  return [...own, ...VILLAGE_AREAS.map((a) => a.id).filter((id) => !own.includes(id))];
}
