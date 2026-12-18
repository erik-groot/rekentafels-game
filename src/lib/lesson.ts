// De uitleg per tafel: wat "keer" betekent, steeds een groepje erbij, omdraaien,
// een handig trucje voor deze tafel, en dan een paar sommen om het zelf te proberen.
// Puur (geen UI), zodat het goed te testen is.
import type { Question } from './learn';
import { shuffle, type Rng } from './round';

/** Het voorbeeld in de uitleg: 3 groepjes (bij de tafel van 3: 4 groepjes, anders is omdraaien saai). */
export const exampleGroups = (b: number) => (b === 3 ? 4 : 3);

export interface Trick {
  /** korte kop, bv. "Het dubbele" */
  title: string;
  /** de uitleg in één of twee zinnen */
  text: string;
  /** stap voor stap uitgewerkt, één regel per tik */
  steps: string[];
  /** nog een weetje erachteraan (mag leeg) */
  extra?: string;
}

/** Een handig trucje per tafel, met een uitgewerkt voorbeeld. */
export function trickFor(b: number): Trick {
  const a = b === 6 ? 7 : 6; // voorbeeldsom: 6 × b (bij de tafel van 6: 7 × 6)
  const r = a * b;
  switch (b) {
    case 1:
      return {
        title: 'Het getal blijft hetzelfde',
        text: `Keer 1 is makkelijk: ${a} groepjes van 1 is gewoon ${a}.`,
        steps: [`${a} × 1`, `${a} groepjes van 1`, `= ${r}`],
        extra: 'Wat je ook keer 1 doet, het antwoord is altijd dat getal zelf.',
      };
    case 2:
      return {
        title: 'Het dubbele',
        text: 'Keer 2 is het dubbele: tel het getal bij zichzelf op.',
        steps: [`${a} × 2`, `${a} + ${a}`, `= ${r}`],
        extra: 'Alle antwoorden van de tafel van 2 zijn even getallen.',
      };
    case 3:
      return {
        title: 'Het dubbele en nog één keer',
        text: 'Keer 3: neem eerst het dubbele, en tel het getal er dan nog één keer bij.',
        steps: [`${a} × 3`, `${a} + ${a} = ${a * 2}`, `${a * 2} + ${a} = ${r}`],
      };
    case 4:
      return {
        title: 'Twee keer verdubbelen',
        text: 'Keer 4: verdubbel het getal, en verdubbel het dan nog een keer.',
        steps: [`${a} × 4`, `${a} verdubbelen = ${a * 2}`, `${a * 2} verdubbelen = ${r}`],
      };
    case 5:
      return {
        title: 'De helft van keer 10',
        text: 'Keer 5 is de helft van keer 10. Keer 10 is makkelijk, en dan neem je de helft.',
        steps: [`${a} × 5`, `${a} × 10 = ${a * 10}`, `de helft van ${a * 10} = ${r}`],
        extra: 'De antwoorden van de tafel van 5 eindigen altijd op een 0 of een 5.',
      };
    case 6:
      return {
        title: 'Keer 5 en er nog één bij',
        text: 'Keer 6: reken eerst keer 5 uit, en tel het getal er dan nog één keer bij.',
        steps: [`${a} × 6`, `${a} × 5 = ${a * 5}`, `${a * 5} + ${a} = ${r}`],
      };
    case 7:
      return {
        title: 'Keer 5 plus keer 2',
        text: 'Keer 7: reken keer 5 en keer 2 uit, en tel die twee bij elkaar op.',
        steps: [`${a} × 7`, `${a} × 5 = ${a * 5}`, `${a} × 2 = ${a * 2}`, `${a * 5} + ${a * 2} = ${r}`],
      };
    case 8:
      return {
        title: 'Drie keer verdubbelen',
        text: 'Keer 8: verdubbel het getal, nog een keer, en nog een keer.',
        steps: [`${a} × 8`, `${a} → ${a * 2}`, `${a * 2} → ${a * 4}`, `${a * 4} → ${r}`],
      };
    case 9:
      return {
        title: 'Keer 10 en er één af',
        text: 'Keer 9: reken eerst keer 10 uit, en haal het getal er dan één keer af.',
        steps: [`${a} × 9`, `${a} × 10 = ${a * 10}`, `${a * 10} − ${a} = ${r}`],
        extra: `De cijfers van een antwoord zijn samen altijd 9: ${Math.floor(r / 10)} + ${r % 10} = 9.`,
      };
    default:
      return {
        title: 'Er komt een 0 achter',
        text: 'Keer 10: zet een 0 achter het getal.',
        steps: [`${a} × 10`, `${a} met een 0 erachter`, `= ${r}`],
      };
  }
}

/** Een paar sommen om het zelf te proberen, met plaatjes (niet het voorbeeld uit de uitleg). */
export function lessonQuiz(b: number, n = 4, rng: Rng = Math.random): Question[] {
  const ex = exampleGroups(b);
  const pool = [2, 4, 5, 6, 7, 8, 9, 10].filter((a) => a !== ex);
  return shuffle(pool, rng)
    .slice(0, n)
    .map((a) => ({ a, b, kind: 'groups' }));
}

/** Tekst om voor te lezen: tekens worden woorden. */
export function spoken(text: string): string {
  return text
    .replace(/×/g, ' keer ')
    .replace(/=/g, ' is ')
    .replace(/\+/g, ' plus ')
    .replace(/[−-](?=\s*\d)/g, ' min ')
    .replace(/\s*→\s*/g, ', dat wordt ')
    .replace(/\s+/g, ' ')
    .trim();
}
