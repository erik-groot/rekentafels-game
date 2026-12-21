# TN = t4: iMac / large Mac window (1920x970, mouse and keyboard); also 700x900, 1920x600, 700x600

Chromium emulation, server http://127.0.0.1:4104/. Screenshots are in `shots/`, scripts `s1.js`-`s31.js` next to this file.

## 1. Coverage
| Area | Status | Notes |
|---|---|---|
| First start as new child, 3-step welcome | done | clear, one obvious button each step |
| Full Uitleg (table 1), full round with a wrong answer | done | |
| Reload / close mid-round, browser back/forward, quit dialog | done | |
| Double / rapid clicks: build, buy animal, buy item, answers | done (Meerkeuze rapid clicks not done) | |
| Two tabs, two devices (two browser contexts), stale data, slow or unreachable server at first start | done | server data was seeded |
| Offline mid-session and offline app load with service worker | done | |
| Corrupted localStorage (9 variants, with and without server) | done | |
| Parent screen restore of a daily copy | done (seeded old copy) | download/upload of a file not done |
| Unlocking, mix locks, Mix 1 round, diploma round, Diplomaplein, coin accounting | done (seeded) | Vlot and Slim rekenen rounds not played |
| Mouse: Slepen, decorating, scrolling house/village | done | |
| Performance with a large seeded save | done | |

## 2. Findings
| ID | Sev | Type | Screen | What happens | Expected | Steps | Evidence | Rep. | Source |
|---|---|---|---|---|---|---|---|---|---|
| TN-01 | blocker | bug | saving / sync | A second device that still has the app open with older data overwrites newer progress with any tap. Server and, on its next reload, the first device go back to the old state | Older data never replaces newer progress | A and B open. A builds Speelkamer (server: 750 coins, room present). B (stale) taps the sound button. Reload A: 900 coins, Speelkamer gone | s12.js output; server file read | 2/2 | `src/lib/game.svelte.ts` `persist()` stamps the whole old state with `updatedAt = now`; `syncFromServer` runs only at start (no re-pull on return to foreground); `server/index.js` PUT accepts any `updatedAt` |
| TN-02 | blocker | bug | two tabs / windows | Same on one Mac: tab A builds Keuken (220 coins); in old tab B toggle sound; server and localStorage are back at 300 coins without Keuken | Both tabs stay in step, or the old one cannot write | as described, then reload A | `shots/16-twotabs-lost.png`, s11.js | 2/2 | no `storage` event handling; `persist()` writes the full in-memory state |
| TN-03 | blocker (narrow trigger) | bug | first start on a new or cleared device | If the child clicks through the welcome before the server copy has loaded (GET delayed 3 s), or the server is unreachable at that first start and then returns, the empty profile wins and **wipes the server save** (900 coins, 40 rounds, 2 diplomas become 0) | An empty new profile never replaces an existing server save | Seed server; fresh browser with `/api` delayed or blocked; Verder, Verder, Beginnen!; wait or reload | s12.js "S3b", s13.js "S3" | 2/2 each | `markOnboarded()` calls `persist()`, so the empty save is newest; `pickNewer` compares only `updatedAt`. Today's daily copy is overwritten too (`dailyBackup` rewrites it on every PUT), so only an earlier day can be restored |
| TN-04 | major | usability | house and village | With a normal mouse the house and street cannot be scrolled: wheel does nothing, click-drag does nothing, no arrows, scrollbar hidden. At 1920 px most of the village (5801 px wide: Speeltuin to Kasteel) and the outer garden plots are off screen | Wheel or drag (or arrow buttons) scrolls | Open Dorp on a Mac; turn wheel; drag | s19.js: scrollLeft unchanged for wheel and drag at 1920 and 700; `shots/27-village.png` | 2/2 | `VillageScreen.svelte` / `HouseScreen.svelte` `.scroller` (`overflow-x:auto`, hidden scrollbar, no wheel/drag handler). Trackpad swipe and Shift+wheel not tested; keyboard arrows move 40 px after a click |
| TN-05 | major | usability | Winkel | Kopen buys at once: no confirmation, no undo, no sell-back seen. Double-click on an item buys two (160 to 80 coins, 3x "Grote kussens"). A single click on an animal with one possible home spent 45 coins immediately | A confirm step, or an undo, for spending | Winkel > Binnen > Kopen, double-click | `shots/15-decor-dbl.png`, s10.js | 2/2 | `ShopScreen.svelte` / `buyDecor`, `buyAnimal` |
| TN-06 | minor | usability | everywhere | Browser Back (also the Mac swipe gesture) leaves the app from any screen; a running round is gone and Forward returns to the house. Reload does the same. Coins already earned stay, the round does not count and is not resumed, and there is no warning | Back goes one screen up inside the app; or warn during a round | Start a round, answer a few, press Back or reload | s6.js (URL became the previous page) | 2/2 | `App.svelte` keeps `screen` only in memory, no history entries |
| TN-07 | minor | bug | round, quit dialog | Press X within about 1 s after the last correct answer: "Stoppen met deze ronde? ... de ronde telt dan niet mee" appears, then the round completes anyway and the result covers the dialog (stars and coins counted) | Dialog pauses the round, or does not appear | answer 10th sum, click X at once, wait | s30.js, `shots/42-quit-dialog.png` | 2/2 | `PlayScreen.svelte` `setTimeout(next, wait)` is not cleared on quit |
| TN-08 | minor | bug | saving | Progress made offline is not sent when the connection returns while the app stays open; only at the next change, hide or reload | Retry on `online` | go offline, buy, go online, wait | s15.js: server 300 while local 260, updated only after reload | 2/2 | `game.svelte.ts`, no `online` listener |
| TN-09 | minor | layout | round, 700x900 window | Bottom keypad row (wissen, 0, OK) is partly below the window and cannot be scrolled; after a wrong answer the card covers the X and the progress dots | Everything fits | resize to 700x900, diploma round, give a wrong answer | `shots/700x900-7wrong.png`; OK spans y 831-951 of 900; element at X's centre is the card | 2/2 | `PlayScreen.svelte` `@media (max-aspect-ratio: 1/1)` |
| TN-10 | polish | layout | diploma result, 1920x970 | The top of the diploma animal is cut off by the window edge | Card and mascot fully visible | pass a diploma with 3rd-diploma and bliksem texts (seeded) | `shots/25-diploma-result.png` | 2/2 | `RoundResult.svelte` |
| TN-11 | polish | accessibility | several | Targets under 44 px: Tafels/Mixen and shop tabs 41 px high, Vloer/Muur 41 px, "voorlezen" in the village 40x40, parent fact buttons 37 px | 44 px or more | measured with getBoundingClientRect | s2, s9, s21, s24, s29 | 2/2 | |

