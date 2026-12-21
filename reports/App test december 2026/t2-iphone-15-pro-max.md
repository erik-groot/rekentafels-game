# t2 report: iPhone 15 Pro Max (430x739 portrait, landscape 814x380), Chromium emulation

## 1. Device and coverage
| Area | Status |
|---|---|
| First start (fresh), welcome, naming the kitten | done |
| One full Uitleg lesson (table 1) with a wrong answer | done (no separate 10-sum round) |
| Shop: all 4 tabs, too few coins, buying animals and items, house full | done |
| Building a room (Keuken), IJssalon, extension (Woonkamer 3 to 5) | done |
| Decorating by touch: drag in, move, wall item, flip, store by button and by drag | done |
| Petting, basket, feeding, favourite food | done |
| Plakboek, Verzamelen, passport, renaming | done (moving an animal and toggling accessories in passport: not done) |
| Village with companions: IJssalon, Bakkerij, Dierenkapper, Dierenarts | ijs, bakker done; kapper up to accessory step; dierenarts up to mouth check (not finished) |
| Rotation mid screen, landscape spot checks | done |
| Reload persistence | done |

Seeded state: coins (2000, later 99/150) and the village areas bakkerij, dierenarts, kapper, speeltuin, gymzaal, school, bibliotheek, boerderij. Keuken and IJssalon were bought through the UI. No console errors or page errors in any run.

"clear n/25" below means: n of 25 sample points inside the button that actually hit the button (elementFromPoint).

## 2. Findings
| ID | Sev | Type | Screen | What happens / expected | Steps, evidence, repeat, source |
|---|---|---|---|---|---|
| T2-01 | blocker | layout/bug | All village activities, portrait | The shopkeeper and speech bubble (bottom right) lie on top of the activity buttons and take the taps. Expected: nothing covers buttons. Measured: ijs "Klaar!" 4/25 and centre dead, "Haal eraf" 10/25; bakker "Nog een plaat" 0/25; kapper "Volgende" 0/25, "Strohoed" 0/25, "Terug" 10/25, "Afspoelen" 12/25, "Föhn" 12/25, "Iemand anders" 9/25; dierenarts "Mondje" 5-9/25, "+ Gewichtje" 15/25. The bubble does not go away (checked after 9 s). A child tapping the middle of "Klaar!" gets no response; only a thin top-right strip works. | Dorp, IJssalon, IJsje maken, Hoorntje, 3 flavours, tap centre of "Klaar!". s2.png, m17.png, f1.png, acc-t2.png, m21.png. ijs 3/3, kapper accessory 2/2 (Mimi, Kwak), vet 2/2. `src/screens/village/ActivityShell.svelte`: portrait `.host` is min(60vw,420) with 160x192 art and `pointer-events:auto`, while `main` only reserves min(30vw,250)=129px at the bottom. |
| T2-02 | blocker (landscape) | layout | ijs and kapper, landscape 814x380 | "Klaar!", "Haal eraf", "Terug", "Volgende" are below the screen and scrolling does nothing; bubble and coin pill overlap the accessory tabs ("Op het hoofd" 10/25). Turning back to portrait brings T2-01. | Same flows in t2landscape, or rotate mid screen. L1-ijs.png, L2-acc.png, r1-kap-L.png. 2/2 |
| T2-03 | major | layout | Winkel, portrait | Header is 624px wide in a 430px screen: tab "Bouwen" shows an 11px sliver (x=419-505) and the coin counter is completely off screen. Header cannot be swiped. The shop itself says "Alles is vol: bouw of maak groter", and extensions are on that hidden tab. | Home, Winkel. 13-shop-t2.png, 15-shop-swiped.png, m2.png. 3/3. Landscape is fine. `src/screens/ShopScreen.svelte` header (l.133, l.272) |
| T2-04 | major | layout | Village street, portrait | The 3 companions stand on the bottom buttons and block them: "Wie gaat mee?" 8/50 points clear, "Rekenen en verdienen" 14/50, "Winkel" 24/50. | Dorp, Op pad!. 51-street.png. 2/2. `VillageScreen.svelte` |
| T2-05 | major | layout | Room, portrait | Winkel / Inrichten / Mandje sit over the animals: the middle animal is almost hidden (Saartje 8/25 tappable, Mimi 11/25, Piep 12/25), so petting and feeding it is hard. The room is also cropped left and right with no panning (basket at x=-121, plant half off). | House, Woonkamer with 3 animals. 29-woonkamer.png, m9.png. 2/2 (also after extension, 93-room5.png) |
| T2-06 | major | layout | Inrichten, landscape | Only the floor strip is visible; the wall (and wall items, window) is above the screen, so wall decorations cannot be placed or moved; the hint banner covers an animal. | Woonkamer, Inrichten, rotate. r5-inr-L.png. 2/2 (r5, r7) |
| T2-07 | major | layout | Inrichten, item near a side edge | The "Spiegelen / Opbergen" buttons open partly off screen (left edge: "Spiegelen" cut; right: "Opbergen" cut). | Drag the Klok near an edge, tap it. 42-clockmenu.png, 45-cornermenu.png. 2/2 (both edges) |
| T2-08 | minor | layout | Inrichten, Muur tab with nothing left | "Alles voor de muur staat al in een kamer" is squeezed to one word per line and runs off the bottom. | Place the only wall item, tab Muur. 41-klok.png, 44-corner.png. 3/3. `RoomScreen.svelte .empty` |
| T2-09 | minor | layout | Home, Plakboek, Winkel headers | Home: settings gear cut off from 99 coins with "6 dieren" (right edge 434px at 99, 443 at 150, 455 at 4 digits); "1 dier"/"6 dieren" wraps to 2 lines. Plakboek: heart pill cut off. Back button squeezed to 26px wide in Winkel and Plakboek. | 94-hdr99.png, 94-hdr150.png, 80-album.png. 2/2+ |
| T2-10 | minor | learning/bug | IJsje maken (also dierenarts, bakker code) | After answering wrong and then right before the counting animation ends, the delayed text "2, 4, 6. Probeer het nog eens!" replaces the success text on the next screen ("Wie krijgt het ijsje?" is lost). A child thinks the right answer was wrong. | Wrong answer, then the right one within about 2 s. s7-after.png / s8.png (stays). Seen 1x in ijs, a similar text during the vet measuring step (w4.png, fading). `IceCreamScreen.svelte` countTogether (l.103-109) does not cancel its timeout |
| T2-11 | minor | layout/readability | Village activities, portrait | Speech bubble is about 90px wide, 1-3 words per line, up to 15 lines tall; hard to read for a new reader and the cause of much of T2-01. It also hides the price line "Een bakplaat kost 5 muntjes". | m20.png, v2.png. always |
| T2-12 | minor | accessibility | House, portrait | House labels are 8-11px ("60 muntjes" 8px, "Woonkamer" 9px, "Keuken bouwen" 10px); animals in the house are 9-13px wide. Garden signs are cut off at the screen edges. | 03-home.png, measured with getBoundingClientRect. 2/2 |
| T2-13 | polish | accessibility | various | Tap targets under 44px: lesson close (36px wide), village home button (36px), kapper back (41px), speaker in bubbles (40x40). | measured |
| T2-14 | polish | bug (Dutch) | Uitleg step 3; passport | "1 rijtjes van 3" and "Nog 1 hartjes tot het volgende niveau" (singular needed). | 05-les-omdraai.png, 81-pass.png. 2/2. `LessonScreen.svelte` l.67, `AlbumScreen.svelte` l.134 |
| T2-15 | polish | layout | IJsje maken, kapper | Cone preview and animal portrait overlap the title bar; "Rekenen en verdienen" wraps to 3 lines on home; kapper title wraps to 2 lines. | s2.png, f1.png, 03-home.png |

