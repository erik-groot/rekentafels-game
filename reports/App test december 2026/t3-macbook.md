# t3 report: MacBook (1440x789, mouse and keyboard), keyboard, accessibility, parent screen

Server http://127.0.0.1:4103/, Chromium emulation (not Safari). Date in app: Mon 2026-12-21. Screenshots in `qa/t3/shots/`, scripts `qa/t3/*.js`.

## 1. Coverage
| Area | Status |
|---|---|
| First start as new child (fresh), welcome with keyboard | done |
| Lesson (Uitleg) table 1 with keyboard, full round "Op volgorde" with keys, wrong answer | done |
| Meerkeuze and Slepen with keyboard | partly (one answer / one placement each) |
| Tab order, focus ring, Escape, accessible names, reduced motion, contrast | done on house, album, shop, learn, play, parent |
| Parent: gate, stats, per-table table, all sums, difficult sums, rounds per day, steps | done (seeded state, `seed.js`) |
| Parent: order, hide tables, house name, sound/music toggles, persistence | done (no real audio) |
| Backups: export, restore, broken/invalid files, server day copy | done (seeded) |
| Village activities, room decorating, diploma round | not done |

## 2. Findings
| ID | Sev | Type | Screen | What happens | Expected | Steps | Evidence | Rep. | Source |
|---|---|---|---|---|---|---|---|---|---|
| TN03-01 | blocker | bug | Ouders > Back-up | Restoring any valid JSON object that is not a save (`{}`, `{"foo":"bar"}`, a package.json-like file) wipes all progress and says "Back-up teruggezet." About 1.5 s later the server save AND today's "Dagkopie" are overwritten with the empty state, so "Terugzetten" on today's copy gives 0 rounds. Child sees the welcome screen again. Earlier days' copies would remain (only today existed here). | File rejected ("geen geldige back-up"), nothing changed; pre-restore state kept | Seeded state, Back-up > Bestand terugzetten > choose such a file > OK | 42 rounds / 46 facts / 2 diplomas -> 0/0/0; server day copy 42 -> 0 rounds (p3.js, p4.js); 36-after-unrelated-reload.png, 37-wiped.png | 3/3 | `src/lib/save.ts` `parseSave` accepts any object; `ParentScreen.svelte` `upload`; `server/index.js` `dailyBackup` overwrites same day |
| TN03-02 | major | learning | Ouders > Instellingen / Oefenen | Tables switched off are still asked. With only table 10 on, "Volgende oefening" is "Mix 1" and it asks tables 1 and 2 (e.g. 9 × 2, 6 × 2, 2 × 1). Mixen also lists mixes of off tables. | Off tables never asked (screen says "Zet tafels die ze op school nog niet heeft even uit") | Seeded (table 10 diploma), turn off 1-9, Rekenen > Start | 39-hidden-mix.png; p5.js question lists | 2/2 | `learn.ts` `nextLevel`, `mixUnlocked`, mix `buildRound`; `reviewFacts` also ignores hidden (code only) |
| TN03-03 | minor | bug | Ouders > Instellingen | After restoring a backup, "Naam van het huis" still shows the old name; pressing "Opslaan" overwrites the restored name | Field shows restored value | Restore file with name "Oud Huis", open Instellingen | field "Huis van Noor", saved "Oud Huis", after Opslaan "Huis van Noor" | 2/2 | `ParentScreen.svelte` `let houseName = $state(...)` set once |
| TN03-04 | minor | bug | Play | Type an answer, Tab to the close button, press Enter: the answer is submitted (coin, "Yes!") and the quit dialog opens at once | Enter only opens the dialog | Op volgorde: type 1, Tab to X, Enter | 14-enter-on-x-1.png | 2/2 | `NumPad.svelte` window `onkeydown` does not skip button targets (PlayScreen's own handler does) |
| TN03-05 | minor | accessibility | Quit dialog, table sheet | Escape does nothing and focus is not moved into the dialog. Quit dialog: Escape ignored while focus is on the X (also after opening by mouse click); Doorgaan/Stoppen come after all 12 keypad keys in Tab order. Sheet "Tafel van 2": Tab walks the page behind it; no role=dialog | Focus moves in, is trapped, Escape closes | Open either, press Escape / Tab | 13-esc-on-x.png, 17-sheet-tab.png | 2/2 | `PlayScreen.svelte` `onkeydown` returns for button targets; `Sheet.svelte` has no key handling |
| TN03-06 | minor | accessibility | First start | Welcome overlay does not block the keyboard: Tab goes to Winkel, sound, gear behind it; gear + Enter opens the parent gate before the welcome is done. Name/focus is not moved into the card | Modal overlay | Fresh, Tab to gear, Enter | 02-welcome-focus.png, 05-behind-welcome-1.png | 2/2 | `Welcome.svelte` |
| TN03-07 | minor | accessibility | House (also village) | Rooms, build plots and animals cannot be reached by keyboard: only sound, gear, Winkel, Plakboek, Dorp, Rekenen are tabbable. Mouse works | Rooms/plots focusable with Enter | Tab through house | 04-house-focus.png; role=button with tabindex=-1 and empty onkeydown | 2/2 | `HouseWorld.svelte`, `VillageWorld.svelte` |
| TN03-08 | minor | accessibility | Play keypad | Keypad keys get focus on Tab but Enter/Space on them does nothing (typing digits on the keyboard does work) | Focused key types | Tab to a digit, Enter | answer stays "?" | 2/2 | `NumPad.svelte` only `onpointerdown`, no click handler |
| TN03-09 | minor | usability | Ouders > Alle sommen | "Tik op een som voor meer uitleg": the explanation appears under the 10-row grid, outside the window for top rows, so clicking seems to do nothing | Info visible next to/near the clicked sum | Click 1 × 2 | panel top 870 px, window 789; 26-picked.png | 2/2 | `.picked` after the table |
| TN03-10 | minor | usability | Ouders > Instellingen | Enter in "Naam van het huis" does not save; "Opslaan" gives no confirmation; leaving drops the text silently | Enter saves, short confirmation | Type name, Enter | stored name unchanged | 1/1 (code agrees) | input not in a form |
| TN03-11 | minor | accessibility | Ouders, play, gate | Nothing is announced: no aria-live/role=status anywhere (gate error "Dat klopt niet", "Back-up teruggezet.", right/wrong feedback) | Live region for results | audit p6.js | live regions = 0 on all screens checked | 2/2 | |
| TN03-12 | polish | accessibility | Ouders | Buttons named only "eerder", "later", "Aan"/"Uit" (no table number, no pressed state); tabs have no selected state; focus drops to the page when a moved table reaches the top (button disables) | "Tafel van 3 eerder" etc. | Instellingen with keyboard | p2.js output | 1/1 (code) | `ParentScreen.svelte` |
| TN03-13 | polish | accessibility | Ouders, Oefenen | Low contrast: unpractised sums 2.46:1 (14 px); "Volgende oefening" 3.85:1 (15 px); tab labels and "Nu oefenen" about 4.4:1. Focus ring is a thin 1 px default outline, visible but faint | >= 4.5:1 for small text | computed styles | p6.js; 23-progress-2.png | 2/2 | `.nieuw` colour #a89a8a |
| TN03-14 | polish | usability | Ouders > Voortgang | "sterren" shows 42, but the stars visible in "Stappen in het spel" plus mixes add up to 30: it also counts 3 hidden stars per finished Uitleg (shown as a tick) | Count matches what is shown | seeded | 22 / 25 png | 1/1 | `tableStars` includes lesson step |
| TN03-15 | polish | learning | Ouders > Lastigste sommen | "10 × 5 en 5 × 10, nog niet goed" while 5 × 10 is green (uit het hoofd); likewise 9 × 5 pair where 5 × 9 was never practised | Say which order is weak | seeded | 24-progress-3.png | 1/1 (by design in code) | `parent.ts` `hardestPairs` |
| TN03-16 | polish | usability | Back-up, Instellingen | Heading says "Back-up op deze iPad" on a Mac. The last table that is on cannot be switched off, with no explanation. Gate input is not focused on open | Neutral wording, hint, autofocus | open tabs | 32-backup.png, 29-all-hidden.png, 20-gate.png | 1/1 | `ParentScreen.svelte` |

## 3. What works well
- Typing digits, Backspace and Enter in rounds works; Enter also goes on after a wrong answer. A whole round and the whole lesson can be done by keyboard; welcome and name too.
- Meerkeuze answers and Slepen (Enter on tile, Enter on box) work by keyboard.
- Every visible control checked has an accessible name (0 unnamed). Focus is visible.
- Reduced motion: CSS animations are effectively off (0.01 ms, once).
- Parent numbers matched the seeded data: 42 rondes, 42 sterren (see TN03-14), 2/10 diploma's, 35/46 sommen, every row of "Per tafel", difficult sums, 14-day bars, "Deze week 3 rondes op 1 dag. Vorige week 14 rondes op 5 dagen.", steps and mix stars.
- The four levels differ by pattern/lightness, not only colour.
- Export downloads a complete JSON; restoring it brings everything back and survives reload. Broken JSON, plain text, empty file, `[1,2]`, `null` are rejected without damage.
- Order, hiding, sound and music settings persist after reload; empty house name falls back to "Het Dierenhuis". No console errors.

## 4. Check on a real device
- Safari on Mac: by default Tab skips buttons unless "keyboard navigation" is enabled; test with it on.
- Choosing the same file again after pressing Cancel in the restore confirm: the input value is not cleared on that path (`upload` returns early), so no change event is expected. Code only.
- File download and file picker in the installed iPad app (standalone PWA).
- Actual sound and music toggles; VoiceOver reading of play feedback.
- Day copies are dated in UTC (`server/index.js` `today()`), so play just after midnight lands on the previous date. Code only.

## 5. Not tested
Village activities, room decorating, shop purchases by keyboard, diploma round, mixes beyond one round start, GitHub Pages (no-server) variant of the Back-up tab, demo profile, screen reader.
