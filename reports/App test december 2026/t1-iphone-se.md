# Tester t1: iPhone SE (375x667 portrait, 667x375 landscape), learning core

Chromium emulation of the device viewport, touch and user agent. Not real Safari. Screenshots are in `qa/t1/shots/`. "Seeded" means coins/steps were set in the save to reach a table or step.

## 1. Coverage
| Area | Status |
|---|---|
| First start (onboarding, naming the kitten), fresh | done |
| Uitleg, all five parts | done: table 1 to the reward; table 7 (seeded) up to "Nu jij!" |
| Op volgorde, full round with a wrong answer | done (table 1) |
| Slim rekenen, full round | done (table 7, seeded; finished with a hardware keyboard, because touch cannot) |
| Door elkaar + "Hoe dan?" + wrong answer | partly (tables 6 and 7, seeded; single questions, no summary) |
| Slepen: touch drag and tap-tap, right and wrong | done (table 1, full) |
| Meerkeuze | done (table 1 full; tables 2 and 7 in landscape) |
| Round summary and coins | done (portrait and landscape) |
| Landscape | partly: home, practice list, table sheet, Door elkaar, Meerkeuze, Slepen, first Uitleg screen, summary |

## 2. Findings
| ID | Sev | Type | Screen | What happens / expected | Steps | Evidence | Repeat | Source |
|---|---|---|---|---|---|---|---|---|
| TN-01 | blocker | layout/bug | Slim rekenen, portrait | 0, delete and OK are below the screen on every question (OK top y=640 to 753, viewport 667; mostly 0 px visible). The page cannot scroll. The close X is covered by the card. The round cannot be answered or left by touch; only reload helps. Expected: whole keypad and X always visible. | Table 6 or 7 > Slim rekenen (seeded) | 40-q1, 41-slim-*, 80-p-slim6; X hit test = card | 12/12 questions, tables 6 and 7 | `PlayScreen.svelte` (`main` align-content:center, no height limit on card; @media max-height:700 only hides mascot), `NumPad.svelte` (aspect-ratio 1.15 keys), `app.css` overflow:hidden |
| TN-02 | blocker | layout/bug | Door elkaar "Hoe dan?", portrait | Tapping "Hoe dan?" pushes 0 and OK fully off screen (y 666-757) and covers the X. The child asked for help and is now stuck. | Door elkaar > wait 3 s > "Hoe dan?" (seeded) | 50-how, 80-p-how6 | 2/2 (tables 7, 6) | same as TN-01 |
| TN-03 | blocker | layout/bug | Wrong answer on a harder sum, landscape | With the dot picture explanation, "Verder" is at y=422-479 on a 375 px screen. No scrolling. The round cannot continue by touch (X still works, round is lost). | Landscape > table 7 > Door elkaar > answer 7x7 wrong (seeded). Also 6x7 (y 405) | 81-l-wrong-long-1, 70-door-wrong | 2/2 for 7x7 | `PlayScreen.svelte` `.explain` |
| TN-04 | major | layout | Table sheet ("Tafel van N"), portrait | Rows are squashed to one word per line; "Nog eens" and "Oefenen" run off the right edge (right edge 384 of 375). The Uitleg row is 316 px tall. | Rekenen > tap a table | 13-table1, 39-table7sheet, 39b, 39c | 2/2 | `LearnScreen.svelte` `.lesson`, `.steps li` |
| TN-05 | major | layout/learning | Uitleg "Nu jij!", portrait | Card needs inner scrolling with no visual cue. For 8x7 only "49" and "54" show; the right answer "56" and the hint "Nog niet. Tel 8 keer 7 verder" are hidden. For table 1 the hint is cut off too. A child will think there are two choices. | Table 7 > Uitleg > Nu jij! | 60-les7-21/22, 11-les-22; card scrollHeight 643 vs 492 | 2/2 | `LessonScreen.svelte` `.card` overflow-y:auto |
| TN-06 | major | layout | Uitleg, landscape | The card is 200 px high for 404 px of content. On the first screen "Nog een groepje" is not visible and "Verder" is greyed out, so it looks stuck until you find that the card scrolls. | Landscape > Uitleg | 70-lesson | 1/1 seen (measured), not repeated | `LessonScreen.svelte` |
| TN-07 | major | layout/learning | Wrong answer, keypad and Meerkeuze, portrait | The card grows upwards over the progress dots, coins and X. For 7x7 the question itself leaves the top of the screen while the child reads the explanation. Lower answers or keys go off the bottom. | Answer wrong | 30-wrong3, 50-wrong, 40-wrong1, 22-mc-wrong | 4/4 | `PlayScreen.svelte` |
| TN-08 | major | layout | Home, portrait | "Rekenen en verdienen" is cut off (x 254-423 on 375) and reads "Rekener / en / verdiene". The parent gear is half off screen (x 350-401). "1 dier" wraps and the pills touch. This is the main button on the first screen. | Fresh start | 01-start, 04-home | 2/2 | `HouseScreen.svelte` (not opened) |
| TN-09 | major | layout | Round summary, landscape | Card is taller than the screen and the backdrop cannot scroll: "Naar het huis" (y 412-464 of 375) is unreachable, the other two buttons are only partly visible. | Finish a round in landscape | 82-l-end | 1/1 (measured), not repeated | `RoundResult.svelte` `.backdrop{overflow:hidden}` |
| TN-10 | minor | layout | Slepen, portrait | Board, message box, coin counter and the 5th answer column run off the right edge (tiles x 319-384). Tiles remain usable. In landscape tile "49" is partly below the edge. | Open Slepen | 14-slepen, 18-tapsel, 70-drag | 2/2 | `DragScreen.svelte` |
| TN-11 | minor | layout/accessibility | Uitleg and Slepen header, portrait | Progress: only 2 to 3 of the 5 dots are visible. Close button is squeezed to 36x51 (target 44). | Open Uitleg | 10-uitleg1, sheet1 | always | `LessonScreen.svelte`, `DragScreen.svelte` headers |
| TN-12 | minor | layout | Keypad rounds, portrait and landscape | Even without help: the table label covers the second row of progress dots (first question with "Hoe dan?"), and in landscape the bottom keys are clipped (ends y=386 of 375; 411 after "Hoe dan?"). | Door elkaar | 50-q1-3s, 70-door, 70-door-how | 2/2 | `PlayScreen.svelte` |
| TN-13 | minor | bug (language) | Uitleg and wrong-answer text | "1 rijtjes van 3" and "1 × 1 betekent 1 groepjes van 1". Expected "1 rijtje", "1 groepje". | Table 1 Uitleg "Omdraaien mag"; answer 2 on 1x1 | 11-les-15, 22-mc-wrong | 2/2 | `LessonScreen.svelte:67`, `lib/lesson.ts:202` |
| TN-14 | minor | accessibility | Home (and number line in Uitleg) | House and yard labels render at 5.5 to 10 px and are unreadable on this screen. Number-line labels look about 7-8 px (judged from the screenshot). | Home; Uitleg step 2 | 04-home, 11-les-14, 60-les7-14 | always | - |
| TN-15 | polish | learning/usability | Round summary | The breakdown does not add up: "+26" shows "11 goed, bonus 3" and "+10 muntjes" for stars (24). Streak coins are not listed. "11 goed" after a 10-sum round (the repeat counts) may confuse. | Op volgorde with one mistake | 30-end | 2/2 (also Slim: +28) | `RoundResult.svelte:188-191` |
| TN-16 | polish | layout | Summary and practice list, portrait | The kitten on top of the summary is cut off. The "Volgende oefening" text wraps one or two words per line. | - | 20-slepen-done, 30-end, 05-practice | 2/2 | - |