## 3. What works well
- First start is clear: 3 short welcome cards, name the kitten, one obvious red button; the practice screen proposes "Volgende oefening" with Start.
- Lesson: friendly wrong-answer hint, retry, clear result card with coins and next step.
- Buying: "Waar gaat je eendje wonen?" with room pictures, toast "Kwak woont nu in de Keuken!", "Nog N plekjes vrij", "Nog 20" on unaffordable items, "Muntjes verdienen" shortcut.
- Touch dragging of furniture works, store by dragging back to the bag or "Opbergen" works, clear toasts.
- Feeding by dragging from the Mandje is delightful (star eyes, "Mijn lievelings!", discovery toast).
- Bakker and dierenarts maths (rows of cookies, balance scale with weights) are concrete and fit table learning.
- Rotating keeps the current step and state; after reload coins, animals, names, decor, areas, basket, accessories and stamps were identical.
- Naming is limited to 16 characters and persists.

## 4. Check on a real device (not observable here)
- Safari toolbar reduces the portrait height further; T2-01, T2-04 and T2-05 will likely be worse in a Safari tab (layouts are bottom-anchored).
- Safe-area insets (Dynamic Island, home indicator) against headers and bottom buttons.
- Touch dragging vs Safari's page scroll / back-swipe gesture near edges; hold-to-blow-dry without the long-press callout.
- Sound and "voorlezen" speech.

## 5. Not tested
Speeltuin, gymzaal, school, bibliotheek, boerderij activities; finishing the vet check-up and kapper (Volgende) flows; diploma buildings; outdoor areas and Buiten items placement; a normal 10-sum round; Slepen/Meerkeuze; parent screen; PWA/offline.
