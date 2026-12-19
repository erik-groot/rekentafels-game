# Current learning design of "rekentafels-game" (Dierenopvang Tafels)

Scope: how the app currently works as a learning tool for the multiplication tables (groep 4, age 7-8), as read from the code and docs in `/home/user/rekentafels-game`. Each source is a repository path with a line number (paths relative to the repo root). The Dutch UI text is quoted verbatim. Nothing in the repo was changed, and no web research was done.

Code-size orientation (counted with `wc -l`, 2026-12-18): all `src` .svelte/.ts/.css files come to 20,568 lines. The learning core (PlayScreen, DragScreen, LessonScreen, LearnScreen, learn.ts, lesson.ts, round.ts, rewards.ts, GroupsVisual, NumPad, RoundResult) is 3,203 lines, about 16%. The parent screen is 555 lines. The village (screens/village/*, VillageScreen, village.ts, books.ts, stars.ts) is 4,995 lines, about 24%. House, shop, album, world, catalog, goals and their sheets are 3,790 lines, about 18%. The art (151 SVG components in `src/art`) is 6,242 lines, about 30%.

---

## 1. Which tables, in what order, and how is the child steered?

### Takeaway
Only the tables 1 to 10 exist, and every fact uses factors 1 to 10. There is no ×0, no 0-table and nothing above 10. All tables can be opened freely. Inside a table the steps unlock one after the other. A "Volgende oefening" suggestion follows a default school order (1, 2, 10, 5, 3, 4, 6, 7, 8, 9), which the parent can reorder, and the parent can also hide tables.

### Cited Findings
- `TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`. The default order is `SCHOOL_ORDER = [1, 2, 10, 5, 3, 4, 6, 7, 8, 9]`, with the comment "Volgorde zoals veel methodes het in groep 4 en 5 doen." — [src/lib/learn.ts:102-104](src/lib/learn.ts#L102)
- Every question uses a = 1..10 (`range10`), so 0×b, b×0 and 11/12 facts never occur — [src/lib/learn.ts:201](src/lib/learn.ts#L201), [src/lib/learn.ts:193](src/lib/learn.ts#L193), [src/lib/learn.ts:233](src/lib/learn.ts#L233)
- The saved settings accept only order arrays of length 10 made of valid tables (`isTable`) — [src/lib/save.ts:358-361](src/lib/save.ts#L358)
- New saves start with `settings: { order: [...SCHOOL_ORDER], hidden: [], ... }` — [src/lib/save.ts:159](src/lib/save.ts#L159)
- PLAN rationale: "Veel methodes doen in groep 4 eerst **1, 2, 10, 5**, daarna **3 en 4**, en in groep 5 **6, 7, 8 en 9**. Op het ouderscherm kun je de volgorde instellen, zodat het spel aansluit bij wat ze op school doet." — [PLAN.md:55-56](PLAN.md#L55)
- The table grid in "Oefenen" shows every non-hidden table in the parent's order, and each one opens with a tap. No table is locked — [src/screens/LearnScreen.svelte:36](src/screens/LearnScreen.svelte#L36), [src/screens/LearnScreen.svelte:85-99](src/screens/LearnScreen.svelte#L85)
- Inside a table, step i unlocks when step i-1 has at least 1 star. Step 0 (Uitleg) is always open — [src/lib/learn.ts:108-110](src/lib/learn.ts#L108)
- Practice modes (Slepen/Meerkeuze) are always open: `if (level.type === 'practice') return true;` — [src/lib/learn.ts:122](src/lib/learn.ts#L122)
- `nextLevel()` walks the order. For each table it returns the first step with fewer than 1 star, then the diploma, then a mix that contains this table. After that it returns any unlocked mix below 3 stars, and finally the Meesterlevel — [src/lib/learn.ts:145-157](src/lib/learn.ts#L145)
- The LearnScreen hero shows "Volgende oefening" with a "Start" button for `nextLevel`, and the recommended table is labelled "Nu oefenen" — [src/screens/LearnScreen.svelte:37](src/screens/LearnScreen.svelte#L37), [src/screens/LearnScreen.svelte:71-82](src/screens/LearnScreen.svelte#L71), [src/screens/LearnScreen.svelte:96](src/screens/LearnScreen.svelte#L96)
- After a round, "Volgende" proposes the next step of the same table, or the diploma after Vlot. Otherwise it falls back to `nextLevel` over the visible tables — [src/screens/PlayScreen.svelte:210-220](src/screens/PlayScreen.svelte#L210)
- The parent settings offer the presets "Zoals op school: 1, 2, 10, 5, 3, 4, 6–9" and "Gewoon 1 t/m 10", up/down arrows, and an Aan/Uit toggle per table. Hint text: "Het spel stelt de tafels in deze volgorde voor. Zet tafels die ze op school nog niet heeft even uit." — [src/screens/ParentScreen.svelte:201-218](src/screens/ParentScreen.svelte#L201)
- Mixed levels unlock once every table in the mix has at least 1 star on "Door elkaar" (index 2, `MIXED_STEP`). The Meesterlevel needs 1 star on Grote mix — [src/lib/learn.ts:40](src/lib/learn.ts#L40), [src/lib/learn.ts:116-119](src/lib/learn.ts#L116)
- The mixes are Mix 1 [1,2,10], Mix 2 [2,5,10], Mix 3 [1-5,10], Mix 4 [6,7], Mix 5 [8,9], Mix 6 [6-9], Grote mix (all) and Meesterlevel (all, `master: true`) — [src/lib/learn.ts:65-74](src/lib/learn.ts#L65)
- The child reaches practice from the house through the button "Rekenen en verdienen" — [src/screens/HouseScreen.svelte:96](src/screens/HouseScreen.svelte#L96)

### Inferences
- The steering is "suggest, don't force". A child can open table 9 on day one and do its Uitleg and steps. Only the order of steps within a table and the mixes are gated.
- Hidden tables are only dropped from the LearnScreen grid and from the suggestions. Village maths uses its own `knownTables` rule (see §8).
- PLAN §2.3 says mixes open when the tables "minstens stap 3 hebben gehaald" ([PLAN.md:59](PLAN.md#L59)), but the code checks index 2 = "Door elkaar". That is official step 2 in the PLAN table, or step 3 when Uitleg is counted. The wording differs, the behaviour does not.

### Gaps
- I found no rationale in the repo for leaving out ×0, or the 0, 11 and 12 tables.
- Nothing in the code shows whether the child actually follows the suggested order. There is no usage log.

---

## 2. Goals ("doelen"), diploma steps and exact mastery criteria

### Takeaway
Each table has 5 steps: Uitleg, Op volgorde, Door elkaar, Omgekeerd and Vlot. Then comes a diploma. A step is passed with at least 1 star, and any finished round earns at least 1 star, so in practice a step is passed by finishing one round of it. The diploma is one error-free round of the 10 facts of that table in random order. There is no time criterion, no multi-session or multi-day criterion, and no link to the per-fact Leitner mastery. Daily and weekly goals were explicitly not built.

### Cited Findings
- `STEPS`: 'Uitleg' ("Wat betekent keer, en een handig trucje"), 'Op volgorde' ("De tafel van boven naar beneden"), 'Door elkaar' ("Dezelfde tafel, door elkaar"), 'Omgekeerd' ("Welk getal mist er?"), 'Vlot' ("Door elkaar en snel, voor bliksemsterren") — [src/lib/learn.ts:30-36](src/lib/learn.ts#L30)
- Star formula `roundStars`: 0 mistakes → 3, ≤2 mistakes → 2, otherwise 1. For speed rounds the result is min(base, speed), with speed 3 if ≥80% of answers are "fast", 2 if ≥50%, else 1 — [src/lib/learn.ts:260-265](src/lib/learn.ts#L260)
- Unlock rule: `stepStars(p, table, step - 1) >= 1` — [src/lib/learn.ts:108-110](src/lib/learn.ts#L108)
- Diploma unlock: all 5 STEPS (including the Uitleg) have ≥1 star — [src/lib/learn.ts:112-114](src/lib/learn.ts#L112). The test confirms it: `[1,1,1,0,1]` is not enough, `[1,1,1,1,1]` is — [tests/learn.test.ts:63-75](tests/learn.test.ts#L63)
- Diploma round: `shuffle(range10()).map(a => ({ a, b: table, kind: 'normal' }))`. That is exactly the 10 facts of the table, no review facts, typed on the NumPad — [src/lib/learn.ts:205-207](src/lib/learn.ts#L205)
- Diploma pass: `const passed = mistakes === 0 && !p.diplomas.includes(level.table);` — [src/lib/learn.ts:270-274](src/lib/learn.ts#L270). Test: "diploma alleen foutloos" — [tests/learn.test.ts:132](tests/learn.test.ts#L132)
- PLAN: "**Tafeldiploma:** de hele tafel door elkaar, foutloos." — [PLAN.md:44](PLAN.md#L44)
- PLAN: "Elke officiële stap haal je met 1 tot 3 sterren." — [PLAN.md:21](PLAN.md#L21)
- The Uitleg always records 3 stars when it finishes: `completeRound(level, 3, mistakes, bonus)`. PLAN: "Klaar is klaar: de uitleg telt als gehaald (er zijn geen sterren om te jagen)" — [src/screens/LessonScreen.svelte:164-169](src/screens/LessonScreen.svelte#L164), [PLAN.md:34-35](PLAN.md#L34)
- Only new stars count (max of old and new) — [src/lib/learn.ts:275-281](src/lib/learn.ts#L275)
- In a normal round, mistakes count only on the first attempt. A retry does not add a mistake (`mistakes += q.retry ? 0 : 1`) — [src/screens/PlayScreen.svelte:175](src/screens/PlayScreen.svelte#L175)
- A failed diploma shows "Bijna!" and "Voor het diploma moet alles in één keer goed. Je had er {mistakes} fout. Probeer het nog eens!" — [src/components/RoundResult.svelte:65-66](src/components/RoundResult.svelte#L65), [src/components/RoundResult.svelte:119-120](src/components/RoundResult.svelte#L119)
- Passing the diploma shows "Diploma gehaald!" and "Je kent de hele tafel van {table}! Als beloning krijg je een {dier} en 25 muntjes." — [src/components/RoundResult.svelte:61-62](src/components/RoundResult.svelte#L61), [src/components/RoundResult.svelte:110-113](src/components/RoundResult.svelte#L110)
- The LearnScreen describes the diploma as "De hele tafel in één keer goed. Je verdient een {dier}!", or while it is locked: "Bekijk de uitleg en haal bij elke stap een ster." — [src/screens/LearnScreen.svelte:180-184](src/screens/LearnScreen.svelte#L180)
- Mix stars use the same `roundStars`. Mixes do not contribute to the diploma — [src/lib/learn.ts:282-284](src/lib/learn.ts#L282)
- PLAN: "Dag- en weekdoelen (cadeaukistjes, verrassingseieren) zijn op verzoek **niet** gebouwd." — [PLAN.md:106](PLAN.md#L106)
- Per-fact "mastery" exists separately (Leitner box 0-4, see §6), and the parent screen treats box ≥3 as "zit goed" — [src/screens/ParentScreen.svelte:30](src/screens/ParentScreen.svelte#L30). The diploma never checks this.

### Inferences
- The minimum path from zero to a diploma fits in one sitting: the Uitleg (4 quiz items), 4 steps × 10 items, then 10 diploma items. That is about 55 questions plus retries, and with 1-star passes any number of errors is allowed on the steps.
- "Diploma gehaald" ("Je kent de hele tafel") is based on one error-free run with no time limit. Counting on, or skip-counting from the start of the table, would be enough to pass. Nothing separates understood, derived or automatised knowledge.
- Vlot is the only step that touches fluency, and it needs only 1 star (any finish) to unlock the diploma. The speed condition therefore never gates anything.

### Gaps
- There is no documented reason why steps need only 1 star, or why the diploma has no time or retention requirement.

---

## 3. What the Uitleg (lesson) teaches: texts, visual models, strategies

### Takeaway
The Uitleg is a 5-page tap-through lesson with optional Dutch text-to-speech. The pages are: (1) the meaning of × as equal groups (dots in coloured groups), (2) repeated addition and skip counting on a number line, (3) commutativity with a rotatable array ("rijtjes"), (4) one strategy ("handig trucje") per table, worked out step by step on a single example, and (5) a 4-item multiple-choice quiz with a groups picture, a skip-counting hint and retry. Most of the strategies build on known facts (doubling, ×5 as half of ×10, ×9 = ×10 − ×1, ×6 = ×5 + ×1, ×7 = ×5 + ×2). They are shown once per table and never again elsewhere in the app.

### Cited Findings
- Lesson structure: `PAGES = ['groups', 'hops', 'flip', 'trick', 'quiz']`. The header comment reads "1. Wat betekent keer? (groepjes) 2. Steeds b erbij (getallenlijn) 3. Omdraaien mag (rijtjes) 4. Een handig trucje 5. Nu jij! (vier sommen)" — [src/screens/LessonScreen.svelte:2-5](src/screens/LessonScreen.svelte#L2), [src/screens/LessonScreen.svelte:24](src/screens/LessonScreen.svelte#L24)
- The example uses 3 groups, or 4 for the table of 3 ("anders is omdraaien saai") — [src/lib/lesson.ts:7-8](src/lib/lesson.ts#L7)
- Page 1 text: title "Wat betekent keer?", body "`{ex} × {b}` betekent: `{ex}` groepjes van `{b}`. Het eerste getal zegt hoeveel groepjes er zijn. Het tweede getal zegt hoeveel er in elk groepje zitten." — [src/screens/LessonScreen.svelte:54-58](src/screens/LessonScreen.svelte#L54)
- Page 1 interaction: the button "Nog een groepje" adds a group (from 1 up to ex). Speech after each tap: "`{n}` groepjes van `{b}` is `{n·b}`", and at the end "… Dus `{ex}` keer `{b}` is `{ex·b}`." The line shows "{n} groepjes van {b} = {n·b}", then the big sum `ex × b = …` — [src/screens/LessonScreen.svelte:92-97](src/screens/LessonScreen.svelte#L92), [src/screens/LessonScreen.svelte:229-238](src/screens/LessonScreen.svelte#L229)
- Page 2 text: title "Steeds `{b}` erbij", body "Bij elke som van de tafel komt er een groepje van `{b}` bij. Spring maar mee op de getallenlijn: elke sprong is `{b}`." — [src/screens/LessonScreen.svelte:59-63](src/screens/LessonScreen.svelte#L59)
- Page 2 visual: an SVG number line from 0 to 10·b with ticks at multiples of b (and unit ticks when 10·b ≤ 50). The child taps "Spring!" up to 10 times, and each tap draws a coloured arc labelled "+b". Speech: "`{n}` × `{b}` = `{n·b}`", and at 10: "Dat is de hele tafel van `{b}`!" — [src/screens/LessonScreen.svelte:99-107](src/screens/LessonScreen.svelte#L99), [src/screens/LessonScreen.svelte:183-188](src/screens/LessonScreen.svelte#L183), [src/screens/LessonScreen.svelte:240-262](src/screens/LessonScreen.svelte#L240)
- Page 3 text: title "Omdraaien mag", body "`{ex}` rijtjes van `{b}` zijn net zoveel als `{b}` rijtjes van `{ex}`. Dus `{ex} × {b}` is hetzelfde als `{b} × {ex}`. Zo ken je meteen sommen uit andere tafels!" — [src/screens/LessonScreen.svelte:64-68](src/screens/LessonScreen.svelte#L64)
- Page 3 visual: a grid array (`.array` with `--cols`), rows coloured by row or column. The button "Draai om" swaps rows and columns. Speech: "`{b}` rijtjes van `{ex}` is ook `{ex·b}`" — [src/screens/LessonScreen.svelte:109-113](src/screens/LessonScreen.svelte#L109), [src/screens/LessonScreen.svelte:263-274](src/screens/LessonScreen.svelte#L263)
- Page 4: title "Handig trucje: {trick.title}", body = trick.text. The steps are revealed one per tap with "Laat zien", and the "extra" weetje shows at the end — [src/screens/LessonScreen.svelte:69-70](src/screens/LessonScreen.svelte#L69), [src/screens/LessonScreen.svelte:115-124](src/screens/LessonScreen.svelte#L115), [src/screens/LessonScreen.svelte:275-282](src/screens/LessonScreen.svelte#L275)
- The tricks per table all use the example 6 × b, or 7 × 6 for the table of 6 — [src/lib/lesson.ts:22-24](src/lib/lesson.ts#L22):
  - ×1 "Het getal blijft hetzelfde": "Keer 1 is makkelijk: 6 groepjes van 1 is gewoon 6.", extra "Wat je ook keer 1 doet, het antwoord is altijd dat getal zelf." — [src/lib/lesson.ts:26-32](src/lib/lesson.ts#L26)
  - ×2 "Het dubbele": "Keer 2 is het dubbele: tel het getal bij zichzelf op." Steps `6 × 2`, `6 + 6`, `= 12`. Extra "Alle antwoorden van de tafel van 2 zijn even getallen." — [src/lib/lesson.ts:33-39](src/lib/lesson.ts#L33)
  - ×3 "Het dubbele en nog één keer": "Keer 3: neem eerst het dubbele, en tel het getal er dan nog één keer bij." — [src/lib/lesson.ts:40-45](src/lib/lesson.ts#L40)
  - ×4 "Twee keer verdubbelen": "Keer 4: verdubbel het getal, en verdubbel het dan nog een keer." — [src/lib/lesson.ts:46-51](src/lib/lesson.ts#L46)
  - ×5 "De helft van keer 10": "Keer 5 is de helft van keer 10. Keer 10 is makkelijk, en dan neem je de helft." Extra "De antwoorden van de tafel van 5 eindigen altijd op een 0 of een 5." — [src/lib/lesson.ts:52-58](src/lib/lesson.ts#L52)
  - ×6 "Keer 5 en er nog één bij": "Keer 6: reken eerst keer 5 uit, en tel het getal er dan nog één keer bij." — [src/lib/lesson.ts:59-64](src/lib/lesson.ts#L59)
  - ×7 "Keer 5 plus keer 2": "Keer 7: reken keer 5 en keer 2 uit, en tel die twee bij elkaar op." — [src/lib/lesson.ts:65-70](src/lib/lesson.ts#L65)
  - ×8 "Drie keer verdubbelen": "Keer 8: verdubbel het getal, nog een keer, en nog een keer." — [src/lib/lesson.ts:71-76](src/lib/lesson.ts#L71)
  - ×9 "Keer 10 en er één af": "Keer 9: reken eerst keer 10 uit, en haal het getal er dan één keer af." Extra "De cijfers van een antwoord zijn samen altijd 9: 5 + 4 = 9." — [src/lib/lesson.ts:77-83](src/lib/lesson.ts#L77)
  - ×10 "Er komt een 0 achter": "Keer 10: zet een 0 achter het getal." — [src/lib/lesson.ts:84-89](src/lib/lesson.ts#L84)
- Page 5 "Nu jij!": "Hoeveel is het? Kijk goed naar de groepjes en kies het goede antwoord." — [src/screens/LessonScreen.svelte:71-72](src/screens/LessonScreen.svelte#L71)
- The quiz has 4 items drawn from a ∈ {2,4,5,6,7,8,9,10} minus the example, all `kind: 'groups'`. The groups picture is shown together with the sum, and the child picks one of 4 options — [src/lib/lesson.ts:94-100](src/lib/lesson.ts#L94), [src/screens/LessonScreen.svelte:283-299](src/screens/LessonScreen.svelte#L283)
- Quiz feedback. Correct: "{praise} `{a}` groepjes van `{b}` is `{n}`." Wrong: "Nog niet. Tel `{a}` keer `{b}` verder: b, 2b, 3b, …" (the first ≤3 multiples). The wrong option is disabled and the child tries again until correct. Only the first wrong try counts as a mistake — [src/screens/LessonScreen.svelte:140-162](src/screens/LessonScreen.svelte#L140)
- Text-to-speech: Web Speech API, `lang = 'nl-NL'`, `rate = 0.9`. Symbols are spoken as words ("keer", "is", "plus", "min", "dat wordt") — [src/lib/sound.ts:149-164](src/lib/sound.ts#L149), [src/lib/lesson.ts:103-112](src/lib/lesson.ts#L103)
- The lesson does not call `noteAnswer`, so its quiz answers leave no trace in per-fact mastery. Only PlayScreen calls it — [src/screens/PlayScreen.svelte:141](src/screens/PlayScreen.svelte#L141). A grep finds no other caller.
- After the lesson: "Uitleg klaar!" and "Nu weet je hoe de tafel van {t} werkt. Oefen hem maar met Slepen of Meerkeuze, en ga dan op weg naar je diploma!" The next button goes to Slepen — [src/components/RoundResult.svelte:67-68](src/components/RoundResult.svelte#L67), [src/components/RoundResult.svelte:121-125](src/components/RoundResult.svelte#L121), [src/screens/LessonScreen.svelte:321](src/screens/LessonScreen.svelte#L321)
- GroupsVisual is the only reusable visual model. It draws `a` coloured rounded boxes, each holding `b` dots in a grid of at most 5 columns ("7 → 4+3, 8 → 4+4, 10 → 5+5: twee nette rijen per groepje"), with aria-label "{a} keer een groepje van {b}" — [src/components/GroupsVisual.svelte:1-17](src/components/GroupsVisual.svelte#L1)
- PLAN, on the lesson: "**Uitleg** (sinds dec 2026, in plaats van "Snappen"): een korte les van vijf stapjes die je zelf aantikt, met een knop om voor te lezen (stem van de iPad)." — [PLAN.md:23-32](PLAN.md#L23)
- Tests check that every trick's arithmetic is correct, that the ×9 digit-sum fact holds, that the example never commutes with itself, and that the quiz facts are from the table, distinct and different from the example — [tests/lesson.test.ts:14-40](tests/lesson.test.ts#L14)

### Inferences
- The lesson covers the core conceptual elements: the equal-groups meaning with the convention "first number = number of groups", repeated addition and skip counting on a number line, commutativity with an array, and one derived-fact strategy per table.
- Every manipulation is "tap to reveal". The child never builds, draws, splits or explains anything, and never chooses a strategy. Each strategy is shown on one single example (6 × b) and never practised on other facts.
- The neighbour strategy ("buurtafel", e.g. 7×4 = 6×4 + 4, or 8×4 = 2×(4×4)) is only implicit in page 2 ("komt er een groepje bij"). It is never named as a strategy, nor shown with "you know 5×b, so 6×b = …".
- The quiz items always show the groups picture, so they can be solved by counting dots. They show whether the child can count groups, not whether a strategy has been understood.
- Relations between tables (×2 → ×4 → ×8, ×5 ↔ ×10, ×3 → ×6) appear inside the tricks, but there is no overview that links tables to each other.

### Gaps
- There is no data on how often children replay the Uitleg ("Nog eens"), or whether they listen to the speech.

---

## 4. Practice modes, question generation, mixing, division / missing factor, contexts

### Takeaway
There are four official steps, a diploma, two free-practice modes and the mixes. Almost every item is a bare `a × b = ?` with b as the table, answered on a custom NumPad. The exceptions are Meerkeuze (4 options), Slepen (matching answers to the 10 sums) and Omgekeerd (`? × b = c`, missing first factor only). Mixing happens in Door elkaar and Vlot (30% review from earlier tables) and in the mixes (40% flipped order). Division as such (÷, sharing, "hoe vaak past"), the missing second factor (`a × ? = c`) and word problems or story contexts are absent from the practice rounds. Light context-based maths exists only in the village (§8).

### Cited Findings
- Question types: `Kind = 'groups' | 'normal' | 'missing'`. "groups: met plaatjes; normal: a × b = ?; missing: ? × b = c". The answer of a 'missing' item is a — [src/lib/learn.ts:5-19](src/lib/learn.ts#L5)
- Routing: step 0 → LessonScreen, practice 'drag' → DragScreen, everything else (steps 1-4, diploma, mixes, Meerkeuze) → PlayScreen — [src/App.svelte:111-116](src/App.svelte#L111)
- **Op volgorde** (step 1): `range10().map(a => ({a, b, kind:'normal'}))`, i.e. 1×b, 2×b … 10×b in order — [src/lib/learn.ts:219-220](src/lib/learn.ts#L219)
- **Door elkaar** (step 2) and **Vlot** (step 4) share the default branch. It takes up to 3 review facts from other tables (`reviewFacts(p, [b], 3, …)`), and the remaining 10 − reviews facts of this table are picked weighted by need without replacement, then shuffled. Comment: "~70% deze tafel, ~30% herhaling van eerdere tafels" — [src/lib/learn.ts:223-228](src/lib/learn.ts#L223). Test: 3 review items appear when earlier tables have weak facts — [tests/learn.test.ts:53-62](tests/learn.test.ts#L53)
- Review facts come only from tables with ≥1 star on Door elkaar, and only facts with needScore ≥ 2 ("Alleen wat nog niet goed zit of al lang niet gezien is."). They always have kind 'normal' and `review: true` — [src/lib/learn.ts:189-199](src/lib/learn.ts#L189)
- Review items carry the label "Weet je deze nog?" — [src/screens/PlayScreen.svelte:282](src/screens/PlayScreen.svelte#L282)
- **Omgekeerd** (step 3): all 10 facts shuffled as `kind: 'missing'`, shown as "? × b = a·b" — [src/lib/learn.ts:221-222](src/lib/learn.ts#L221), [src/screens/PlayScreen.svelte:266-272](src/screens/PlayScreen.svelte#L266). PLAN describes it as "Ontbrekend getal (een opstapje naar delen) | ? × 4 = 28" — [PLAN.md:41](PLAN.md#L41)
- **Mixes**: all facts of the mix tables, picked weighted by need. That is 12 items, or 15 in the Meesterlevel. When a is also a mix table, the order is flipped (`b × a`) with probability 0.4. In the Meesterlevel every 3rd item is 'missing' — [src/lib/learn.ts:231-242](src/lib/learn.ts#L231). Test: "het meesterlevel heeft ook omgekeerde sommen" — [tests/learn.test.ts:90](tests/learn.test.ts#L90)
- **Diploma**: the 10 facts of the table shuffled, 'normal' — [src/lib/learn.ts:205-207](src/lib/learn.ts#L205)
- **Meerkeuze** (practice 'choice'): the 10 facts shuffled, choose 1 of 4 — [src/lib/learn.ts:208-212](src/lib/learn.ts#L208), [src/screens/PlayScreen.svelte:308-321](src/screens/PlayScreen.svelte#L308). The distractors are chosen to look like real errors: first 2 from `(a−1)×b, (a+1)×b, a×(b−1), a×(b+1)`, then from `right±1, ±2, ±10, (a±2)×b` — [src/lib/learn.ts:292-306](src/lib/learn.ts#L292). PLAN: "De foute keuzes lijken erop (de buren in de tafel, net ernaast)." — [PLAN.md:53](PLAN.md#L53)
- **Slepen** (practice 'drag'): the 10 sums of the table appear in order as rows "a × b =" with an empty slot. The answers lie shuffled in a tray. The child drags a tile onto a slot, or taps the tile and then the sum. Start message: "Sleep elk antwoord naar de goede som" — [src/screens/DragScreen.svelte:1-4](src/screens/DragScreen.svelte#L1), [src/screens/DragScreen.svelte:44-54](src/screens/DragScreen.svelte#L44), [src/screens/DragScreen.svelte:165-208](src/screens/DragScreen.svelte#L165)
- Practice modes do not update mastery: `if (!practice) noteAnswer(q, correct, ms);` — [src/screens/PlayScreen.svelte:141](src/screens/PlayScreen.svelte#L141). DragScreen never calls noteAnswer. PLAN: "Ze leveren geen sterren op, tellen niet mee voor het diploma of voor de beheersing per som" — [PLAN.md:46-48](PLAN.md#L46)
- Input: a custom NumPad (digits 1-9, 0, backspace, check) with a maximum of 3 digits — [src/components/NumPad.svelte:11-56](src/components/NumPad.svelte#L11), [src/screens/PlayScreen.svelte:118-123](src/screens/PlayScreen.svelte#L118)
- The 'groups' kind (a picture above the sum) still exists in `buildRound` step 0 ([src/lib/learn.ts:217-218](src/lib/learn.ts#L217)) and in the PlayScreen rendering ([src/screens/PlayScreen.svelte:259-264](src/screens/PlayScreen.svelte#L259)). Step 0 is routed to LessonScreen, so in normal play the picture-supported item appears only in the lesson quiz.
- Rounds speak no text: PlayScreen imports only `sfx` and no `speak` — [src/screens/PlayScreen.svelte:25](src/screens/PlayScreen.svelte#L25)
- Fact identity: `factKey(a, b) = "${a}x${b}"`. PLAN: "`3×7` en `7×3` tellen apart, maar het spel laat zien dat ze bij elkaar horen ("omdraaisom")." — [src/lib/learn.ts:20](src/lib/learn.ts#L20), [PLAN.md:78](PLAN.md#L78). Test: "3×7 en 7×3 tellen apart" — [tests/learn.test.ts:107](tests/learn.test.ts#L107)

### Inferences
- The sum is always written "a × b" with b = the table (e.g. 7 × 4 for the table of 4), which matches the lesson's "a groepjes van b" convention. Only the mixes show the commuted form.
- In a Door elkaar or Vlot round that contains review items, 3 facts of the current table are left out of that round, because 7 of 10 are picked.
- Division ("delen") is only touched through `? × b = c`. The question "how many groups of b make c" is never framed as sharing or measuring, never uses the ÷ sign, and never connects to the groups or array picture before the answer.
- There are no word problems, story situations or "make your own sum" tasks in the official or practice rounds. Apart from the lesson quiz, items carry no representation that has to be translated into a sum (picture → sum, story → sum).

### Gaps
- I found no design note on whether or when division (÷) should be added. PLAN mentions only "een opstapje naar delen" ([PLAN.md:41](PLAN.md#L41)).

---

## 5. Feedback on wrong and slow answers

### Takeaway
A wrong answer in a normal round gives a shake, the bubble "Bijna! Kijk maar…", the correct answer filled into the sum, a groups picture with "a groepjes van b is c", and a commuted line "En andersom: b × a = c". The child then taps "Verder". There is no immediate retry, but the item comes back once at the end of the round. No strategy or trick is referred to. A slow answer gets no feedback at all. The practice modes and the lesson do let the child retry on the spot, with a short hint.

### Cited Findings
- PlayScreen, wrong answer: `feedback = 'wrong'`, the streak resets, the mark turns 'oops', the item is requeued, and `bubble = 'Bijna! Kijk maar…'` appears with a shake and the "wrong" sound — [src/screens/PlayScreen.svelte:173-184](src/screens/PlayScreen.svelte#L173)
- The wrong-answer explanation block shows `<GroupsVisual a={q.a} b={q.b} />` and "{a} groepjes van {b} is **{a·b}**". For a missing-factor item it adds ", dus er mist een **{a}**". If a ≠ b it adds "En andersom: {b} × {a} = {a·b}". Then comes the button "Verder" (Enter also works) — [src/screens/PlayScreen.svelte:283-292](src/screens/PlayScreen.svelte#L283), [src/screens/PlayScreen.svelte:115](src/screens/PlayScreen.svelte#L115)
- The correct answer replaces the typed answer in the sum display (`answer fixed`) — [src/screens/PlayScreen.svelte:267-268](src/screens/PlayScreen.svelte#L267), [src/screens/PlayScreen.svelte:275-276](src/screens/PlayScreen.svelte#L275)
- Requeue: "Zet een fout beantwoorde som achteraan de rij, maar hooguit één keer." — [src/lib/round.ts:15-19](src/lib/round.ts#L15). PLAN: "Een fout antwoord komt in dezelfde ronde nog één keer terug." — [PLAN.md:77](PLAN.md#L77)
- PLAN principle: "**Nooit straffen.** Een fout antwoord kost niets. Je ziet het goede antwoord met een plaatje, en die som komt later terug." — [PLAN.md:10](PLAN.md#L10)
- Correct answer: random praise from "Goed zo!", "Super!", "Knap hoor!", "Top!", "Wauw!", "Yes!", "Prima!", a "+1" coin popup, and every 5 in a row "{n} goed op rij!" — [src/lib/rewards.ts:43-46](src/lib/rewards.ts#L43), [src/screens/PlayScreen.svelte:150-172](src/screens/PlayScreen.svelte#L150)
- Slow answers: the PlayScreen has no message, hint or visual tied to response time. Time only feeds `noteAnswer` (Leitner) and `fastCount` — [src/screens/PlayScreen.svelte:137-172](src/screens/PlayScreen.svelte#L137)
- Slepen, wrong placement: "{a} × {b} is geen {value}. Probeer nog eens!" The tile goes back to the tray and the slot flashes — [src/screens/DragScreen.svelte:70-76](src/screens/DragScreen.svelte#L70). PLAN: "Een verkeerde plek: het antwoord gaat terug." — [PLAN.md:52](PLAN.md#L52)
- Meerkeuze, wrong: the same PlayScreen path. The chosen option is marked 'miss' and the right one 'hit', followed by the same explanation and "Verder" — [src/screens/PlayScreen.svelte:311-316](src/screens/PlayScreen.svelte#L311)
- Lesson quiz, wrong: "Nog niet. Tel {a} keer {b} verder: b, 2b, 3b, …". The child retries until correct — [src/screens/LessonScreen.svelte:155-161](src/screens/LessonScreen.svelte#L155)
- End-of-round texts for practice: "Alles in één keer goed!" or "{n} keer was het nog niet goed. Oefenen helpt!", plus "Oefenen telt niet mee voor sterren of je diploma." — [src/components/RoundResult.svelte:126-130](src/components/RoundResult.svelte#L126)
- End-of-round titles for steps and mixes: "Foutloos!" (3★), "Goed gedaan!" (2★), "Ronde klaar!" (1★) — [src/components/RoundResult.svelte:73-77](src/components/RoundResult.svelte#L73)

### Inferences
- The wrong-answer feedback is a "worked answer with picture" (model plus correct product plus commuted fact). It does not diagnose the kind of error (a neighbour-fact error, an off-by-one, a confusion between + and ×). It does not give the table's trick ("6 × 4: verdubbel 6, en nog eens"), and it does not build from a known anchor fact (5×b or 10×b).
- Because the correct answer is shown and there is no immediate retry, the child sees the answer but produces it again only at the end of the round, when the requeued item comes back. On that retry it is unclear whether the child recalls it or still has it in short-term memory, and the Leitner box does not rise on a correct retry (§6).
- The groups picture for large facts (for example 9 groups of 8 dots) shows the size, but counting it is impractical, and it does not show how to get there efficiently.

### Gaps
- None in code. Whether children read or look at the explanation before tapping "Verder" cannot be seen from the code.

---

## 6. Learning curve / spaced repetition (learn.ts)

### Takeaway
Each ordered fact a×b (100 facts, with 3×7 and 7×3 kept apart) has a Leitner box from 0 to 4, a last-seen timestamp and an exponentially smoothed response time. A correct first answer moves the fact up one box. A wrong answer drops it to 0. A correct but very slow answer (>9 s) cannot go above box 2. The due intervals per box are 0, 1, 2, 5 and 12 days. Need scores weight which facts are picked, but only in Door elkaar, Vlot and the mixes. "Known" is never defined in the game logic. The parent screen calls box ≥3 "zit goed".

### Cited Findings
- `FactStat { box: number; last: number; ms: number }`, "Leitner-bakje 0 t/m 4, laatst gezien, gemiddelde tijd" — [src/lib/learn.ts:87-92](src/lib/learn.ts#L87)
- `DUE_AFTER = [0, 1, 2, 5, 12]`: "Na hoeveel dagen een som in dit bakje weer aan de beurt is." — [src/lib/learn.ts:162-163](src/lib/learn.ts#L162)
- `needScore`: a fact never seen scores 2.5. Otherwise the score is `4 − box + (due ? 1.5 : 0) + (ms > 6000 ? 0.5 : 0)` — [src/lib/learn.ts:166-171](src/lib/learn.ts#L166)
- `pickWeighted`: weighted sampling without replacement, minimum weight 0.05 ("de zwakste het vaakst, maar wel met wat toeval") — [src/lib/learn.ts:173-186](src/lib/learn.ts#L173)
- `recordAnswer`: on a wrong answer `box = 0`. On a correct non-retry answer `box + 1` (max 4), but when `ms > 9000` the new box is `max(old, min(old + 1, 2))`. The time is an EMA, `old·0.7 + min(ms, 20000)·0.3`. A correct retry only updates `last` — [src/lib/learn.ts:245-257](src/lib/learn.ts#L245). Tests: "gaat omhoog bij goed en terug naar 0 bij fout", "heel langzaam goed blijft hooguit in bakje 2" — [tests/learn.test.ts:98-117](tests/learn.test.ts#L98)
- `noteAnswer` is called for every answer in PlayScreen non-practice rounds, retries included (the retry flag is handled inside recordAnswer). Its comment says "Na elk eerste antwoord op een som" — [src/lib/game.svelte.ts:111-115](src/lib/game.svelte.ts#L111), [src/screens/PlayScreen.svelte:141](src/screens/PlayScreen.svelte#L141)
- Response time runs from `prepare()` (the item is shown) to OK or tap. It includes typing time. Time spent in the quit dialog is reset — [src/screens/PlayScreen.svelte:83-87](src/screens/PlayScreen.svelte#L83), [src/screens/PlayScreen.svelte:137-139](src/screens/PlayScreen.svelte#L137), [src/screens/PlayScreen.svelte:105-109](src/screens/PlayScreen.svelte#L105)
- Where the weighting is used: Door elkaar and Vlot (within-table weighting plus review), and the mixes ([src/lib/learn.ts:223-235](src/lib/learn.ts#L223)). Op volgorde, Omgekeerd, the diploma, the practice modes and the lesson use fixed full-table sets — [src/lib/learn.ts:205-222](src/lib/learn.ts#L205)
- Review candidates need needScore ≥ 2 — [src/lib/learn.ts:196](src/lib/learn.ts#L196)
- PLAN §2.4: "Elk van de 100 sommen (1×1 t/m 10×10) heeft een eigen **beheersingsniveau** (Leitner-bakjes 0 t/m 4) en een gemiddelde antwoordtijd." and "Een ronde bestaat voor ~70% uit sommen van het gekozen level en voor ~30% uit herhaling van sommen die ze nog lastig vindt of lang niet heeft gezien." — [PLAN.md:74-78](PLAN.md#L74)
- Parent screen: `mastered = facts.filter(f => f.box >= 3).length`, shown as "{mastered}/{seen} sommen zitten goed". "Lastigste sommen" are facts with box ≤ 2, sorted by needScore and then ms — [src/screens/ParentScreen.svelte:29-37](src/screens/ParentScreen.svelte#L29), [src/screens/ParentScreen.svelte:147](src/screens/ParentScreen.svelte#L147)

### Inferences
- Computed from the formula: a box-4 fact scores 0 when not due and 1.5 when due (2.0 if slow). It never reaches the review threshold of 2 unless it is slow. Box-4 facts are therefore effectively retired from cross-table review, and in mixes they are picked only with a small weight.
- A box-3 fact that is due scores 2.5. So review covers boxes 0-2 always and box 3 only once its 5-day interval has passed.
- Scheduling is relative within a session ("pick the neediest"). Nothing prompts the child to come back on the day a fact is due, and no session is generated purely from due facts.
- The 9-second ceiling is the only place where slowness "counts", and it only stops promotion above box 2. Facts answered correctly in 4-9 s, which may still be counted out, can reach box 4.
- Because the facts are directional, the commutativity the lesson teaches is not used to transfer mastery (knowing 3×7 does not credit 7×3). The child therefore has to master 100 ordered facts instead of about 55 unordered ones.
- Answers from Slepen, Meerkeuze, the lesson quiz and all village activities are never recorded, so the mastery picture covers only part of the child's work.

### Gaps
- There is no stated design reason for the specific numbers (intervals 0/1/2/5/12, thresholds 6 s and 9 s, the 4 s "fast" cut-off).

---

## 7. Time pressure, timers, speed rewards

### Takeaway
No countdown or visible timer exists anywhere in the app. Speed is rewarded only in Vlot and the Meesterlevel: an answer under 4 s earns a "bliksem" bonus coin, and the share of fast answers caps the stars. In other rounds speed is not rewarded, but it is measured, and very slow answers (>9 s) cannot climb above box 2.

### Cited Findings
- PLAN: "**Vlot** | Door elkaar en snel (een bliksemster bij antwoord binnen ~4 s) | geen aftellende klok, alleen een bonus" — [PLAN.md:42](PLAN.md#L42)
- `FAST_MS = 4000`. `coinsForAnswer` adds `REWARD.fast` (1) only when `speedRound && ms < FAST_MS` — [src/lib/rewards.ts:18-26](src/lib/rewards.ts#L18). Test: "geeft alleen in snelheidsrondes een bliksembonus" — [tests/round.test.ts:19](tests/round.test.ts#L19)
- `isSpeedRound`: step 4 (Vlot) or the master mix — [src/lib/learn.ts:83-85](src/lib/learn.ts#L83)
- Speed stars: min(base, speed), where speed = 3 if ≥80% fast, 2 if ≥50%, else 1 — [src/lib/learn.ts:262-264](src/lib/learn.ts#L262)
- The Vlot start bubble says "Zo snel als je kunt!", the diploma "Zet hem op!", other rounds "Daar gaan we!" — [src/screens/PlayScreen.svelte:75](src/screens/PlayScreen.svelte#L75)
- The result screen shows "{fast} bliksem" only in speed rounds — [src/components/RoundResult.svelte:144](src/components/RoundResult.svelte#L144)
- A grep of `src` for countdown, timer, aftel and setInterval finds only the music scheduler and an animation bounce. Neither is a maths timer — [src/lib/sound.ts:89](src/lib/sound.ts#L89), [src/components/RoundResult.svelte:92](src/components/RoundResult.svelte#L92)
- PLAN rewards table: "Bliksemantwoord (< ~4 s), alleen bij **Vlot** en het **Meesterlevel** | +1 muntje" — [PLAN.md:95](PLAN.md#L95)

### Inferences
- The design avoids visible time pressure, which fits the "Nooit straffen" principle. Fluency is never needed for a diploma, so the reward system puts no weight on automatisation.

### Gaps
- No design note explains the 4 s threshold.

---

## 8. Rewards and their link to learning; share of practice vs play; maths in the village

### Takeaway
Coins come only from maths rounds: 1 per correct answer, plus bonuses for streaks, finished rounds, error-free rounds, new stars and diplomas. The coins are spent on animals, rooms, decor and village buildings. Diplomas give an exclusive animal, and 3, 6 and 10 diplomas give a building. The rewards are tied to correct answers and completion, not to understanding or speed (except in Vlot). By code volume about 16% of the app is the learning core, while the house, shop, village and art make up roughly 70%. Five of the twelve village activities contain light, contextual multiplication (groups of coins, arrays of cookies, balance weights, skip-count jumps, skip-count stars), with a hint and retry on errors. None of it earns coins or updates mastery.

### Cited Findings
- `REWARD = { correct: 1, fast: 1, streak: 2, roundDone: 3, perfect: 5, newStar: 5, diploma: 25, practiceDone: 5, practicePerfect: 5 }`, "elke 5 goed op rij" — [src/lib/rewards.ts:4-20](src/lib/rewards.ts#L4)
- PLAN principle: "**Leren eerst, spel als beloning.** Elke ronde is kort (10 sommen, 2 à 3 minuten). Daarna mag ze bouwen in de opvang. Muntjes verdien je alleen met rekenen." — [PLAN.md:9](PLAN.md#L9)
- PLAN principle: "**Eerlijke beloningen.** Je kunt niets kopen met echt geld en er zijn geen gokelementen." — [PLAN.md:11](PLAN.md#L11)
- PLAN reward table and calibration: "Een gewone ronde levert nu zo'n 15 à 25 muntjes op (eerst ongeveer het dubbele). Prijzen: spullen 15 tot 110 muntjes …, dieren 45 tot 150 …, kamers en gebouwen ongewijzigd (60 tot 600)." Also "Uitleg klaar | +5, +5 extra als de sommen meteen goed waren, en de eerste keer +15" and "Oefenrondje klaar … | +5, en +5 extra als het foutloos was (geen muntjes per som, geen reeksen)" — [PLAN.md:91-110](PLAN.md#L91)
- Diploma: +25 coins and a special diploma animal (e.g. table 1 "Regenboogkonijntje", 2 "Prinsessenkitten" … 10 "Sneeuwkoninkje") that cannot be bought. 3/6/10 diplomas give Regenbooghuis, Sterrenwacht and Kasteel — [src/lib/goals.ts:17-38](src/lib/goals.ts#L17), [src/lib/catalog.ts:246](src/lib/catalog.ts#L246), [PLAN.md:100-125](PLAN.md#L100)
- The first star on Grote mix gives a unicorn, on the Meesterlevel a dragon — [src/lib/catalog.ts:259](src/lib/catalog.ts#L259), [src/lib/goals.ts:56-61](src/lib/goals.ts#L56)
- Round end: `completeRound` adds the bonus plus newStars × 5, and grants the diploma animal and areas — [src/lib/game.svelte.ts:128-142](src/lib/game.svelte.ts#L128)
- Welcome text: "Oefen de tafels. Voor elke goede som krijg je muntjes, en met een heel goede ronde verdien je sterren. Haal je een tafeldiploma, dan krijg je zelfs een bijzonder diertje!" — [src/components/Welcome.svelte:36-37](src/components/Welcome.svelte#L36)
- Hearts (friendship) come from petting and feeding and are capped at 5 per animal per day. They are unrelated to maths — [src/lib/goals.ts:9](src/lib/goals.ts#L9), [src/lib/goals.ts:79-92](src/lib/goals.ts#L79)
- Content scale (PLAN): 5 rooms and 6 outdoor areas, 99 decor items, 24 buyable and 12 earned animals, and 12 village buildings — [PLAN.md:133-142](PLAN.md#L133), [PLAN.md:189-204](PLAN.md#L189)
- Village maths rule (PLAN): "Rekenen gebeurt hier licht en zonder druk: je verdient er geen muntjes mee, en bij een fout antwoord krijg je een hint en probeer je het nog eens." — [PLAN.md:181-183](PLAN.md#L181)
- `knownTables`: "wat ze al geoefend heeft, en altijd 1, 2, 5 en 10". The code returns `[2, 5, 10, ...practiced, ...diplomas]` filtered to 2..10 — [src/lib/village.ts:596-602](src/lib/village.ts#L596). Village multiple choice gives 3 options (the answer, answer ± step, ±1, +2) — [src/lib/village.ts:604-610](src/lib/village.ts#L604)
- **IJssalon**: "{n} bolletjes van 2 muntjes. Hoeveel muntjes is dat samen?" (`SCOOP_PRICE = 2`, 1-3 scoops). Wrong: "Bijna! Tel maar met me mee." with an animated count, then "2, 4, 6. Probeer het nog eens!" The child pays real coins — [src/lib/village.ts:64](src/lib/village.ts#L64), [src/lib/village.ts:100-103](src/lib/village.ts#L100), [src/screens/village/IceCreamScreen.svelte:74-108](src/screens/village/IceCreamScreen.svelte#L74)
- **Bakkerij**: an array task. "Leg {rows} rijen van {cols} koekjes. Tik op de bakplaat om een rij te leggen!", then "{rows} rijen van {cols}. Hoeveel koekjes zijn het samen?" cols is a known table, rows is 2-5 (≤25 cookies). Wrong answers get skip counting and "Probeer het nog eens!" One tray costs 5 coins — [src/screens/village/BakeryScreen.svelte:51-57](src/screens/village/BakeryScreen.svelte#L51), [src/screens/village/BakeryScreen.svelte:72](src/screens/village/BakeryScreen.svelte#L72), [src/screens/village/BakeryScreen.svelte:85](src/screens/village/BakeryScreen.svelte#L85), [src/lib/village.ts:66](src/lib/village.ts#L66)
- **Dierenarts**: a balance scale with weights of a known table ≤5. "Leg gewichtjes van {per} kilo aan de andere kant tot hij recht hangt.", then "{count} gewichtjes van {per} kilo. Hoeveel weegt {naam}?" (2-6 weights) — [src/screens/village/VetScreen.svelte:65-70](src/screens/village/VetScreen.svelte#L65), [src/screens/village/VetScreen.svelte:87](src/screens/village/VetScreen.svelte#L87), [src/screens/village/VetScreen.svelte:112](src/screens/village/VetScreen.svelte#L112)
- **Gymzaal**: number-line skip counting with 5 jumps. "{naam} springt telkens {n} verder. Tik waar {naam} landt!" Wrong: "Boing! Tel maar {t} tegels mee vanaf {pos}.", then "… Probeer het nog eens!" The medal is goud if there were no mistakes, otherwise zilver — [src/screens/village/GymScreen.svelte:18](src/screens/village/GymScreen.svelte#L18), [src/screens/village/GymScreen.svelte:63-76](src/screens/village/GymScreen.svelte#L63), [src/screens/village/GymScreen.svelte:107-122](src/screens/village/GymScreen.svelte#L107), [src/lib/village.ts:348-351](src/lib/village.ts#L348)
- **Sterrenwacht** (needs 6 diplomas): connect stars in multiples of n, with decoy stars that are not multiples. "Na {k·t} komt {k·t} + {t}. Welke ster is dat?" — [src/screens/village/StarScreen.svelte:44](src/screens/village/StarScreen.svelte#L44), [src/screens/village/StarScreen.svelte:55](src/screens/village/StarScreen.svelte#L55), [src/lib/stars.ts:35-45](src/lib/stars.ts#L35)
- The other village screens (Salon, Speeltuin, School, Bibliotheek, Boerderij, Regenbooghuis/Droom, Kasteel) contain no maths. A grep for `knownTables`, `choices(` and "Probeer het nog eens" matches only Bakery, Gym, IceCream, Star and Vet.
- No village activity calls `noteAnswer` (the only caller is PlayScreen:141).
- Code volume: learning core 3,203 of 20,568 lines (~16%), parent 555, village 4,995 (~24%), house/shop/album/world/catalog/goals 3,790 (~18%), art 6,242 (~30%). Counted with `wc -l`.

### Inferences
- Money is the main outward driver, and it depends on volume. More correct answers and more rounds mean more coins, and replaying easy steps with "Nog eens" (e.g. Op volgorde) is a cheap coin source: an error-free run of 10 earns 10 (per answer) + 2×2 (streaks at 5 and 10) + 3 (round) + 5 (perfect) = 22 coins, and repeat runs earn no star coins. Nothing in the economy rewards using a strategy, explaining, or working on weak facts. Weak facts are weighted into Door elkaar, Vlot and the mixes, but the child does not choose them.
- The village maths uses good conceptual models: equal groups with money, arrays with cookies, measurement with weights, skip counting on a line. It is optional, short, untracked, and mostly limited to known tables and small products (≤25 cookies, ≤6 weights ≤5 kg, 1-3 scoops of 2).
- PLAN's original idea of tying building unlocks to diplomas ("sommige verblijven vragen ook een diploma") is implemented only for the three Diplomaplein buildings — [PLAN.md:177](PLAN.md#L177).

### Gaps
- Actual time spent in practice versus play cannot be measured from the code. There is no analytics, and `rounds` is the only usage counter ([src/screens/ParentScreen.svelte:144](src/screens/ParentScreen.svelte#L144)). Line counts are only a proxy for design effort.

---

## 9. What the parent screen shows and explains

### Takeaway
The parent screen sits behind an adult sum (12-19 × 6-9). It shows totals (rounds, stars, diplomas, "sommen zitten goed"), a 10×10 heatmap of the Leitner boxes, the 8 hardest facts with their average time, a step-by-table star table and the mix stars. It also offers settings (table order and visibility, house name, sound and music) and backups. It explains almost nothing about the didactics: not what the steps or strategies mean, nor how a parent can help.

### Cited Findings
- Gate: `ga = 12..19`, `gb = 6..9`, "Even checken of je een volwassene bent:" — [src/screens/ParentScreen.svelte:11-22](src/screens/ParentScreen.svelte#L11), [src/screens/ParentScreen.svelte:133-141](src/screens/ParentScreen.svelte#L133)
- Stats: "{rounds} rondes gespeeld", "{totalStars} sterren", "{n}/10 diploma's", "{mastered}/{seen} sommen zitten goed" — [src/screens/ParentScreen.svelte:143-148](src/screens/ParentScreen.svelte#L143)
- Heatmap "Alle sommen", hint "Rij = aantal groepjes, kolom = de tafel. Kleur = hoe goed de som zit." with five colours for boxes 0-4 and the legend "niet geoefend / lastig / gaat beter / zit goed". The tooltip reads "{a} × {b}: bakje {box}, gemiddeld {s} s" — [src/screens/ParentScreen.svelte:38-46](src/screens/ParentScreen.svelte#L38), [src/screens/ParentScreen.svelte:151-170](src/screens/ParentScreen.svelte#L151)
- "Lastigste sommen": up to 8 facts with box ≤2, each showing its average seconds or "nog niet goed". If there are none: "Nog niets lastigs gevonden. Goed bezig!" — [src/screens/ParentScreen.svelte:172-182](src/screens/ParentScreen.svelte#L172)
- "Per tafel": a table with columns Uitleg (✓/·), Rijtje, Mix, "? ×" and Bliksem (★ count), plus the diploma animal, and a one-line mix star summary — [src/screens/ParentScreen.svelte:183-196](src/screens/ParentScreen.svelte#L183)
- Settings: table order and visibility (see §1), house name, Geluidjes and Muziekje — [src/screens/ParentScreen.svelte:199-233](src/screens/ParentScreen.svelte#L199)
- Backup: download and upload JSON, and server daily copies — [src/screens/ParentScreen.svelte:234-269](src/screens/ParentScreen.svelte#L234)
- README: "**Voor ouders** (tandwiel, achter een som): voortgang, lastige sommen, tafelvolgorde, geluid/muziek en back-ups (de server bewaart 30 dagen een dagelijkse kopie)." — [README.md:48-49](README.md#L48). PLAN phase 6: "Ouderscherm …: tafelvolgorde, heatmap van lastige sommen, back-up/herstel | Je ziet waar ze staat" — [PLAN.md:276](PLAN.md#L276)

### Inferences
- The parent sees which facts are weak and slow, but gets no interpretation (e.g. "counts on with ×7, practise ×5 + ×2"), no trend over time, no per-mode breakdown, and no suggestions for talking about strategies at home.
- The heatmap shows a×b and b×a as separate cells, so a parent may see 7×3 as "lastig" while 3×7 "zit goed".
- Facts the child practised only in Slepen, Meerkeuze, the lesson or the village show as "niet geoefend".

### Gaps
- There is no history or log of sessions (dates, duration), so a parent cannot see practice frequency or spacing.

---

## 10. Stated design intentions about learning (PLAN.md, README.md, docs/)

### Takeaway
The docs state a "learning first, play as reward" philosophy with no punishment, honest rewards and short rounds. The learning curve follows a groep-4 school order, and the facts are spaced with Leitner boxes. Since Dec 2026 a conceptual Uitleg (groups, number line, commuting, one trick) has replaced an earlier "Snappen" step, and free practice modes were added. Rewards were deflated after a first test round. docs/ holds only hosting instructions.

### Cited Findings
- Principles 1-3: "Leren eerst, spel als beloning … Muntjes verdien je alleen met rekenen.", "Nooit straffen … Dieren worden nooit ziek, verdrietig of weggehaald als ze een paar dagen niet speelt (geen schuldgevoel).", "Eerlijke beloningen" — [PLAN.md:9-11](PLAN.md#L9)
- The Uitleg replaced "Snappen" (dec 2026) — [PLAN.md:23](PLAN.md#L23). Old saves are migrated (`steps[k] = [1, 1, n, 0, 0]` for the old format) — [src/lib/save.ts:328-333](src/lib/save.ts#L328)
- Lesson design: "1. *Wat betekent keer?* … Het eerste getal is hoeveel groepjes, het tweede hoeveel er in elk groepje zitten. 2. *Steeds 4 erbij.* Spring tien keer over de getallenlijn … 3. *Omdraaien mag.* … 4. *Handig trucje* voor die tafel … 5. *Nu jij!* Vier sommen met plaatjes, kies het antwoord. Fout? Dan een hint en nog eens proberen." — [PLAN.md:26-32](PLAN.md#L26)
- "**Vrij oefenen** (sinds dec 2026): naast de stappen heeft elke tafel twee oefenvormen die altijd open zijn." — [PLAN.md:46-48](PLAN.md#L46)
- Rewards "bijgesteld na de eerste testronde, december 2026", with prices raised — [PLAN.md:91](PLAN.md#L91), [PLAN.md:108-110](PLAN.md#L108). Code comment: "Na de eerste testronde (dec 2026) omlaag gezet" — [src/lib/rewards.ts:2-3](src/lib/rewards.ts#L2)
- Technical intent: "Testen | Vitest voor de rekenkern en beloningen … | De leerlogica moet kloppen" — [PLAN.md:239](PLAN.md#L239)
- Target: "Een rekenspel voor de iPad (groep 4)" and "Inhoud voor heel groep 4 en 5" — [PLAN.md:3](PLAN.md#L3), [PLAN.md:275](PLAN.md#L275)
- README summary of practice: "per tafel eerst een uitleg (… wat keer betekent, sprongen op de getallenlijn, omdraaien, een trucje voor die tafel en een paar sommen), dan twee vrije oefenvormen … en 4 stappen naar het diploma (Op volgorde, Door elkaar, Omgekeerd, Vlot), plus 6 mixen, de grote mix en een meesterlevel. Sommen die lastig zijn komen vaker terug." — [README.md:30-33](README.md#L30)
- docs/HOSTING.md covers only the Mac Mini, launchd and GitHub Pages hosting. A grep finds no learning content in it — [docs/HOSTING.md:18-105](docs/HOSTING.md#L18)
- Open to-do in PLAN: "Nog te doen: testen op de echte iPad" — [PLAN.md:277](PLAN.md#L277)
- Inputs PLAN asks of the parent: "welke tafels ze nu op school doet" — [PLAN.md:290](PLAN.md#L290)

### Inferences
- The stated intent is strong on motivation and well-being and explicitly takes on conceptual understanding through the Uitleg. It does not state learning goals beyond "know the table" (e.g. use strategies, link × and ÷, reach automaticity within X seconds).

### Gaps
- No research sources or methods (e.g. Pluspunt, Wereld in Getallen, Getal & Ruimte, SLO goals) are cited in the docs. "Veel methodes" is the only reference ([PLAN.md:56](PLAN.md#L56)).

---

## 11. Cross-cutting summary: what is present versus explicitly ABSENT

### Takeaway
Present: the equal-groups meaning, a number line, commutativity with an array, one strategy per table (lesson only), picture-supported worked feedback on errors, Leitner spacing with a response-time ceiling, a missing first factor, error-like distractors, school-order sequencing, no visible timers, and contextual village tasks. Absent: strategy practice and strategy feedback during rounds, division, a missing second factor, word problems, ×0 and tables beyond 10, any understanding check beyond counting pictures, a diploma criterion for fluency or retention, mastery credit from practice, lesson or village, and parent guidance.

### Cited Findings
- PRESENT
  - Groups meaning with the "first number = groups" convention — [src/screens/LessonScreen.svelte:57](src/screens/LessonScreen.svelte#L57)
  - Number line with "+b" jumps — [src/screens/LessonScreen.svelte:240-257](src/screens/LessonScreen.svelte#L240)
  - Array flip for commutativity — [src/screens/LessonScreen.svelte:263-274](src/screens/LessonScreen.svelte#L263)
  - Per-table strategy — [src/lib/lesson.ts:22-91](src/lib/lesson.ts#L22)
  - Wrong-answer picture with the commuted fact — [src/screens/PlayScreen.svelte:283-292](src/screens/PlayScreen.svelte#L283)
  - Requeue once — [src/lib/round.ts:16-19](src/lib/round.ts#L16)
  - Leitner — [src/lib/learn.ts:159-257](src/lib/learn.ts#L159)
  - Missing first factor — [src/lib/learn.ts:221-222](src/lib/learn.ts#L221)
  - Error-like distractors — [src/lib/learn.ts:292-306](src/lib/learn.ts#L292)
  - Mixed review — [src/lib/learn.ts:223-228](src/lib/learn.ts#L223)
  - Flipped facts in mixes — [src/lib/learn.ts:238](src/lib/learn.ts#L238)
  - Speed as a bonus only — [src/lib/rewards.ts:18-26](src/lib/rewards.ts#L18)
  - Village context tasks — [src/screens/village/BakeryScreen.svelte:57](src/screens/village/BakeryScreen.svelte#L57)
- ABSENT (each confirmed by reading the generator, routing and feedback code)
  - Table/fact ×0, and tables 11-12 or facts with a > 10: `range10` only — [src/lib/learn.ts:201](src/lib/learn.ts#L201)
  - Division with ÷, sharing or measuring language. A grep of `src` for '÷', "delen", "gedeeld" and "verdelen" finds only a code comment in the vet screen ("een opstapje naar delen") — [src/screens/village/VetScreen.svelte:3](src/screens/village/VetScreen.svelte#L3). Elsewhere it is a PLAN remark — [PLAN.md:41](PLAN.md#L41)
  - Missing second factor (`a × ? = c`): 'missing' always hides a — [src/lib/learn.ts:19](src/lib/learn.ts#L19), [src/screens/PlayScreen.svelte:266-272](src/screens/PlayScreen.svelte#L266)
  - Word problems or story situations in rounds. The only Kinds are groups, normal and missing — [src/lib/learn.ts:5](src/lib/learn.ts#L5)
  - Strategy prompts or hints in rounds or in wrong-answer feedback. The explanation block contains only the picture, the product and the commuted fact — [src/screens/PlayScreen.svelte:283-292](src/screens/PlayScreen.svelte#L283)
  - Any reaction to slow answers — [src/screens/PlayScreen.svelte:137-172](src/screens/PlayScreen.svelte#L137)
  - Immediate retry after an error in official rounds (the item is requeued at the end) — [src/lib/round.ts:16-19](src/lib/round.ts#L16)
  - Read-aloud in rounds (no `speak` in PlayScreen) — [src/screens/PlayScreen.svelte:25](src/screens/PlayScreen.svelte#L25)
  - Child-constructed representations (draw or build groups, choose a matching picture or story), apart from tapping rows in the bakery
  - Explicit derived-fact or neighbour-fact ("buurtafel") practice across facts, and relationships between tables outside the 10 lesson tricks
  - A diploma criterion on speed, retention over days, or Leitner box level — [src/lib/learn.ts:270-274](src/lib/learn.ts#L270)
  - A step criterion above "finished once" (≥1 star always reached) — [src/lib/learn.ts:108-110](src/lib/learn.ts#L108), [src/lib/learn.ts:261](src/lib/learn.ts#L261)
  - Mastery updates from Slepen, Meerkeuze, the lesson quiz and village maths — [src/screens/PlayScreen.svelte:141](src/screens/PlayScreen.svelte#L141)
  - Transfer of mastery between commuted facts (3×7 and 7×3 kept apart) — [PLAN.md:78](PLAN.md#L78)
  - Daily/weekly goals or practice reminders (by design) — [PLAN.md:106](PLAN.md#L106)
  - Parent explanation of the didactics, session history or trends — [src/screens/ParentScreen.svelte:142-197](src/screens/ParentScreen.svelte#L142)

### Inferences
- The app is strongest at "start with meaning" (the Uitleg) and "spaced, low-stress retrieval with error-weighting" (Leitner plus a no-punishment design). Between the two there is a gap: no stage practises strategies and derived facts. The child sees the strategy once in the lesson and then goes straight to bare retrieval of a × b.
- The mastery gates (1 star per step, one error-free diploma run) are loose compared with the per-fact data the app already collects. The app could use its Leitner data for diploma and fluency criteria, but it does not.

### Gaps
- The code says nothing about real-world effectiveness (learning outcomes, engagement data). PLAN mentions only "de eerste testronde", which led to reward changes ([PLAN.md:91](PLAN.md#L91)).
- One small inconsistency: the `knownTables` comment and PLAN say village sums always include 1, 2, 5 and 10, but the code always adds only 2, 5 and 10 and filters out tables below 2 — [src/lib/village.ts:596-602](src/lib/village.ts#L596), [PLAN.md:207-208](PLAN.md#L207)
