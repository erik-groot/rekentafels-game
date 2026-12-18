// Alles wat je in het spel kunt hebben: verblijven, dieren en inrichting.
// Coördinaten zijn in de scène van 1600 × 1000.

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
  | 'lamp'
  | 'kussen'
  | 'zitzak'
  | 'boekenkast'
  | 'schoolbank'
  | 'onderzoekstafel'
  | 'badkuip'
  | 'ladekast'
  | 'tafel'
  | 'schommelstoel'
  | 'tv'
  | 'piano'
  | 'hangmat'
  | 'kleed'
  | 'hartkleed'
  | 'mand'
  | 'krabpaal'
  | 'aquarium'
  | 'etensbakjes'
  | 'kattenhuis'
  | 'vogelkooi'
  | 'bal'
  | 'speelkist'
  | 'knuffel'
  | 'wereldbol'
  | 'trampoline'
  | 'ballenbak'
  | 'blokken'
  | 'trein'
  | 'ezel'
  | 'hobbelpaard'
  | 'tent'
  | 'poppenhuis'
  | 'plant'
  | 'cactus'
  | 'vaas'
  | 'cadeautjes'
  | 'kerstboom'
  | 'taart'
  | 'snoepautomaat'
  | 'broodkast'
  | 'koelkast'
  | 'fornuis'
  | 'ijskar'
  | 'klok'
  | 'poster'
  | 'schilderij'
  | 'slinger'
  | 'vlinders'
  | 'fotos'
  | 'krans'
  | 'lichtjes'
  | 'regenboog'
  | 'maan'
  | 'kaart'
  | 'koekoeksklok'
  | 'plank'
  | 'wandlamp'
  | 'hangplant'
  | 'prikbord'
  | 'kapstok'
  | 'pleisterkast'
  | 'spiegel'
  | 'kattenplank'
  | 'zandbak'
  | 'sneeuwpop'
  | 'badje'
  | 'schommel'
  | 'glijbaan'
  | 'klimrek'
  | 'paddenstoelen'
  | 'pompoenen'
  | 'struik'
  | 'bloemen'
  | 'eucalyptus'
  | 'boom'
  | 'rozenboog'
  | 'voerbak'
  | 'hooi'
  | 'vogelbad'
  | 'trog'
  | 'boomstam'
  | 'vogelhuisje'
  | 'hondenhok'
  | 'hok'
  | 'stapstenen'
  | 'brievenbus'
  | 'kabouter'
  | 'hek'
  | 'kampvuur'
  | 'lantaarn'
  | 'kruiwagen'
  | 'bankje'
  | 'parasol'
  | 'windmolen'
  | 'vijvertje'
  | 'picknick'
  | 'fontein'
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
  gift?: { item: DecorId; x: number; y: number };
}

const INDOOR_SPOTS: Spot[] = [
  { cx: 700, feet: 820 },
  { cx: 1020, feet: 870 },
  { cx: 500, feet: 920 },
];
const OUTDOOR_SPOTS: Spot[] = [
  { cx: 760, feet: 770 },
  { cx: 1060, feet: 880 },
  { cx: 500, feet: 890 },
];

