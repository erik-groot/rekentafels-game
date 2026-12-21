# Dierenopvang Tafels: what the test found and what to do next

Based on five test reports (2 iPhone, 2 Mac, 1 iPad) and a second check of every blocker and major against the source and in the running app. All testing was Chromium imitating the devices. Nothing here was seen on a real iPhone, iPad or in Safari.

The five source reports are in this folder (`t1` to `t5`). T1-01 in this plan is finding 01 in the `t1` report, whatever prefix that report uses. The screenshots they name are not in the repository.

## 1. Summary

**On an iPad in landscape, the device it was designed for, the game is in good shape.** The learning route, the keypad and the village activities that were tried there work. Three things need attention:

1. **Progress can be lost.** If the game is still open on a second device, one tap there puts the old save back over the newer one, on the server too. The same happens with two tabs in one browser.
2. **On an iPhone the main exercises get stuck.** On "Slim rekenen", which tables 2 to 9 need for the diploma, the "OK" key is below the screen and the screen cannot scroll.
3. **A few learning and play faults also affect the iPad.** The most important: after table 1, "Volgende oefening" can offer the locked "Meesterlevel" (sums like 6 x 3) to a child who has only learned table 1. No tester reported this; I found it while checking another finding.

### Do this today, no code needed

- Play on **one device at a time**. Before playing on another device, fully close the game or reload the page there. A reload picks up the newer save; just switching back to it does not.
- Download a back-up now ("voor ouders" > "Back-up") from the device with the best progress. On the GitHub Pages version this is the only back-up there is.
- With "Back-up terugzetten", check that you pick the right file. The app accepts any .json file and then wipes everything.
- Let your child play on the iPad in landscape, not on the iPhone, until phase 3 is done.

### The numbers

The testers reported 72 findings. After merging duplicates 54 remain, plus 1 I added: **55**.

| | Blocker | Major | Minor | Polish | Total |
|---|---|---|---|---|---|
| As reported by the testers | 9 | 15 | 30 | 18 | 72 |
| After merging and checking | 3 | 9 | 30 | 13 | 55 |

I lowered the severity of 10 findings and raised 2. No finding was rejected entirely; one claim inside a finding was (section 4).

### Which version of the game loses data?

"Server" is the Mac Mini version with one shared save. "Pages" is the GitHub Pages version, which saves only in the browser.

| Problem | Server | Pages | Can you get it back? |
|---|---|---|---|
| B3: old game on a **second device** overwrites newer progress | Yes | No, devices are not linked | Only from a copy of an **earlier day**. Today's copy is overwritten too |
| B3: old **tab** in the same browser overwrites newer progress | Yes | Yes | Server: earlier day only. Pages: only a back-up you downloaded |
| J1: restoring a wrong .json file wipes everything | Yes | Yes | Same as above |
| J2: first start on a new device while the server is slow or away | Yes | No | Earlier day only |
| N25: offline progress is not sent when the connection returns | Yes, sent late | No | Nothing is lost by itself, but it makes B3 more likely |

## 2. Decisions for you

| # | Question | My recommendation |
|---|---|---|
| D1 | Is the iPhone a real target, and how far? | Yes for **learning in portrait** (phase 3a), then the village (3b). In landscape on a phone, only make sure nothing is out of reach. If the iPhone is not a target, skip phase 3 and show "Speel dit spel op de iPad" on small screens. |
| D2 | Two devices both have new progress. Which one wins? | The server keeps the house, animals and items. Learning progress from both is combined, and coins earned on the other device are added (phase 1). Do not ask the child to choose. |
| D3 | One shared profile, or one per child? | Keep one. Only add profiles if a second child starts playing. |
| D4 | Buying: ask "weet je het zeker?" or offer undo? | A short "Ongedaan maken" button after buying. A question before every purchase becomes a tap children stop reading. |
| D5 | Should tables you switched off also disappear from the mixes? | Yes, from what the game **suggests** and from new questions. Keep the stars already earned. |
| D6 | If your child already got the dragon through the "Meesterlevel" fault, take it back? | No. Your own rule is "nooit straffen". |

## 3. The plan

