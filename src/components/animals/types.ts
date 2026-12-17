export type AnimalKind = 'bunny' | 'kitten' | 'duckling';

export const ANIMAL_INFO: Record<AnimalKind, { name: string; label: string }> = {
  bunny: { name: 'Pluis', label: 'Konijntje' },
  kitten: { name: 'Mimi', label: 'Kitten' },
  duckling: { name: 'Kwak', label: 'Eendje' },
};