// Huis: twee verdiepingen met elk twee kamers (400 × 250); buiten links en rechts.
export const AREAS: AreaDef[] = [
  { id: 'woonkamer', name: 'Woonkamer', kind: 'indoor', price: 0, theme: 'sage', spots: INDOOR_SPOTS, box: { x: 890, y: 600, w: 400, h: 250 } },
  { id: 'tuin', name: 'Tuin', kind: 'outdoor', price: 60, theme: 'garden', spots: OUTDOOR_SPOTS, box: { x: 450, y: 730, w: 400, h: 143 } },
  { id: 'keuken', name: 'Keuken', kind: 'indoor', price: 80, theme: 'cream-tiles', spots: INDOOR_SPOTS, box: { x: 1310, y: 600, w: 400, h: 250 } },
  { id: 'slaapkamer', name: 'Slaapkamer', kind: 'indoor', price: 100, theme: 'dusty-blue', spots: INDOOR_SPOTS, box: { x: 890, y: 330, w: 400, h: 250 } },
  { id: 'weide', name: 'Weide', kind: 'outdoor', price: 120, theme: 'meadow', spots: OUTDOOR_SPOTS, box: { x: 30, y: 730, w: 400, h: 143 } },
  { id: 'speelkamer', name: 'Speelkamer', kind: 'indoor', price: 150, theme: 'mustard', spots: INDOOR_SPOTS, box: { x: 1310, y: 330, w: 400, h: 250 } },
  {
    id: 'vijver',
    name: 'Vijver',
    kind: 'outdoor',
    price: 150,
    theme: 'pond',
    spots: [
      { cx: 700, feet: 700 },
      { cx: 960, feet: 740 },
      { cx: 540, feet: 770 },
    ],
    box: { x: 1770, y: 730, w: 400, h: 143 },
  },
  { id: 'bos', name: 'Bos', article: 'het', kind: 'outdoor', price: 140, theme: 'forest', spots: OUTDOOR_SPOTS, box: { x: 2200, y: 730, w: 400, h: 143 } },
  { id: 'australie', name: 'Australië', article: '', kind: 'outdoor', price: 200, theme: 'outback', spots: OUTDOOR_SPOTS, box: { x: 2630, y: 730, w: 400, h: 143 } },
  // Het dorp: gebouwen langs de straat (kavels in een scène van 3600 × 1000, grond op y = 800).
  { id: 'dierenarts', name: 'Dierenarts', kind: 'indoor', price: 250, theme: 'vet', spots: INDOOR_SPOTS, village: true, facade: { wall: '#F4F1EA', roof: '#81B29A', trim: '#4E7563' }, box: { x: 140, y: 800, w: 340, h: 380 } },
  { id: 'bakkerij', name: 'Bakkerij', kind: 'indoor', price: 300, theme: 'bakery', spots: INDOOR_SPOTS, village: true, facade: { wall: '#F2CC8F', roof: '#B5604B', trim: '#8C4F3A' }, box: { x: 530, y: 800, w: 320, h: 340 } },
  { id: 'speeltuin', name: 'Speeltuin', kind: 'outdoor', price: 300, theme: 'playground', spots: OUTDOOR_SPOTS, village: true, box: { x: 900, y: 800, w: 400, h: 200 } },
  { id: 'school', name: 'School', kind: 'indoor', price: 350, theme: 'school', spots: INDOOR_SPOTS, village: true, facade: { wall: '#C9705A', roof: '#5B6B7F', trim: '#F4ECDD' }, box: { x: 1350, y: 800, w: 400, h: 440 } },
  { id: 'gymzaal', name: 'Gymzaal', kind: 'indoor', price: 400, theme: 'gym', spots: INDOOR_SPOTS, village: true, facade: { wall: '#AFC2D4', roof: '#3D5A80', trim: '#26394F' }, box: { x: 1800, y: 800, w: 380, h: 340 } },
  { id: 'bibliotheek', name: 'Bibliotheek', kind: 'indoor', price: 450, theme: 'library', spots: INDOOR_SPOTS, village: true, facade: { wall: '#9C6B8E', roof: '#5E3F57', trim: '#F4ECDD' }, box: { x: 2230, y: 800, w: 340, h: 400 } },
  { id: 'kapper', name: 'Dierenkapper', kind: 'indoor', price: 500, theme: 'salon', spots: INDOOR_SPOTS, village: true, facade: { wall: '#F4C9D0', roof: '#C9607A', trim: '#8E3F54' }, box: { x: 2620, y: 800, w: 300, h: 330 } },
  { id: 'ijssalon', name: 'IJssalon', kind: 'indoor', price: 550, theme: 'icecream', spots: INDOOR_SPOTS, village: true, facade: { wall: '#CDE7DD', roof: '#E07A5F', trim: '#9C4D3B' }, box: { x: 2970, y: 800, w: 300, h: 320 } },
  { id: 'boerderij', name: 'Boerderij', kind: 'outdoor', price: 600, theme: 'farm', spots: OUTDOOR_SPOTS, village: true, box: { x: 3320, y: 800, w: 440, h: 200 } },
  // Diplomaplein: bijzondere gebouwen die je niet kunt kopen, alleen verdienen met diploma's.
  { id: 'regenbooghuis', name: 'Regenbooghuis', article: 'het', kind: 'indoor', price: 0, diplomas: 3, gift: { item: 'wolkenbed', x: 1200, y: 770 }, theme: 'rainbow', spots: INDOOR_SPOTS, village: true, facade: { wall: '#FBEFF6', roof: '#B5A0D4', trim: '#7A64A8' }, box: { x: 3960, y: 800, w: 340, h: 380 } },
  { id: 'sterrenwacht', name: 'Sterrenwacht', kind: 'indoor', price: 0, diplomas: 6, gift: { item: 'telescoop', x: 1200, y: 770 }, theme: 'stars', spots: INDOOR_SPOTS, village: true, facade: { wall: '#3D4F7A', roof: '#C9D3E6', trim: '#F2C14E' }, box: { x: 4350, y: 800, w: 320, h: 360 } },
  { id: 'kasteel', name: 'Kasteel', article: 'het', kind: 'indoor', price: 0, diplomas: 10, gift: { item: 'troon', x: 1200, y: 770 }, theme: 'castle', spots: INDOOR_SPOTS, village: true, facade: { wall: '#D8CFC4', roof: '#C9485A', trim: '#8A7F74' }, box: { x: 4730, y: 800, w: 420, h: 440 } },
];

