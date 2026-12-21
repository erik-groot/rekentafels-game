# T5 report: iPad (gen 7) landscape 1080x810, plus a short portrait pass

Chromium emulation, not real Safari. Server http://127.0.0.1:4105/. No console or page errors appeared during the session.

## 1. Coverage

| Area | Status | State |
|---|---|---|
| First start (welcome, naming the kitten) | done | fresh |
| Table 1: Uitleg, Slepen, Meerkeuze, Op volgorde, Door elkaar, Omgekeerd, Vlot (wrong answers in Uitleg, Slepen, Meerkeuze, Op volgorde, Omgekeerd) | done | fresh |
| Buy an animal and a rug, build the Tuin, decorate by touch, pet, open Mandje | done | fresh, earned coins only |
| Table 7: Slim rekenen (incl. split task), Door elkaar with "Hoe dan?", Omgekeerd, wrong answers | done | seeded |
| Table 9 Uitleg | partly (up to the trick) | seeded |
| Village: IJssalon, Bakkerij, Dierenarts, Dierenkapper, Speeltuin, Gymzaal, School, Bibliotheek (1 book), Boerderij, Regenbooghuis, Sterrenwacht, Kasteel | done, each once | seeded (600 coins, 10 diplomas, all village buildings, 4 animals) |
| Dorpspas, Plakboek passport | viewed | seeded |
| Portrait: home, shop, practice list, table sheet, Meerkeuze | glance only | seeded |

### Pacing (fresh start, table 1, coins after each activity)
Uitleg 20, Slepen 25, Meerkeuze 30, Op volgorde 58, Door elkaar 95, Omgekeerd 133, Vlot 184. After 3 activities (30 coins) nothing is affordable yet (cheapest animal 45); after 4 activities the child can buy a small animal (45-55); after 7 activities she had bought a bunny (50), a rug (40) and the garden (60). This is a good first session. Table 1 is trivial, so later tables will feel slower. Slepen/Meerkeuze (+5 per round) pay far less than the steps (+28 to +51), so free practice is a weak earner.

## 2. Findings