Effort is relative: S = small and local, M = several files or careful testing, L = the largest pieces here. Codes such as B1 refer to the table in section 4. Each phase can be released on its own.

### Phase 1. Never lose progress

**1.1 Old copies must not overwrite newer ones (B3, J2, N25). Effort L, risk medium.**

- *What you see:* rooms, animals and coins vanish after the game is opened somewhere else. Reproduced: device A buys the Speelkamer (900 to 750 coins), old device B toggles the sound, and the server and today's copy are back at 900 coins without the room.
- *Cause:* `persist()` stamps the complete old state in memory with the current time (`src/lib/game.svelte.ts:55-67`). "Newest wins" (`pickNewer` in `src/lib/save.ts`) then picks the wrong one. The game checks the server only once, at start (`src/App.svelte:38`), and the server accepts any save (`server/index.js:57-77`). On a new device, `markOnboarded` (`game.svelte.ts:182-185`) saves an empty game as "newest" if the welcome is finished before the server has answered.

| Option | Good | Not good | Verdict |
|---|---|---|---|
| A. Check the server again when the app becomes visible; newest still wins | Small | Still loses progress after playing offline or on two devices at once | Include, but not enough |
| **B. A plus a version number that the server checks** | An old device can never overwrite silently | Needs a rule for real conflicts | **Recommended** |
| C. Merge everything field by field | Keeps most | Placed items, animals and purchases conflict in many ways | Too much for one family |
| D. Store every action and replay them | Most exact | A rewrite of how the game saves | No |
| E. Ask on screen which save to keep | Simple | A child of 7 has to choose | No |

"Keep the highest number of coins" looks tempting but is wrong: buying something rightly lowers the coins, so the child would keep the item *and* the money.

*How to build B:*

1. The server keeps a version number (`rev`) next to the save and returns it with every GET and PUT. The game sends the `rev` it last saw. If it does not match, the server refuses (409) and returns its current save.
2. **Nothing unsent on this device:** take over the server's save. This is the usual case and also covers the forgotten second device and the new device.
3. **Unsent changes on this device (true conflict):** start from the server's save, keeping its house, animals, items and settings. Combine learning only: highest stars per step and mix, all diplomas, the most recent result per sum, the highest count per day. Then run the existing diploma reward catch-up, and add the animal for any mix newly earned. Coins are the server's coins **plus coins earned here since the last successful save**. That needs a small "earned since last save" counter, raised in `addCoins` and `completeRound`. Items bought only on this device disappear, and because their cost is not subtracted the money comes back.
4. Store the losing save on the server under a separate name, so nothing is ever truly gone.
5. Check again on `visibilitychange` (visible) and `online`, not in the middle of a round. In `pushRemote`, look at the response status; today an error counts as success (`game.svelte.ts:40-52`).
6. For two tabs: listen to the browser's `storage` event and take over the newer save. This part also protects the Pages version.
7. "Welkom" waits for the first server answer, for at most about 3 seconds.
8. Use one `replaceGame()` helper everywhere. `Object.assign(game, newer)` leaves old optional fields such as `royal` in place.

*Watch out for:* a save that arrived while the answer got lost (send a device id so the game recognises its own save); an old app version still in the cache that sends no `rev` (accept it, but first set the current save aside); and restoring a back-up on purpose, which must be allowed to win.

*Accept when:*
- A buys, stale B taps: the server and both devices keep the purchase.
- A buys while B finishes a round offline: afterwards the purchase, B's stars and B's earned coins are all there.
- New device with a 3-second server delay and quick taps through "Welkom": the existing save survives.
- Two tabs, server switched off: the purchase in tab A survives a tap in tab B.
- Buy offline, reconnect, touch nothing: the server has it within a few seconds.

**1.2 Refuse wrong back-up files (J1, N16). Effort S, risk low.**

