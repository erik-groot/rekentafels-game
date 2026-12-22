# Dierenopvang Tafels

Een rekenspel voor de iPad: oefen de tafels van 1 t/m 10, verdien muntjes en bouw je eigen
opvang voor babydieren. Het draait als PWA vanaf een Mac Mini en is via Tailscale bereikbaar.

Er is ook een openbare versie op **https://erik-groot.github.io/rekentafels-game/**. Daar staat de
voortgang alleen op het eigen apparaat, dus iedereen die het spel opent heeft een eigen opvang.

- **Plan en leercurve:** [PLAN.md](PLAN.md)
- **Hosten op de Mac Mini en op GitHub Pages:** [docs/HOSTING.md](docs/HOSTING.md)

## Ontwikkelen

```bash
npm install
npm run dev      # ontwikkelserver met hot reload (ook bereikbaar in je netwerk)
npm test         # tests van de rekenkern en het bewaren
npm run check    # typecheck
npm run preview  # productiebuild + server op http://127.0.0.1:3000
npm run build:pages  # openbare build voor GitHub Pages (pad /rekentafels-game/, zonder server)
```

Handige adressen:

- `#stijl` opent de stijlproef: alle dieren, spullen en verblijven op één pagina.
- `#demo` speelt in een apart demoprofiel met 2000 muntjes, om alles uit te proberen zonder de echte voortgang te veranderen.

## Wat zit erin

- **Oefenen:** per tafel eerst een uitleg (een korte les met voorlezen: wat keer betekent, sprongen
  op de getallenlijn, omdraaien, een trucje voor die tafel en een paar sommen), dan twee vrije
  oefenvormen (Slepen: alle tien antwoorden naar de goede som slepen; Meerkeuze: kies uit vier) en
  4 stappen naar het diploma (Op volgorde, Door elkaar, Omgekeerd, Vlot), plus 6 mixen, de grote mix en een meesterlevel. Sommen die lastig zijn komen vaker terug.
- **Belonen:** muntjes per som, bonussen voor reeksen en sterren, een bijzonder dier (in kostuum,
  goud of regenboog) bij elk diploma, en bij 3, 6 en 10 diploma's een gebouw op het Diplomaplein.
- **Dierenhuis:** 5 kamers en 6 buitenverblijven om te bouwen, uit te bouwen (van 3 naar 5 plekjes)
  en in te richten. Elk dier mag overal wonen. Voeren uit je mandje, en spullen die iets doen als
  je erop tikt (lamp, piano, fontein, aquarium).
- **Inrichten:** 99 spullen (vloer, muur en buiten) die je vrij door de kamer sleept. Meubels
  zakken naar de vloer, schilderijen gaan aan de muur; tikken om te spiegelen of op te bergen.
- **Het dorp:** je gaat erheen met 3 maatjes, en elk gebouw heeft een activiteit: ijsjes maken,
  koekjes bakken, een check-up bij de dierenarts, wassen en accessoires bij de kapper, spelen in de
  speeltuin, kangoeroesprongen in de gymzaal, kunstjes op school, voorlezen in de bibliotheek,
  oogsten op de boerderij, en met diploma's dromen, sterren kijken en een feest op het kasteel.
  Licht rekenen zonder druk; stempels op de Dorpspas leveren cadeaus op. Zie PLAN.md §3.4.
- **Plakboek en paspoort:** alle dieren verzamelen, een naam geven, en in het paspoort zien wat een
  dier lekker vindt, draagt, kan en heeft gehaald.
- **Voor ouders** (tandwiel, achter een som): voortgang, lastige sommen, tafelvolgorde,
  geluid/muziek en back-ups (de server bewaart 30 dagen een
  dagelijkse kopie, en een extra kopie voordat er iets overschreven wordt). Terugzetten kan ongedaan gemaakt worden.
- **Apparaten:** gemaakt voor iPad en computer. Op een telefoon komt eerst een melding dat het spel daar
  beter op werkt.

## Opbouw

| Map | Inhoud |
|---|---|
| `src/lib/` | Spelkern: rondes, beloningen, catalogus, koop- en inrichtregels, het dorp (`village.ts`, `books.ts`, `stars.ts`), opslag/back-up, geluid |
| `src/art/animals/` | Babydieren als SVG |
| `src/art/decor/` | Alle spullen (vloer, muur, buiten); `DecorArt` kiest de tekening, `DecorFx` tekent wat ze doen als je tikt |
| `src/art/treats/` | IJsjes, koekjes en oogst voor het mandje |
| `src/art/scenes/` | Kamers, buitenverblijven, het dierenhuis en het dorp |
| `src/components/` | Knoppen, panelen, cijfertoetsenbord en andere UI-onderdelen |
| `src/screens/` | Huis, dorp, kamer, winkel, oefenen, rekenscherm, plakboek, ouderscherm en stijlgids |
| `src/screens/village/` | Eén scherm per dorpsactiviteit, binnen `ActivityShell` (kop, winkelier, maatjes) |
| `server/` | Kleine Node-server: serveert de app en bewaart de voortgang (`app.js`: de regels, `index.js`: starten) |
| `scripts/` | Installeren en uitrollen op macOS, iconen maken |
