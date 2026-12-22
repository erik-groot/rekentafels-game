// Voorleesboekjes voor de bibliotheek. Jouw maatjes spelen erin mee: {a}, {b} en {c}
// worden hun namen. Elk boekje heeft een paar korte bladzijden met een plaatje (een verblijf).
import type { AreaId, Species } from './catalog';

export interface Page {
  scene: AreaId;
  text: string;
  /** telbladzijde: deze dieren staan op het plaatje (in plaats van je maatjes) */
  show?: { species: Species; n: number };
  /** antwoord op de vraag in de tekst; komt pas na een tik, zodat je eerst zelf kunt tellen */
  answer?: string;
}

export interface Book {
  id: string;
  title: string;
  /** kleur van de kaft */
  color: string;
  pages: Page[];
}

export const BOOKS: Book[] = [
  {
    id: 'ijsjesfeest',
    title: 'Het ijsjesfeest',
    color: '#F4A6B8',
    pages: [
      { scene: 'ijssalon', text: 'Het is warm in het dorp. {a}, {b} en {c} hebben zin in een ijsje.' },
      { scene: 'ijssalon', text: '{a} kiest aardbei. {b} kiest chocola. {c} kan niet kiezen en neemt ze allebei!' },
      { scene: 'tuin', text: 'Oei! Het ijsje van {c} begint te smelten. Snel likken!' },
      { scene: 'tuin', text: '{a} en {b} helpen een handje. Slurp, slurp, slurp.' },
      { scene: 'tuin', text: 'Drie blije snoetjes, vol met ijs. Wat een feest!' },
    ],
  },
  {
    id: 'verstoppertje',
    title: 'Verstoppertje',
    color: '#81B29A',
    pages: [
      { scene: 'bos', text: '{a} telt tot tien. Een, twee, drie... tien! Wie niet weg is, is gezien!' },
      { scene: 'bos', text: 'Waar is {b}? Achter de boom? Nee, daar zit alleen een eekhoorn.' },
      { scene: 'bos', text: 'Achter de struik hoort {a} gegiechel. Gevonden: {b}!' },
      { scene: 'weide', text: 'Maar waar is {c}? Ze zoeken overal: onder de bank en in de mand.' },
      { scene: 'weide', text: '{c} lag gewoon te slapen in het hooi. Iedereen moet lachen.' },
    ],
  },
  {
    id: 'sterren',
    title: 'Naar de maan',
    color: '#3D5A80',
    pages: [
      { scene: 'slaapkamer', text: 'Het is avond. {a} kan niet slapen en kijkt naar de sterren.' },
      { scene: 'zolder', text: '{b} bouwt een raket van dozen. {c} plakt er glimsterren op.' },
      { scene: 'zolder', text: 'Drie, twee, een... start! Met hun ogen dicht vliegen ze naar de maan.' },
      { scene: 'zolder', text: 'Op de maan is het stil en zacht. Ze springen heel hoog: boing, boing!' },
      { scene: 'slaapkamer', text: 'Dan gapen ze alle drie. Terug naar het warme bed. Welterusten!' },
    ],
  },
  {
    id: 'taart',
    title: 'De verjaardagstaart',
    color: '#F2C14E',
    pages: [
      { scene: 'keuken', text: '{a} is jarig! {b} en {c} willen een taart bakken.' },
      { scene: 'keuken', text: 'Ze doen er bloem in, en eieren, en heel veel suiker. {b} krijgt een witte neus.' },
      { scene: 'keuken', text: 'De taart gaat de oven in. Ting! Wat ruikt dat lekker.' },
      { scene: 'woonkamer', text: '{c} zet er kaarsjes op. Net zoveel als {a} jaar wordt.' },
      { scene: 'woonkamer', text: 'Lang zal {a} leven! Iedereen krijgt een groot stuk.' },
    ],
  },
  {
    id: 'regen',
    title: 'Plassen springen',
    color: '#9CC9E6',
    pages: [
      { scene: 'tuin', text: 'Plik, plak, plok. Het regent in de tuin.' },
      { scene: 'tuin', text: '{a} springt in een plas. Spetter! {b} wordt helemaal nat.' },
      { scene: 'vijver', text: '{b} springt terug. Nu is {a} ook nat. En {c} lacht.' },
      { scene: 'vijver', text: 'Dan komt de zon. Er staat een regenboog in de lucht!' },
      { scene: 'woonkamer', text: 'Nat maar blij gaan ze naar binnen. Lekker drogen onder een dekentje.' },
    ],
  },
  {
    id: 'tellen',
    title: 'Tellen op de boerderij',
    color: '#E07A5F',
    pages: [
      { scene: 'erf', text: '{a}, {b} en {c} gaan op bezoek bij de boer.' },
      { scene: 'erf', text: 'Kijk, drie kuikentjes! Elk kuikentje heeft twee pootjes. Hoeveel pootjes zijn dat samen?', show: { species: 'chick', n: 3 }, answer: 'Zes! Drie keer twee is zes.' },
      { scene: 'weide', text: 'In de wei staan vier kalfjes. Elk kalfje heeft vier poten. Hoeveel poten zijn dat samen?', show: { species: 'calf', n: 4 }, answer: 'Zestien! Vier keer vier is zestien.' },
      { scene: 'weide', text: '{c} telt de lammetjes en valt bijna in slaap. Een, twee, drie... zzz.', show: { species: 'lamb', n: 3 } },
      { scene: 'erf', text: 'Moe maar blij lopen ze naar huis. Wat kan {a} goed tellen!' },
    ],
  },
];

/** Vriendjes uit de boekjes, voor als er minder dan drie maatjes mee zijn. */
const EXTRA = ['Pip', 'Mo', 'Lotje'];

/** De tekst van een bladzijde met de namen van je maatjes erin. */
export function pageText(text: string, names: string[]): string {
  const list = [...names, ...EXTRA.filter((n) => !names.includes(n))];
  return text.replaceAll('{a}', list[0]).replaceAll('{b}', list[1]).replaceAll('{c}', list[2]);
}