/** Gebouwen die je met diploma's verdient, van weinig naar veel. */
export const DIPLOMA_AREAS = AREAS.filter((a) => a.diplomas).sort((a, b) => a.diplomas! - b.diplomas!);

export const HOUSE_AREAS = AREAS.filter((a) => !a.village);
export const VILLAGE_AREAS = AREAS.filter((a) => a.village);

export type DecorGroup = 'meubels' | 'dieren' | 'spelen' | 'groen' | 'eten' | 'kunst' | 'handig' | 'tuin';

export interface DecorDef {
  id: DecorId;
  name: string;
  price: number;
  /** Muur, vloer (binnen) of buiten. */
  place: Place;
  /** Kopje in de winkel. */
  group: DecorGroup;
  /** Natuurlijke maat in de scène. */
  w: number;
  h: number;
  /** Ligt plat op de grond (kleed, stapstenen): altijd onder dieren en andere spullen. */
  flat?: boolean;
  /** Niet te koop: cadeau bij een diplomagebouw. */
  exclusive?: boolean;
}

/** Kopjes in de winkel, per soort plek. */
export const DECOR_GROUPS: Record<Place, { id: DecorGroup; label: string }[]> = {
  floor: [
    { id: 'meubels', label: 'Meubels' },
    { id: 'dieren', label: 'Voor de dieren' },
    { id: 'spelen', label: 'Speelgoed' },
    { id: 'groen', label: 'Planten en versiering' },
    { id: 'eten', label: 'Keuken en lekkers' },
  ],
  wall: [
    { id: 'kunst', label: 'Versiering' },
    { id: 'handig', label: 'Handig en gezellig' },
  ],
  outdoor: [
    { id: 'spelen', label: 'Spelen' },
    { id: 'groen', label: 'Bomen en planten' },
    { id: 'dieren', label: 'Voor de dieren' },
    { id: 'tuin', label: 'Tuinspullen' },
  ],
};