- *What you see:* choose any .json, confirm, and read "Back-up teruggezet." while everything is gone. Reproduced: 42 rounds became 0 on the device, the server and today's copy.
- *Cause:* `parseSave` fills in everything that is missing (`src/lib/save.ts`). That is right for old saves, but `restoreSave` uses it without checking that the file is a save (`game.svelte.ts:188-194`).
- *Fix:* add a strict `isSave()` used only for restoring: known version, numeric `updatedAt` and `coins`, and `steps` or `areas` present. Test it with real version 1 files. Show what is in the file before confirming ("42 rondes, 2 diploma's, 900 muntjes"). Keep the current save first, so there is an "Ongedaan maken". Refresh `houseName` after a restore (`ParentScreen.svelte:93`).
- *Accept when:* `{}` and a `package.json` give a clear Dutch message and change nothing; back-ups from every older version still work; the house name is right after a restore.

**1.3 A safer copy of today (part of B3 and J1). Effort S, risk low.**

- *Cause:* every save overwrites today's copy (`server/index.js:34-39`), so a mistake made today destroys the best copy of today.
- *Fix:* before a restore, and before a save with clearly less progress (fewer rounds or diplomas), first set the current one aside as an extra copy. The copy list only recognises plain dates (`DATE_RE`), so it must learn the new names. Also use the Dutch date; copies now follow UTC, so play just after midnight lands on the previous day.
- *Accept when:* after a mistaken restore the state from just before it is in the list and can be put back.

### Phase 2. Learning and play faults that also affect the iPad

Mostly small changes with a direct effect for your child.

**2.1 Never suggest a locked level (J3, N6). Effort S, risk low.**

- *What you see:* the child finishes all steps of table 1, does a Meerkeuze round the same day and reads "Volgende: Meesterlevel". It asks sums from tables never learned. Even with 3 mistakes it gave a star and a dragon. No parent setting is needed to trigger this.
- *Cause:* the last line of `nextLevel` returns "meester" even when it is locked (`src/lib/learn.ts:254`). This is reached when all steps are done but the diploma must wait a day. After practice only one table is considered (`src/screens/PlayScreen.svelte:317`), so this happens quickly. By the code the same can happen after a diploma when no mix is open yet.
- *Fix:* let the fallback be "Door elkaar" of the current table, or a practice form. Line 317 should first look at this table and then at the other visible tables. Add a `levelUnlocked` check where a level starts. Pass the hidden tables on to the mix choice (`learn.ts:250, 253`) and to `reviewFacts` (D5).
- *Accept when:* a test over many states (table order, hidden tables, steps done today) never returns a locked level; with only table 10 on, no 9 x 2 appears.

**2.2 The Speeltuin and Boerderij must open when tapped (J4). Effort S, risk low.**

- *What you see:* tapping the playground or field does nothing; only the name sign works. Measured: 2 of 60 points respond on the Speeltuin and 0 of 60 on the field.
- *Cause:* the miniature ignores taps (`AreaScene.svelte:218-219`) and its frame has no fill (`VillageWorld.svelte:124-140`).
- *Fix:* a transparent rectangle over the whole plot, as unbuilt plots already have.
- *Accept when:* any tap inside the frame enters, and dragging the street still works.

**2.3 Small repairs for the iPad. Each S, low risk.**

| Item | What you see | Cause and fix | Accept when |
|---|---|---|---|
| N14 | After a correct answer: "2, 4, 6. Probeer het nog eens!" | Counting timers keep running (`IceCreamScreen.svelte:100-109`, `BakeryScreen.svelte:80-88`, `VetScreen.svelte:107-115`). Stop them on an answer and when leaving | Wrong, then quickly right: the success text stays |
| N18 | "Stoppen" is asked while the round finishes behind it | The timer to the next question is not stopped (`PlayScreen.svelte:227, 262`). Stop it when the question opens; "Doorgaan" resumes | The result never appears over the question |
| N11 | "1 rijtjes", "1 groepjes", "Nog 1 hartjes" | Add one singular/plural helper (`LessonScreen.svelte:67, 112`, `src/lib/lesson.ts:202`, `AlbumScreen.svelte:134`) | The texts are right for 1 and 2, also when read aloud |
| N27 | The explanation after a mistake is pale pink on cream (contrast 2.35 to 1) | Add a darker pink for text only, such as `#c23a63` (4.65 to 1) | At least 4.5 to 1 |
| N28 | 7 x 1 is drawn as one tall box while the text says "7 groepjes van 1" | Draw separate boxes (`ArrayVisual.svelte:69-84`) | 7 x 1 shows seven boxes |
| N30 | The gap to split the dots is only 20 px high | Make the tap area larger, invisibly (`ArrayVisual.svelte:159-167`) | At least 36 px, without overlap |
| N26 | Dragging sideways from the backpack does nothing | A drag must be fairly steep (`RoomScreen.svelte:165-168`). Only treat it as scrolling if the list can scroll | A flat drag places the item when nothing can scroll |
| N8 | A double tap buys two; no way back | Block the button briefly after buying and add "Ongedaan maken" (D4) (`ShopScreen.svelte:84-98`). Let the child see and name a new animal | A double tap buys one; undo returns item and coins exactly |