Unconfirmed: keys react on pointerdown, so a swipe starting on the keypad typed "88" (synthetic gesture, once; 41-slim-after-swipe).

Learning note (not a bug, intended per PLAN): right after a mistake the same sum returns with the worked sentence including the answer ("Samen 49"), so the child can copy it.

## 3. What works well
- Three-card onboarding is clear and short; naming the kitten is nice.
- The Uitleg is well built: groups, number line, rotation, the trick, then four tries, one step at a time, friendly wording, reward at the end.
- Wrong answers are kind and specific ("Je zat er één groepje van 7 naast", "dit is keer, niet plus") with a matching dot picture, and the sum comes back.
- Slepen works by touch drag and by tap-tap (target slots light up blue, clear message on a wrong spot).
- Meerkeuze has large buttons and plausible distractors.
- Keypad keys are large (105x91) and respond at once, where they are on screen.
- "Volgende: ..." on the summary gives a clear next step. No console or page errors in any run.

## 4. Check on a real device
- Safari's toolbars reduce the height further than 667/375, so TN-01/02/03/07/09 are likely worse (code: centred content in a fixed, overflow-hidden page).
- Whether inner scrolling of the Uitleg card (TN-05/06) is discoverable on iOS, where no scrollbar shows.
- Safe-area insets in landscape on notched phones; read-aloud voice ("lees voor") and sound.
- Drag in Slepen under real iOS touch handling.

## 5. Not tested
Omgekeerd, Vlot, Diploma, Mixen; full Door elkaar round and its summary; Slim rekenen and most of the keypad in landscape beyond the above; landscape Slepen dragging; parent screen, shop, village; audio; iPhones larger than SE.