export const DECOR: DecorDef[] = [
  { id: 'bank', name: 'Bank', price: 100, place: 'floor', group: 'meubels', w: 520, h: 290 },
  { id: 'lamp', name: 'Staande lamp', price: 50, place: 'floor', group: 'meubels', w: 170, h: 470 },
  { id: 'kussen', name: 'Grote kussens', price: 40, place: 'floor', group: 'meubels', w: 320, h: 140 },
  { id: 'zitzak', name: 'Zitzak', price: 60, place: 'floor', group: 'meubels', w: 280, h: 200 },
  { id: 'boekenkast', name: 'Boekenkast', price: 80, place: 'floor', group: 'meubels', w: 320, h: 440 },
  { id: 'schoolbank', name: 'Schoolbankje', price: 70, place: 'floor', group: 'meubels', w: 360, h: 250 },
  { id: 'onderzoekstafel', name: 'Onderzoekstafel', price: 90, place: 'floor', group: 'meubels', w: 420, h: 250 },
  { id: 'badkuip', name: 'Badkuip met bubbels', price: 90, place: 'floor', group: 'meubels', w: 420, h: 260 },
  { id: 'ladekast', name: 'Ladekast', price: 70, place: 'floor', group: 'meubels', w: 300, h: 260 },
  { id: 'tafel', name: 'Tafel met stoelen', price: 95, place: 'floor', group: 'meubels', w: 460, h: 260 },
  { id: 'schommelstoel', name: 'Schommelstoel', price: 75, place: 'floor', group: 'meubels', w: 260, h: 320 },
  { id: 'tv', name: 'Tv-meubel', price: 110, place: 'floor', group: 'meubels', w: 360, h: 300 },
  { id: 'piano', name: 'Piano', price: 150, place: 'floor', group: 'meubels', w: 400, h: 330 },
  { id: 'hangmat', name: 'Hangmat', price: 90, place: 'floor', group: 'meubels', w: 460, h: 260 },
  { id: 'kleed', name: 'Rond kleed', price: 45, place: 'floor', group: 'meubels', w: 460, h: 90, flat: true },
  { id: 'hartkleed', name: 'Hartjeskleed', price: 40, place: 'floor', group: 'meubels', w: 380, h: 100, flat: true },
  { id: 'mand', name: 'Dierenmand', price: 50, place: 'floor', group: 'dieren', w: 340, h: 150 },
  { id: 'krabpaal', name: 'Krabpaal', price: 80, place: 'floor', group: 'dieren', w: 260, h: 460 },
  { id: 'aquarium', name: 'Aquarium', price: 90, place: 'floor', group: 'dieren', w: 340, h: 330 },
  { id: 'etensbakjes', name: 'Etensbakjes', price: 20, place: 'floor', group: 'dieren', w: 260, h: 90 },
  { id: 'kattenhuis', name: 'Kattenhuisje', price: 85, place: 'floor', group: 'dieren', w: 300, h: 300 },
  { id: 'vogelkooi', name: 'Vogelkooi', price: 70, place: 'floor', group: 'dieren', w: 220, h: 420 },
  { id: 'bal', name: 'Speelbal', price: 15, place: 'floor', group: 'spelen', w: 110, h: 110 },
  { id: 'speelkist', name: 'Speelgoedkist', price: 60, place: 'floor', group: 'spelen', w: 300, h: 210 },
  { id: 'knuffel', name: 'Knuffelbeer', price: 50, place: 'floor', group: 'spelen', w: 200, h: 220 },
  { id: 'wereldbol', name: 'Wereldbol', price: 60, place: 'floor', group: 'spelen', w: 190, h: 270 },
  { id: 'trampoline', name: 'Trampoline', price: 100, place: 'floor', group: 'spelen', w: 420, h: 170 },
  { id: 'ballenbak', name: 'Ballenbak', price: 90, place: 'floor', group: 'spelen', w: 400, h: 200 },
  { id: 'blokken', name: 'Blokkentoren', price: 30, place: 'floor', group: 'spelen', w: 220, h: 240 },
  { id: 'trein', name: 'Speelgoedtrein', price: 70, place: 'floor', group: 'spelen', w: 400, h: 150 },
  { id: 'ezel', name: 'Schildersezel', price: 60, place: 'floor', group: 'spelen', w: 240, h: 380 },
  { id: 'hobbelpaard', name: 'Hobbelpaard', price: 85, place: 'floor', group: 'spelen', w: 330, h: 280 },
  { id: 'tent', name: 'Speeltent', price: 100, place: 'floor', group: 'spelen', w: 380, h: 340 },
  { id: 'poppenhuis', name: 'Poppenhuis', price: 120, place: 'floor', group: 'spelen', w: 300, h: 320 },
  { id: 'plant', name: 'Kamerplant', price: 40, place: 'floor', group: 'groen', w: 190, h: 330 },
  { id: 'cactus', name: 'Cactus', price: 25, place: 'floor', group: 'groen', w: 140, h: 230 },
  { id: 'vaas', name: 'Bloemenvaas', price: 30, place: 'floor', group: 'groen', w: 150, h: 260 },
  { id: 'cadeautjes', name: 'Cadeautjes', price: 35, place: 'floor', group: 'groen', w: 260, h: 170 },
  { id: 'kerstboom', name: 'Kerstboom', price: 90, place: 'floor', group: 'groen', w: 300, h: 480 },
  { id: 'taart', name: 'Taart', price: 60, place: 'floor', group: 'eten', w: 240, h: 230 },
  { id: 'snoepautomaat', name: 'Kauwgomballen', price: 60, place: 'floor', group: 'eten', w: 160, h: 330 },
  { id: 'broodkast', name: 'Broodkast', price: 80, place: 'floor', group: 'eten', w: 400, h: 330 },
  { id: 'koelkast', name: 'Koelkast', price: 100, place: 'floor', group: 'eten', w: 240, h: 420 },
  { id: 'fornuis', name: 'Fornuis', price: 100, place: 'floor', group: 'eten', w: 300, h: 320 },
  { id: 'ijskar', name: 'IJskar', price: 110, place: 'floor', group: 'eten', w: 400, h: 400 },
  { id: 'klok', name: 'Klok', price: 25, place: 'wall', group: 'kunst', w: 150, h: 150 },
  { id: 'schilderij', name: 'Schilderij', price: 40, place: 'wall', group: 'kunst', w: 250, h: 200 },
  { id: 'slinger', name: 'Vlaggetjes', price: 25, place: 'wall', group: 'kunst', w: 320, h: 120 },
  { id: 'poster', name: 'Pootjesposter', price: 30, place: 'wall', group: 'kunst', w: 200, h: 260 },
  { id: 'vlinders', name: 'Vlinders', price: 30, place: 'wall', group: 'kunst', w: 260, h: 190 },
  { id: 'fotos', name: 'Fotolijstjes', price: 35, place: 'wall', group: 'kunst', w: 260, h: 200 },
  { id: 'krans', name: 'Kerstkrans', price: 35, place: 'wall', group: 'kunst', w: 200, h: 200 },
  { id: 'lichtjes', name: 'Lichtjesslinger', price: 40, place: 'wall', group: 'kunst', w: 380, h: 110 },
  { id: 'regenboog', name: 'Regenboog', price: 45, place: 'wall', group: 'kunst', w: 320, h: 180 },
  { id: 'maan', name: 'Maan en sterren', price: 50, place: 'wall', group: 'kunst', w: 300, h: 220 },
  { id: 'kaart', name: 'Wereldkaart', price: 60, place: 'wall', group: 'kunst', w: 340, h: 230 },
  { id: 'koekoeksklok', name: 'Koekoeksklok', price: 75, place: 'wall', group: 'kunst', w: 170, h: 280 },
  { id: 'plank', name: 'Boekenplank', price: 50, place: 'wall', group: 'handig', w: 300, h: 170 },
  { id: 'wandlamp', name: 'Wandlampje', price: 35, place: 'wall', group: 'handig', w: 120, h: 190 },
  { id: 'hangplant', name: 'Hangplant', price: 45, place: 'wall', group: 'handig', w: 180, h: 280 },
  { id: 'prikbord', name: 'Prikbord', price: 45, place: 'wall', group: 'handig', w: 280, h: 220 },
  { id: 'kapstok', name: 'Kapstok', price: 50, place: 'wall', group: 'handig', w: 300, h: 220 },
  { id: 'pleisterkast', name: 'Pleisterkastje', price: 50, place: 'wall', group: 'handig', w: 220, h: 220 },
  { id: 'spiegel', name: 'Grote spiegel', price: 60, place: 'wall', group: 'handig', w: 200, h: 260 },
  { id: 'kattenplank', name: 'Klimplankjes', price: 65, place: 'wall', group: 'handig', w: 300, h: 260 },
  { id: 'zandbak', name: 'Zandbak', price: 70, place: 'outdoor', group: 'spelen', w: 400, h: 150 },
  { id: 'sneeuwpop', name: 'Sneeuwpop', price: 40, place: 'outdoor', group: 'spelen', w: 240, h: 340 },
  { id: 'badje', name: 'Opblaasbadje', price: 75, place: 'outdoor', group: 'spelen', w: 440, h: 150 },
  { id: 'schommel', name: 'Schommel', price: 100, place: 'outdoor', group: 'spelen', w: 440, h: 400 },
  { id: 'glijbaan', name: 'Glijbaan', price: 110, place: 'outdoor', group: 'spelen', w: 460, h: 380 },
  { id: 'klimrek', name: 'Klimrek', price: 110, place: 'outdoor', group: 'spelen', w: 420, h: 380 },
  { id: 'paddenstoelen', name: 'Paddenstoelen', price: 25, place: 'outdoor', group: 'groen', w: 260, h: 150 },
  { id: 'pompoenen', name: 'Pompoenen', price: 30, place: 'outdoor', group: 'groen', w: 280, h: 150 },
  { id: 'struik', name: 'Rozenstruik', price: 35, place: 'outdoor', group: 'groen', w: 280, h: 200 },
  { id: 'bloemen', name: 'Bloembak', price: 40, place: 'outdoor', group: 'groen', w: 300, h: 180 },
  { id: 'eucalyptus', name: 'Eucalyptusboompje', price: 70, place: 'outdoor', group: 'groen', w: 300, h: 440 },
  { id: 'boom', name: 'Appelboom', price: 90, place: 'outdoor', group: 'groen', w: 380, h: 520 },
  { id: 'rozenboog', name: 'Rozenboog', price: 100, place: 'outdoor', group: 'groen', w: 400, h: 460 },
  { id: 'voerbak', name: 'Voerbak', price: 25, place: 'outdoor', group: 'dieren', w: 260, h: 130 },
  { id: 'hooi', name: 'Hooibaal', price: 25, place: 'outdoor', group: 'dieren', w: 270, h: 170 },
  { id: 'vogelbad', name: 'Vogelbadje', price: 40, place: 'outdoor', group: 'dieren', w: 200, h: 260 },
  { id: 'trog', name: 'Drinktrog', price: 50, place: 'outdoor', group: 'dieren', w: 340, h: 140 },
  { id: 'boomstam', name: 'Holle boomstam', price: 50, place: 'outdoor', group: 'dieren', w: 360, h: 160 },
  { id: 'vogelhuisje', name: 'Vogelhuisje', price: 50, place: 'outdoor', group: 'dieren', w: 180, h: 380 },
  { id: 'hondenhok', name: 'Hondenhok', price: 80, place: 'outdoor', group: 'dieren', w: 360, h: 320 },
  { id: 'hok', name: 'Konijnenhok', price: 100, place: 'outdoor', group: 'dieren', w: 440, h: 360 },
  { id: 'stapstenen', name: 'Stapstenen', price: 20, place: 'outdoor', group: 'tuin', w: 400, h: 80, flat: true },
  { id: 'brievenbus', name: 'Brievenbus', price: 25, place: 'outdoor', group: 'tuin', w: 120, h: 260 },
  { id: 'kabouter', name: 'Tuinkabouter', price: 25, place: 'outdoor', group: 'tuin', w: 130, h: 220 },
  { id: 'hek', name: 'Hekje', price: 30, place: 'outdoor', group: 'tuin', w: 400, h: 170 },
  { id: 'kampvuur', name: 'Kampvuur', price: 50, place: 'outdoor', group: 'tuin', w: 260, h: 200 },
  { id: 'lantaarn', name: 'Lantaarn', price: 60, place: 'outdoor', group: 'tuin', w: 120, h: 470 },
  { id: 'kruiwagen', name: 'Kruiwagen', price: 60, place: 'outdoor', group: 'tuin', w: 360, h: 200 },
  { id: 'bankje', name: 'Tuinbankje', price: 60, place: 'outdoor', group: 'tuin', w: 380, h: 220 },
  { id: 'parasol', name: 'Parasol', price: 60, place: 'outdoor', group: 'tuin', w: 300, h: 420 },
  { id: 'windmolen', name: 'Windmolentje', price: 60, place: 'outdoor', group: 'tuin', w: 220, h: 420 },
  { id: 'vijvertje', name: 'Vijvertje', price: 70, place: 'outdoor', group: 'tuin', w: 420, h: 120, flat: true },
  { id: 'picknick', name: 'Picknicktafel', price: 80, place: 'outdoor', group: 'tuin', w: 420, h: 220 },
  { id: 'fontein', name: 'Fontein', price: 120, place: 'outdoor', group: 'tuin', w: 360, h: 320 },
  // cadeaus bij de diplomagebouwen
  { id: 'wolkenbed', name: 'Wolkenbed', price: 0, place: 'floor', group: 'meubels', w: 420, h: 230, exclusive: true },
  { id: 'telescoop', name: 'Telescoop', price: 0, place: 'floor', group: 'meubels', w: 260, h: 400, exclusive: true },
  { id: 'troon', name: 'Troon', price: 0, place: 'floor', group: 'meubels', w: 300, h: 420, exclusive: true },
];