### Phase 3. Make the iPhone usable (depends on D1)

There is one shared cause. Screens have a fixed height with scrolling switched off (`src/app.css:44-50`), while their contents have fixed or growing sizes. **Do not repair this screen by screen with extra exceptions.** Build one pattern, *header / scrollable middle / action buttons that always stay visible*, and reuse it.

#### 3a. Learning

**3.1 Exercise screen (B1, N1). Effort L, risk medium, because it also changes the iPad screen.**

- *What you see:* "Slim rekenen" cannot be answered, "Hoe dan?" pushes "OK" away, and the X is covered as well. In phone landscape "Verder" disappears after a mistake. In 10 questions of table 2, "OK" was completely off screen 8 times on 375x667 and 390x664, 5 times on 430x739 and never on 393x852 (partly 4 times). On an iPad in **portrait** "OK" is cut at the bottom but works, and the X is mostly covered.
- *Cause:* card and keypad are stacked and centred with no limit (`PlayScreen.svelte:560-567, 861-869`), and the keys take their height from their width (`NumPad.svelte:71`).
- *Fix:* three rows: header, card, keypad. The card takes what is left and scrolls inside. Keys get a height that suits the screen, at least 44 px. Shrink the dot picture on small screens. In landscape use two columns. "Verder" sticks to the bottom of the card. Use `100dvh` for Safari's moving toolbar.
- *Accept when:* on all sizes in section 6, for each question form, with and without "Hoe dan?" and after a mistake: 0, "OK", X and "Verder" respond at their centre, and the sum can be read. iPad landscape looks the same as now.

**3.2 The other learning screens. Effort M together, risk low.**

| Item | What you see | Where | Accept when |
|---|---|---|---|
| J5 | "Rekenen en verdienen" is cut off below 423 px; the gear for "voor ouders" is (almost) out of reach with a few animals and coins, and with it the back-up | `HouseScreen.svelte:61-97, 156-179`: let the header wrap, icons only | The gear works at 375 px with 9999 coins and 20 animals |
| J8 | Uitleg: answers and hint are below an unmarked scroll edge; in landscape every action button is hidden | `LessonScreen.svelte:391-400, 433, 530-534`: keep the action and answers fixed, scroll the rest | All answers for 8 x 7 are visible on 375x667 |
| J9 | Landscape: "Naar het huis" on the result card is off screen | `RoundResult.svelte:216-242`: let the backdrop scroll, keep buttons visible | All three buttons work at 667x375 |
| N2, N9, N10 | Table list squashed; Slepen runs over the right edge; lesson dots hidden | `LearnScreen.svelte:541, 585-589`; headers of `DragScreen` and `LessonScreen` | Nothing passes the edge at 375 px; the X is 44 px |

#### 3b. Shop, village and rooms

| Item | What you see | Cause and fix | Effort | Accept when |
|---|---|---|---|---|
| B2, N15 | The shopkeeper covers "Klaar!"; in landscape it is off screen. Speech bubble is 90 px wide | `ActivityShell.svelte:103-130, 181-205`: the figure must not catch taps; on a phone give the bubble its own row and hide the figure in landscape | M | "Klaar!", "Haal eraf" and "Volgende" work at their centre in every activity |
| J6 | The "Bouwen" tab and coin counter are off screen | `ShopScreen.svelte:133-142, 272-302`: let the header wrap | S | Tab and coins visible at 375 px |
| J7 | Walking pets block "Rekenen en verdienen" and "Wie gaat mee?" | `Walkers.svelte:18-33` lies above the footer: place the pets higher or let taps pass | S | All footer buttons work with 3 pets |
| N3, N4, N5, N13 | Buttons cover animals; the wall is out of view in landscape; "Opbergen" half off screen; text squashed | `RoomScreen.svelte:261-272, 314, 347-359, 507-516, 618-625`: footer below the scene, keep tools inside the screen | M | Each animal can be petted; tools fully visible near an edge |
| N12 | House labels are 5 to 11 px | Labels shrink with the drawing: set a minimum size or show the name on tap | S | At least 12 px |

