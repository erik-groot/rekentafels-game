// Enkelvoud of meervoud: "1 groepje", "3 groepjes". Teksten worden ook voorgelezen.
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const groupsOf = (a: number, b: number) => `${count(a, 'groepje', 'groepjes')} van ${b}`;
export const rowsOf = (a: number, b: number) => `${count(a, 'rijtje', 'rijtjes')} van ${b}`;