## 3. What works well
- Coin accounting matched PLAN.md 3.2 in every case measured: first Uitleg +25; Op volgorde with one mistake +28; flawless Op volgorde +37; Mix 1 +39; Slepen with mistakes +5; diploma round +76 (14 sums, 2 streaks, bonus 8, diploma 25, bliksem 15, leerwinst 10).
- Diploma, Regenbooghuis at the 3rd diploma, pending diploma animals and catch-up of rewards from seeded diplomas all worked. Lock texts on steps and mixes say exactly what is still needed.
- Corrupted or odd localStorage never crashed the app; with a server the server copy is restored, without one it starts fresh.
- Offline: service-worker reload, shop, plakboek, parent gate and starting a round all worked; offline purchases survived and reached the server after reload.
- Double-click on "Bouwen!" charged once; double Enter on answers did not double count.
- Mouse drag in Slepen (wrong drop gives a clear message) and in Inrichten (furniture sinks to the floor) works well. Physical keyboard input for sums is pleasant on a Mac.
- Restoring a daily copy from the parent screen works, with a confirmation.
- Performance: reload with service worker blocked 108 ms (15 animals, everything built), 60-61 fps, only two long tasks of 53-56 ms (village, shop Binnen).
- No page errors; no text under 12 px on the screens checked at 700x900, 1920x600, 700x600.

## 4. Check on a real device
- TN-01: an iPad PWA resumed from the background keeps its old state in memory (no `visibilitychange` re-pull in code), so iPad then Mac then iPad is the likely real route to losing progress.
- Mac Safari: two-finger horizontal swipe in the village may trigger Back at the left edge (`overscroll-behavior: none` is set only in `app.css`, not on the scrollers).
- Mac Safari/Chrome with mouse only: confirm TN-04 and whether Shift+wheel works.
- Safari storage eviction on a device not used for a while, combined with TN-03.
- Audio, voorlezen, installed web app behaviour.

## 5. Not tested
Vlot, Meesterlevel, Omgekeerd and Slim rekenen rounds in full; village activities (ice cream, bakery, vet, gym etc.) and the games inside the Diplomaplein buildings beyond their first screen; uitbouw; placing a waiting diploma animal; renaming/moving animals; backup file download/upload; contrast measurements; rapid clicking in Meerkeuze.