### Phase 4. Mac, keyboard and parent screen

All minor or polish. None of it blocks play. Effort S unless noted.

- **N7:** a normal mouse wheel and dragging do nothing in the house and village (`HouseScreen.svelte:145-155`, `VillageScreen.svelte:123-133`). Turn vertical wheel movement into horizontal scrolling and add two arrow buttons. A trackpad already works.
- **N17:** Enter on the X also submits the answer, and Enter on a focused key does nothing (`NumPad.svelte:28-51`). Skip focused buttons in the window listener and add a normal click.
- **N19:** give the dialogs focus and close them with Escape; keep focus inside "Welkom". One change in `Sheet.svelte`, plus the quit dialog and `Welcome.svelte`. Effort M.
- **N21, N22, N23, P5, P8, P9:** parent screen: show the explanation next to the tapped sum; Enter saves the house name with a confirmation; screen readers hear results; name the table on each button; say which order of a sum is weak; "op dit apparaat" instead of "op deze iPad"; explain why the last table cannot be switched off.
- **P7:** the star total also counts hidden "Uitleg" stars (`ParentScreen.svelte:44`). Leave them out.
- **N24:** browser Back leaves the game. Catch it once and return to the house. Effort M. In the iPad home-screen app this is probably rare, so check there first.

*Accept when:* a wheel mouse reaches the Kasteel; a full round and quitting work with the keyboard alone; each dialog closes with Escape; a changed house name survives Enter.

### Phase 5. Finishing touches, when you are in the file anyway

N29 (book pictures should show what the text counts), P1 (tap areas under 44 px), P2 (make the coin sum on the result add up), P3 (mascot cut off), P4 (cone and portrait over the title), P6 (pale text on the parent screen), P10 (ruler numbers), P11 (mascot cut off in Slim rekenen), P12 (an 8-kilo kitten), P13 (picture for "neem de helft").

*Accept when:* a new screenshot of each screen no longer shows the problem.

### Not now, or not at all

- Accounts, a database, or live play on two devices together.
- Full merging or an action history of the save (options C and D).
- A separate phone version. The shared pattern in 3.1 is enough.
- Full keyboard control of the drawn house and village (N20). It is much work for a game played by touch; the main buttons are already reachable.
- Realistic weights (P12), unless you want them for a lesson on kilos.

## 4. All findings

Verdict: **confirmed** = I reproduced it, saw it in the tester's screenshot, or found it in the code. **Adjusted** = real, but with a different severity. **Tester-reported** = not checked separately. Phones = both iPhones.

### Blockers (3)

| ID | Finding | From | Devices | Verdict |
|---|---|---|---|---|
| B1 | Exercise screen too tall: "OK", X or "Verder" out of reach | T1-01, T1-02, T1-03 | Phones; iPad portrait partly | Confirmed. On iPad portrait it is ugly but playable |
| B2 | Village buttons covered or off screen | T2-01, T2-02 | Phones | Confirmed for ice cream; the other activities share the same shell. Optional content, so it comes after learning |
| B3 | An old device or tab overwrites newer progress | T4-01, T4-02 | All; see the table in section 1 | Confirmed. Two tabs also with the server unreachable, which is how Pages works |

### Majors (9)

