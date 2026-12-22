// Samen tellen na een fout antwoord: om de zoveel tijd één stap. Stopt zodra er een antwoord
// komt of je weggaat, anders praat het tellen door de volgende zin heen.
export function countAlong() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => clearTimeout(timer);
  return {
    stop,
    /** `step` telt één verder en zegt of er nog meer komt. */
    start(step: () => boolean, every: number, first = 400) {
      stop();
      const tick = () => {
        if (step()) timer = setTimeout(tick, every);
      };
      timer = setTimeout(tick, first);
    },
  };
}