export const speciesDef = (id: Species) => SPECIES.find((s) => s.id === id)!;
export const areaDef = (id: AreaId) => AREAS.find((a) => a.id === id)!;
export const decorDef = (id: DecorId) => DECOR.find((d) => d.id === id)!;

// --- vrij neerzetten ---
// Muurspullen hangen tussen het plafond en de plint; vloerspullen staan met hun
// onderkant op de vloer; buiten staat alles op het gras. Laat je iets op de verkeerde
// plek los, dan schuift het naar de dichtstbijzijnde plek waar het wel kan.

export const SCENE_W = 1600;
/** Muur binnen: het voorwerp past helemaal tussen top en bottom. */
export const WALL_ZONE = { top: 70, bottom: 615 };
/** Vloer binnen en gras buiten: waar de onderkant (voeten) van een voorwerp mag staan. */
export const FLOOR_ZONE = { min: 690, max: 985 };
export const GROUND_ZONE = { min: 520, max: 985 };
/** Meer dan genoeg om een kamer vol te zetten, maar niet eindeloos. */
export const MAX_ITEMS_PER_AREA = 40;

/** Past dit voorwerp in dit verblijf? Muur en vloer binnen, buitenspullen buiten. */
export function fitsArea(item: DecorDef, area: AreaDef): boolean {
  return area.kind === 'outdoor' ? item.place === 'outdoor' : item.place !== 'outdoor';
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * De plek waar een voorwerp terechtkomt als je het bij (x, y) loslaat.
 * Bij muurspullen is (x, y) het midden; bij de rest het midden van de onderkant.
 * minX/maxX: het stuk van de scène dat op het scherm te zien is.
 */
export function snapDecor(item: DecorDef, x: number, y: number, minX = 0, maxX = SCENE_W): { x: number; y: number } {
  const half = item.w / 2;
  const sx = maxX - minX >= item.w ? clamp(x, minX + half, maxX - half) : (minX + maxX) / 2;
  let sy: number;
  if (item.place === 'wall') sy = clamp(y, WALL_ZONE.top + item.h / 2, WALL_ZONE.bottom - item.h / 2);
  else {
    const z = item.place === 'floor' ? FLOOR_ZONE : GROUND_ZONE;
    sy = clamp(y, z.min, z.max);
  }
  return { x: Math.round(sx), y: Math.round(sy) };
}

/** Linksboven van de tekening, bij een plek (x, y) zoals snapDecor die geeft. */
export function decorTopLeft(item: DecorDef, x: number, y: number): { left: number; top: number } {
  return { left: x - item.w / 2, top: item.place === 'wall' ? y - item.h / 2 : y - item.h };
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