| ID | Finding | From | Devices | Verdict |
|---|---|---|---|---|
| J1 | Restoring a wrong .json wipes everything | T3-01 | All | Adjusted from blocker: a parent must pick a wrong file and confirm. Still major, because the damage is complete |
| J2 | New device plus slow server: the empty game wins | T4-03 | All, server only | Adjusted from blocker: rare. At normal speed the save arrives before "Welkom" can be finished |
| J3 | The locked "Meesterlevel" is suggested and rewarded | New | All | Found and reproduced in this check |
| J4 | Speeltuin and Boerderij do not respond to a tap | T5-01 | All | Confirmed |
| J5 | Home header and main button cut off; gear hard to reach | T1-08, T2-09 | Phones | Confirmed. T2-09 raised from minor: it blocks the back-up |
| J6 | Shop tab "Bouwen" and coins off screen | T2-03 | Phones | Confirmed. Building from the house still works; "Uitbouwen" is only here |
| J7 | Walking pets block the street buttons | T2-04 | Phones | Confirmed, already with 2 pets |
| J8 | Uitleg: answers and actions hidden | T1-05, T1-06 | Phones | Confirmed. **Rejected part:** "Verder" is not greyed out; that button is never disabled |
| J9 | Result card buttons off screen in landscape | T1-09 | Phones | Confirmed |

### Minors (30)

| ID | Finding | From | Devices | Verdict |
|---|---|---|---|---|
| N1 | Card covers dots and X; bottom keys clipped | T1-07, T1-12, T4-09 | Phones, small Mac window | Confirmed. T1-07 adjusted from major: "Verder" stays visible |
| N2 | Table list squashed, buttons over the edge | T1-04 | Phones | Adjusted from major: the buttons still work |
| N3 | Room buttons cover animals | T2-05 | Phones | Adjusted from major: part of each animal still responds |
| N4 | Wall out of view when decorating in landscape | T2-06 | Phones | Adjusted from major: turning the phone solves it |
| N5 | "Spiegelen" / "Opbergen" half off screen | T2-07 | Phones | Adjusted from major: still partly tappable |
| N6 | Switched-off tables come back in mixes | T3-02 | All | Adjusted from major: only tables the child already practised |
| N7 | Mouse wheel and dragging do nothing | T4-04 | Mac | Adjusted from major: trackpad and sideways scrolling work |
| N8 | Buying is immediate, a double tap buys two | T4-05, T5-06 | All | Confirmed. T4-05 adjusted from major: limited cost, the button does what it says |
| N9 | Slepen runs over the right edge | T1-10 | Phones | Confirmed |
| N10 | Lesson dots and X squeezed | T1-11 | Phones | Confirmed |
| N11 | "1 rijtjes", "1 groepjes", "1 hartjes" | T1-13, T2-14, T5-04 | All | Confirmed. T2-14 raised from polish: same fault, and it is read aloud |
| N12 | Labels too small | T1-14, T2-12 | Phones | Confirmed |
| N13 | Empty "Muur" text squashed | T2-08 | Phones | Confirmed |
| N14 | Late counting text replaces the success text | T2-10 | All | Confirmed |
| N15 | Village speech bubble very narrow | T2-11 | Phones | Confirmed |
| N16 | Old house name stays after a restore | T3-03 | All | Confirmed in code |
| N17 | Enter does two things, or nothing, in the keypad | T3-04, T3-08 | Keyboard | Confirmed |
| N18 | Quit question and result together | T4-07 | All | Confirmed |
| N19 | Dialogs: no Escape or focus; "Welkom" lets Tab through | T3-05, T3-06 | Keyboard | T3-05 confirmed; T3-06 tester-reported, code agrees |
| N20 | House and village not reachable by keyboard | T3-07 | Keyboard | Tester-reported, code agrees |
| N21 | Explanation of a sum appears out of view | T3-09 | Mac | Confirmed |
| N22 | Enter does not save the house name | T3-10 | Keyboard | Confirmed in code |
| N23 | Nothing is announced to screen readers | T3-11 | All | Confirmed in code |
| N24 | Browser Back leaves the game | T4-06 | Mac, maybe Safari | Confirmed in code |
| N25 | Offline progress is sent late | T4-08 | All, server only | Confirmed |
| N26 | Sideways drag from the backpack is ignored | T5-02 | iPad, phones | Confirmed |
| N27 | Explanation after a mistake is too pale | T5-03 | All | Confirmed: 2.35 to 1 |
| N28 | 7 x 1 drawn as one group | T5-05 | All | Confirmed |
| N29 | Book pictures do not match the text | T5-07 | All | Confirmed |
| N30 | Split gap too thin to tap | T5-08 | Touch | Confirmed in code |