| ID | Sev | Type | Screen | What happens / expected | Steps and evidence | Repro | Source |
|---|---|---|---|---|---|---|---|
| T5-01 | major | bug | Village street: Speeltuin, Boerderij | Tapping the playground or the farm field does nothing. Only the name sign (and its posts) enters. The other buildings enter from their facade, so a child will tap the picture and conclude it is broken. Expected: the whole plot is tappable. | Dorp, scroll to Boerderij, tap the field at y=530/560/600: still on the street. Speeltuin sand: same; `elementFromPoint` there returns the background hill. Tapping the sign enters. shots/101.png, 127.png | farm 3/3 taps, playground 2/2 | `art/scenes/AreaScene.svelte` `.mini { pointer-events: none }`; outdoor branch of `art/scenes/VillageWorld.svelte` has no hit rect once built |
| T5-02 | minor | usability | Room, Inrichten | Dragging an item from the backpack towards a spot far to the side silently does nothing: the drag counts as scrolling when it is flatter than about 22 degrees, even with nothing to scroll. Expected: the item follows the finger. Way round: tap the item, or drag steeply up. | Drag from (174,735) to (850,600) or (800,620): nothing placed (checked in save). Drag to (300,450): placed. shots/45.png | 3/3 | `screens/RoomScreen.svelte:167-168` |
| T5-03 | minor | accessibility/learning | Play, after a mistake | The most important sentence, e.g. "Je zat er één groepje van 7 naast.", is pink on cream at contrast 2.35:1. "Let op: dit is keer, niet plus..." looks the same. Expected: at least 4.5:1. | Answer 42 to 5x7; computed colours rgb(242,123,155) on rgb(255,241,230). shots/152.png, 158.png | 2/2 | `--pink-deep` #f27b9b (`app.css`) used in `PlayScreen.svelte` |
| T5-04 | minor | learning | Uitleg, table 1, "Omdraaien mag" | "3 rijtjes van 1 zijn net zoveel als 1 rijtjes van 3." Wrong Dutch: "1 rijtje". The line under the dots gets it right, the body (read aloud) does not. | shots/11.png | 2/2 states | `screens/LessonScreen.svelte:67` (spoken line 112 has the same pattern) |
| T5-05 | minor | learning | Play, x1 sums | The picture for "7 x 1" is one tall box with 7 dots, which reads as 1 group of 7, while the text says "7 groepjes van 1". The same goes for "Hoe dan?" on 6 x 1 ("Elk groepje is maar 1."). Expected: 7 separate small boxes. | shots/23.png, 29.png, 31.png | 3/3 | likely `components/ArrayVisual.svelte` |
| T5-06 | minor | usability | Shop | One tap on "Kopen" buys at once: no "weet je het zeker?" and I saw no undo. A young child can spend saved coins by accident. A new animal only gets a toast "Pluis woont nu in de Woonkamer!": no moment to see or name it. | shots/36.png, 40.png | animal 1/1, rug 1/1 | `screens/ShopScreen.svelte:85,94` |
| T5-07 | minor | learning | Bibliotheek, "Tellen op de boerderij" | The text counts 3 chickens with eggs and 4 cows, but the pictures show only the three pets, so there is nothing to count. The answer follows the question at once ("Hoeveel eitjes? Zes!"). Expected: draw the groups and let her think before showing the answer. | shots/book.png | pages 2-4 | `lib/books.ts` |
| T5-08 | minor | accessibility | Slim rekenen, split task | The "splits na N rijen" targets are 127x20 px (rows 37 px apart). Hitting the intended gap is hard for a child. | getBoundingClientRect, shots/155.png | 2/2 | `components/ArrayVisual.svelte:53` |
| T5-09 | polish | accessibility | Various | Targets under 44 px: farm strawberries 33x33, eggs 34x34; read-aloud button in village bubbles 40x40; "Nog eens voordoen" 168x42; Vloer/Muur 77x41; kapper category tabs 145x36. Text under 14 px: kapper prices 13.3, Dorpspas hints and playground labels 12.8, "per sprong" 13.6. | measured | n/a | |
| T5-10 | polish | layout | Dierenarts ruler | The numbers 10-60 run into or past the right edge of the ruler. | shots/86.png | 2/2 views | `VetScreen.svelte` |
| T5-11 | polish | layout | Slim rekenen split task | The mascot is cut off at the bottom (y=615, height 218, screen 810). | shots/155.png, 156.png | 2/2 | |
| T5-12 | polish | learning | Dierenarts | A kitten weighs "8 kilo" and is 28 cm: it teaches an odd sense of weight. Smaller units or heavier animals would be truer. | shots/85-87.png | 1/1 | `lib/village.ts` (probably) |
| T5-13 | polish | learning | "Hoe dan?" 5x7; Uitleg hint | "Je weet: 10 x 7 = 70. Neem de helft." shows only the 5 rows, not 10 rows being halved. In Uitleg the hint "Tel 5 keer 1 verder: 1, 2, 3, …" is hard to follow. | shots/157.png, 15.png | 1/1 | |
| T5-14 | polish | usability | Result screen, free practice | "+5" with below it "10 goed  bonus 5" suggests the 10 correct answers should count too. | shots/21.png | 2/2 | `components/RoundResult.svelte` |

Reading level overall: short, friendly and mostly right for groep 4. The longest bubbles (vet scale instruction, lesson intro of about 30 words) are a lot for a 7-year-old, but read-aloud is offered. The maths I saw was all correct.

## 3. What works well
- The first start is clear: three short cards, naming the kitten, then an obvious "Rekenen en verdienen" button and a "Volgende oefening" card with Start.
- The lesson is hands-on (add groups, jump on the number line, turn the array) and the trick for table 9 is well explained.
- Feedback after a mistake is very good: correct answer, dot picture, a support sum ("14 + 7 = 21"), a specific note for plus instead of times or one group off, and a gentle tone.
- Slim rekenen, including splitting the array yourself, has real learning value.
- Slepen works well by touch, with a clear "1 x 1 is geen 9. Probeer nog eens!".
- Result screens always offer the next step; I found no dead ends.
- Village maths is light and patient: counting along after a wrong answer at the IJssalon and Bakkerij, rows of cookies, balance scale, kangaroo jumps with a self-scrolling number strip, stars in jumps with distractors.
- Favourite food, harvest "Morgen weer", treasure in the sandbox, crown at home and the Dorpspas give variety without pressure.
- Main navigation and keypad targets are large (keys 136x118).

## 4. Check on a real device
- Read-aloud voice (Dutch) for lesson and bubbles; I had no audio.
- Hold-to-föhn: long press may trigger iOS selection or callout.
- Backpack drag (T5-02) and village horizontal scroll with real Safari gestures.
- Name field in the Paspoort and welcome card brings up the iOS keyboard; check nothing important is covered.
- Portrait: bottom buttons on the house become icon-only and the outdoor plots sit partly off-screen.

## 5. Not tested
Tafeldiploma exam, bliksemdiploma, mixes and meesterlevel, the other 5 books and other tables' lessons, placing outdoor and wall items, room upgrades, moving animals, placing the pending diploma animal, village purchases with too few coins, parent screen, offline use.