### Polish (13)

| ID | Finding | From | Devices | Verdict |
|---|---|---|---|---|
| P1 | Various tap areas under 44 px, some small text | T2-13, T4-11, T5-09 | All | Tester-reported |
| P2 | Coin sum on the result does not add up | T1-15, T5-14 | All | Tester-reported, code agrees |
| P3 | Animal on the result card cut off | T1-16, T4-10 | Phones, Mac | Confirmed |
| P4 | Cone and portrait over the title bar | T2-15 | Phones | Confirmed |
| P5 | Parent buttons without a table name or state | T3-12 | Screen reader | Confirmed in code |
| P6 | Pale text on parent and practice screens | T3-13 | All | Confirmed; I measured 2.7 to 4.4 to 1 |
| P7 | Star total higher than the visible stars | T3-14 | All | Confirmed in code |
| P8 | 5 x 10 called "nog niet goed" while it is | T3-15 | All | Confirmed; intended, but confusing |
| P9 | "Op deze iPad" on a Mac; last table; gate focus | T3-16 | Mac | Confirmed in code |
| P10 | Ruler numbers run over the edge | T5-10 | All | Confirmed |
| P11 | Mascot cut off in Slim rekenen | T5-11 | iPad | Confirmed |
| P12 | A kitten weighs 8 kilo | T5-12 | All | Confirmed in code |
| P13 | "Neem de helft" does not show halving | T5-13 | All | Confirmed |

Not counted, because nobody confirmed them in use: a swipe over the keypad may type a digit twice (tester 1), and choosing the same back-up file again after "Annuleren" may do nothing (tester 3, from the code at `ParentScreen.svelte:123-134`).

## 5. Check on a real iPhone, iPad and in Safari

**Most important, before phase 1 is called finished:**

1. iPad home-screen app: play, switch away, play on another device, come back and tap once. Is the newer progress kept?
2. Do the home-screen app and Safari on the same iPad each have their own save? They probably do, and that makes them two devices.
3. Pages version: is the save still there after a week or more without playing? Safari can clear browser storage.

**Layout:** room for the exercise screen with Safari's toolbar visible, in both directions; notch and home bar; name field with the keyboard open; whether it is clear that a card can scroll.

**Touch:** dragging against scrolling or swiping back; holding down the föhn; double tap on "Kopen".

**Sound and files:** sound after the first tap; a Dutch "voorlezen" voice; downloading and choosing a back-up inside the home-screen app; the update button.

**Mac Safari:** Tab reaches buttons only with a certain setting; swipe back; a mouse with a normal wheel; VoiceOver.

## 6. What was not covered, and what to automate

**Not or barely tested:** the actual Pages build (only imitated, by blocking the server); the parent screen on phones and iPad; whole diploma rounds by touch; "Vlot", the mixes and "Meesterlevel" on every device; most village activities on phones; offline play by touch; decorating outside; choosing a place for a waiting animal; the iPad in portrait beyond the exercise screen and the first village steps; long use over several days.

**Automated checks worth having.** Unit tests already exist and run at every deploy. There are no server or screen tests yet; Playwright is mentioned in PLAN.md but not installed.

1. *Unit:* wrong files are refused and old saves accepted; `nextLevel` never returns a locked level; the merge rule, including a purchase on either side; singular texts.
2. *Server:* an outdated `rev` is refused; a copy is set aside before a worse save.
3. *Screen sizes:* for 375x667, 390x664, 393x852, 430x739, 667x375, 814x380, 744x1133, 810x1080, 1080x810 and 1440x789, check that 0, "OK", X, "Verder", "Klaar!" and the gear respond at their centre. This would have caught B1, B2, J5, J7 and J9.
4. *Two devices:* A buys, old B taps, nothing is lost. Also with two tabs and the server off.
5. *Village:* a tap in the middle of each plot enters it.

Write the checks for a phase together with that phase. Start with 1, 2 and 4.
