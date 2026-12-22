<script lang="ts">
  // Uitleg: een korte les per tafel in vijf stapjes die je zelf aantikt.
  // 1. Wat betekent keer? (groepjes)  2. Steeds b erbij (getallenlijn)
  // 3. Omdraaien mag (rijtjes)  4. Een handig trucje  5. Nu jij! (vier sommen)
  // Alles kan voorgelezen worden. Klaar = de stap is gehaald (geen sterren om te jagen).
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import CounterPill from '../components/CounterPill.svelte';
  import GroupsVisual from '../components/GroupsVisual.svelte';
  import RoundResult from '../components/RoundResult.svelte';
  import Speaker from '../components/icons/Speaker.svelte';
  import { completeRound, game, type RoundOutcome } from '../lib/game.svelte';
  import { choiceOptions, LESSON_STEP, type Level, type Question } from '../lib/learn';
  import { exampleGroups, lessonQuiz, spoken, trickFor } from '../lib/lesson';
  import { practiceBonus, praise, REWARD } from '../lib/rewards';
  import { canSpeak, sfx, speak, stopSpeaking } from '../lib/sound';
  import { groupsOf, rowsOf } from '../lib/text';
  import { onDestroy } from 'svelte';

  let { table: b, onhome, onnext }: { table: number; onhome: () => void; onnext: (l: Level) => void } = $props();

  const level: Level = $derived({ type: 'step', table: b, step: LESSON_STEP });
  const ex = $derived(exampleGroups(b));
  const trick = $derived(trickFor(b));
  const mascot = $derived(game.animals[game.animals.length - 1]?.species ?? 'kitten');
  const PAGES = ['groups', 'hops', 'flip', 'trick', 'quiz'] as const;
  const colors = ['var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--butter)', 'var(--lavender)', 'var(--peach)'];

  let page = $state(0);
  // 1. groepjes
  let shown = $state(1);
  // 2. sprongen
  let hops = $state(0);
  // 3. omdraaien
  let flipped = $state(false);
  // 4. trucje
  let trickSteps = $state(1);
  // 5. zelf proberen
  let quiz: Question[] = $state([]);
  let qi = $state(0);
  let options: number[] = $state([]);
  let tried: number[] = $state([]);
  let solved = $state(false);
  let mistakes = 0;
  let quizNote = $state('');
  let bounce = $state(0);
  let result: (RoundOutcome & { stars: number; bonus: number; earned: number; correct: number; fast: number; mistakes: number }) | null =
    $state(null);

  const kind = $derived(PAGES[page]);
  const q = $derived(quiz[qi]);

  /** Kop en tekst van elke pagina (ook om voor te lezen). */
  const texts = $derived.by(() => {
    switch (kind) {
      case 'groups':
        return {
          title: 'Wat betekent keer?',
          body: `${ex} × ${b} betekent: ${ex} groepjes van ${b}. Het eerste getal zegt hoeveel groepjes er zijn. Het tweede getal zegt hoeveel er in elk groepje zitten.`,
        };
      case 'hops':
        return {
          title: `Steeds ${b} erbij`,
          body: `Bij elke som van de tafel komt er een groepje van ${b} bij. Spring maar mee op de getallenlijn: elke sprong is ${b}.`,
        };
      case 'flip':
        return {
          title: 'Omdraaien mag',
          body: `${rowsOf(ex, b)} zijn net zoveel als ${rowsOf(b, ex)}. Dus ${ex} × ${b} is hetzelfde als ${b} × ${ex}. Zo ken je meteen sommen uit andere tafels!`,
        };
      case 'trick':
        return { title: `Handig trucje: ${trick.title.toLowerCase()}`, body: trick.text };
      default:
        return { title: 'Nu jij!', body: 'Hoeveel is het? Kijk goed naar de groepjes en kies het goede antwoord.' };
    }
  });

  /** Geen regelafbreking midden in een som ("4 ×" en dan "3" op de volgende regel). */
  const nb = (s: string) => s.replace(/ ([×=+−]) /g, '\u00a0$1\u00a0');

  function say(text: string) {
    speak(spoken(text));
  }
  const readPage = () => say(`${texts.title}. ${texts.body}`);

  function go(to: number) {
    sfx.pop();
    page = to;
    if (PAGES[to] === 'quiz' && !quiz.length) startQuiz();
    // Na de klik: dan mag iOS ook praten.
    queueMicrotask(readPage);
  }

  function addGroup() {
    if (shown >= ex) return;
    shown++;
    sfx.pop();
    say(shown === ex ? `${groupsOf(ex, b)} is ${ex * b}. Dus ${ex} keer ${b} is ${ex * b}.` : `${groupsOf(shown, b)} is ${shown * b}`);
  }

  function hop() {
    if (hops >= 10) {
      hops = 0;
      return;
    }
    hops++;
    sfx.key();
    say(hops === 10 ? `${hops} × ${b} = ${hops * b}. Dat is de hele tafel van ${b}!` : `${hops} × ${b} = ${hops * b}`);
  }

  function flip() {
    flipped = !flipped;
    sfx.pop();
    say(flipped ? `${rowsOf(b, ex)} is ook ${ex * b}` : `${rowsOf(ex, b)} is ${ex * b}`);
  }

  function nextTrickStep() {
    if (trickSteps >= trick.steps.length) {
      trickSteps = 1;
      return;
    }
    trickSteps++;
    sfx.key();
    const last = trickSteps === trick.steps.length;
    say(trick.steps[trickSteps - 1] + (last && trick.extra ? `. ${trick.extra}` : ''));
  }

  function startQuiz() {
    quiz = lessonQuiz(b);
    qi = 0;
    mistakes = 0;
    prepare();
  }

  function prepare() {
    tried = [];
    solved = false;
    quizNote = '';
    options = quiz[qi] ? choiceOptions(quiz[qi]) : [];
  }

  function pick(n: number) {
    if (!q || solved || tried.includes(n)) return;
    if (n === q.a * q.b) {
      solved = true;
      bounce++;
      sfx.correct();
      quizNote = `${praise()} ${q.a} groepjes van ${q.b} is ${n}.`;
      say(quizNote);
      setTimeout(() => {
        if (qi + 1 >= quiz.length) finish();
        else {
          qi++;
          prepare();
        }
      }, 1400);
    } else {
      if (!tried.length) mistakes++;
      tried = [...tried, n];
      sfx.wrong();
      quizNote =
        b === 1
          ? `Nog niet. In elk groepje zit er maar 1. Tel de groepjes maar!`
          : `Nog niet. Tel de groepjes met sprongen van ${q.b}: ${[1, 2, 3].slice(0, q.a).map((i) => i * q.b).join(', ')}${q.a > 3 ? ', …' : '.'}`;
      say(quizNote);
    }
  }

  function finish() {
    stopSpeaking();
    const bonus = practiceBonus(mistakes);
    const outcome = completeRound(level, 3, mistakes, bonus);
    result = { ...outcome, stars: 3, bonus, earned: bonus + outcome.starCoins + outcome.bolts.length * REWARD.bolt, correct: quiz.length, fast: 0, mistakes };
  }

  function again() {
    result = null;
    shown = 1;
    hops = 0;
    flipped = false;
    trickSteps = 1;
    quiz = [];
    page = 0;
  }

  onDestroy(stopSpeaking);

  // Getallenlijn
  const W = 1000;
  const X0 = 40;
  const X1 = 960;
  const xOf = (v: number) => X0 + (v / (10 * b)) * (X1 - X0);
  const units = $derived(10 * b <= 50 ? Array.from({ length: 10 * b + 1 }, (_, i) => i) : []);
</script>

<div class="lesson">
  <svg class="backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="lesson-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FDE7C8" />
        <stop offset="1" stop-color="#FFF4F7" />
      </linearGradient>
    </defs>
    <rect x="-400" y="-400" width="2400" height="1800" fill="url(#lesson-sky)" />
    <path d="M-400 900 Q300 820 900 900 T2000 880 V1400 H-400 Z" fill="var(--mint)" stroke="var(--ink)" stroke-width="5" />
  </svg>

  <header>
    <button class="btn round paper" onclick={() => (sfx.key(), onhome())} aria-label="stoppen met de uitleg">
      <svg viewBox="0 0 48 48" width="28" height="28"><path d="M12 12 L36 36 M36 12 L12 36" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" /></svg>
    </button>
    <div class="tag">Tafel van {b} · Uitleg</div>
    <div class="pages" aria-label="stap {page + 1} van {PAGES.length}">
      {#each PAGES as p, i (p)}<span class="pdot" class:on={i === page} class:done={i < page}></span>{/each}
    </div>
    <CounterPill value={game.coins} />
  </header>

  <main>
    <div class="mascot"><AnimalSprite species={mascot} width={150} happy={solved} {bounce} /></div>

    <section class="card">
      {#key page}
        <div class="page">
          <div class="head">
            <h2>{texts.title}</h2>
            {#if canSpeak}
              <button class="btn round sky speak" onclick={readPage} aria-label="lees voor"><Speaker size={30} /></button>
            {/if}
          </div>
          <p class="body">{nb(texts.body)}</p>

          <div class="stage">
            {#if kind === 'groups'}
              <GroupsVisual a={shown} b={b} />
              <p class="line">
                {groupsOf(shown, b)} = <strong>{shown * b}</strong>
              </p>
              {#if shown < ex}
                <button class="btn butter big" onclick={addGroup}>Nog een groepje</button>
              {:else}
                <p class="big-sum">{ex} <i>×</i> {b} <i>=</i> {ex * b}</p>
              {/if}
            {:else if kind === 'hops'}
              <svg class="numline" viewBox="0 0 {W} 210" aria-hidden="true">
                <line x1={X0} y1="150" x2={X1} y2="150" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" />
                {#each units as u (u)}
                  <line x1={xOf(u)} y1="143" x2={xOf(u)} y2="157" stroke="var(--ink)" stroke-width="2" opacity=".5" />
                {/each}
                {#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
                  <line x1={xOf(i * b)} y1="136" x2={xOf(i * b)} y2="164" stroke="var(--ink)" stroke-width="4" />
                  <text x={xOf(i * b)} y="196" class="num" class:reached={i <= hops && i > 0}>{i * b}</text>
                {/each}
                {#each Array.from({ length: hops }, (_, i) => i + 1) as i (i)}
                  {@const x1 = xOf((i - 1) * b)}
                  {@const x2 = xOf(i * b)}
                  <path class="arc" d="M{x1} 140 Q{(x1 + x2) / 2} 40 {x2} 140" fill="none" stroke={colors[(i - 1) % colors.length]} stroke-width="9" stroke-linecap="round" />
                  <path class="dots" d="M{x1} 140 Q{(x1 + x2) / 2} 40 {x2} 140" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="2 9" />
                  <text x={(x1 + x2) / 2} y="78" class="plus">+{b}</text>
                {/each}
                <circle class="frog" cx={xOf(hops * b)} cy="140" r="16" fill="var(--pink-deep)" stroke="var(--ink)" stroke-width="4" />
              </svg>
              <p class="line">
                {#if hops === 0}Tik op <strong>Spring!</strong>
                {:else}{hops} × {b} = <strong>{hops * b}</strong>{#if hops === 10}: de hele tafel van {b}!{/if}{/if}
              </p>
              <button class="btn butter big" onclick={hop}>{hops >= 10 ? 'Nog een keer' : 'Spring!'}</button>
            {:else if kind === 'flip'}
              {@const rows = flipped ? b : ex}
              {@const cols = flipped ? ex : b}
              <div class="array" style="--cols:{cols}">
                {#each Array.from({ length: rows * cols }, (_, i) => i) as i (i)}
                  <span class="cell" style="--c:{colors[(flipped ? i % cols : Math.floor(i / cols)) % colors.length]}"></span>
                {/each}
              </div>
              <p class="line">
                {rowsOf(rows, cols)} = <strong>{ex * b}</strong>
              </p>
              <button class="btn butter big" onclick={flip}>Draai om</button>
            {:else if kind === 'trick'}
              <ol class="trick">
                {#each trick.steps.slice(0, trickSteps) as s, i (i)}
                  <li class:first={i === 0}>{s}</li>
                {/each}
              </ol>
              {#if trickSteps >= trick.steps.length && trick.extra}<p class="extra">{trick.extra}</p>{/if}
              <button class="btn butter big" onclick={nextTrickStep}>{trickSteps >= trick.steps.length ? 'Nog een keer' : 'Laat zien'}</button>
            {:else if q}
              <div class="quiz">
                <GroupsVisual a={q.a} b={q.b} />
                <p class="big-sum">{q.a} <i>×</i> {q.b} <i>=</i> {solved ? q.a * q.b : '?'}</p>
                <div class="options">
                  {#each options as n, i (n)}
                    <button
                      class="btn opt {['sky', 'mint', 'butter', 'lavender'][i]}"
                      class:hit={solved && n === q.a * q.b}
                      class:miss={tried.includes(n)}
                      disabled={solved || tried.includes(n)}
                      onclick={() => pick(n)}>{n}</button
                    >
                  {/each}
                </div>
                <p class="note">{quizNote || `Som ${qi + 1} van ${quiz.length}`}</p>
              </div>
            {/if}
          </div>
        </div>
      {/key}
    </section>
  </main>

  <footer>
    <button class="btn paper big" onclick={() => go(page - 1)} disabled={page === 0} class:hidden={page === 0}>Terug</button>
    {#if kind !== 'quiz'}
      <button class="btn mint big" onclick={() => go(page + 1)}>{page === PAGES.length - 2 ? 'Nu ik!' : 'Verder'}</button>
    {/if}
  </footer>

  {#if result}
    <RoundResult
      {...result}
      {level}
      species={mascot}
      onagain={again}
      {onhome}
      next={{ type: 'practice', table: b, mode: 'drag' }}
      onnext={(l) => onnext(l)}
    />
  {/if}
</div>

<style>
  .lesson {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: max(16px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom))
      max(20px, env(safe-area-inset-left));
  }
  .backdrop {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .tag {
    background: var(--butter);
    border: 3.5px solid var(--ink);
    border-radius: 999px;
    padding: 4px 20px;
    font-weight: 650;
    font-size: 1.25rem;
    white-space: nowrap;
  }
  .pages {
    flex: 1;
    display: flex;
    justify-content: center;
    gap: 10px;
  }
  .pdot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 3.5px solid var(--ink);
    background: var(--paper);
    transition: transform 0.2s;
  }
  .pdot.done {
    background: var(--mint-deep);
  }
  .pdot.on {
    background: var(--butter);
    transform: scale(1.3);
  }
  main {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .mascot {
    align-self: flex-end;
    flex-shrink: 0;
  }
  .card {
    width: min(100%, 860px);
    max-height: 100%;
    overflow-y: auto;
    background: var(--paper);
    border: var(--line) solid var(--ink);
    border-radius: 36px;
    box-shadow: 0 10px 0 var(--ink);
    padding: clamp(18px, 3vmin, 30px) clamp(20px, 4vmin, 40px);
  }
  .page {
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: rise 0.3s ease;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  h2 {
    margin: 0;
    font-size: clamp(1.7rem, 4.6vmin, 2.4rem);
    font-weight: 700;
  }
  .speak {
    flex-shrink: 0;
  }
  .body {
    margin: 0;
    font-size: clamp(1.15rem, 2.9vmin, 1.45rem);
    line-height: 1.4;
    font-weight: 550;
  }
  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding-top: 10px;
    min-height: clamp(220px, 36vh, 340px);
    justify-content: center;
  }
  .line {
    margin: 0;
    font-size: clamp(1.4rem, 3.6vmin, 1.9rem);
    font-weight: 600;
  }
  .big-sum {
    margin: 0;
    font-size: clamp(2.4rem, 7vmin, 3.6rem);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    animation: bump 0.4s ease;
  }
  .big-sum i {
    font-style: normal;
    color: var(--pink-deep);
  }
  .numline {
    width: 100%;
    max-width: 780px;
  }
  .numline .num {
    font: 650 26px var(--font);
    fill: var(--ink-soft);
    text-anchor: middle;
  }
  .numline .num.reached {
    fill: var(--ink);
    font-size: 30px;
  }
  .numline .plus {
    font: 700 24px var(--font);
    fill: var(--pink-text);
    text-anchor: middle;
  }
  .arc {
    stroke-dasharray: 400;
    animation: draw 0.45s ease-out;
  }
  .frog {
    transition: cx 0.45s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .array {
    display: grid;
    grid-template-columns: repeat(var(--cols), 26px);
    gap: 6px;
    padding: 12px;
    border-radius: 18px;
    background: var(--cream);
    border: 3px solid var(--ink);
    animation: bump 0.4s ease;
  }
  .cell {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--c);
    border: 3px solid var(--ink);
  }
  .trick {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .trick li {
    padding: 6px 22px;
    border-radius: 18px;
    background: var(--cream);
    border: 3px solid var(--ink);
    font-size: clamp(1.5rem, 4.2vmin, 2.2rem);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    animation: rise 0.3s ease;
  }
  .trick li.first {
    background: var(--butter);
  }
  .extra {
    margin: 0;
    max-width: 560px;
    text-align: center;
    font-size: 1.2rem;
    font-weight: 600;
    color: var(--ink-soft);
  }
  .quiz {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .options {
    display: grid;
    grid-template-columns: repeat(4, minmax(90px, 130px));
    gap: 14px;
  }
  .opt {
    border-radius: 24px;
    padding: 0.35em 0;
    font-size: clamp(1.8rem, 5vmin, 2.6rem);
    font-variant-numeric: tabular-nums;
  }
  .opt.hit {
    --c: var(--mint-deep);
    animation: bump 0.4s ease;
  }
  .opt.miss {
    --c: #eee3d6;
    color: var(--ink-soft);
    animation: shake 0.45s ease;
  }
  .note {
    margin: 0;
    min-height: 1.6em;
    font-size: 1.2rem;
    font-weight: 600;
    color: var(--ink-soft);
    text-align: center;
  }
  footer {
    display: flex;
    justify-content: space-between;
    gap: 16px;
  }
  footer .hidden {
    visibility: hidden;
  }

  @media (max-aspect-ratio: 1/1), (max-height: 700px) {
    .mascot {
      display: none;
    }
  }
  @media (max-aspect-ratio: 1/1) {
    .options {
      grid-template-columns: repeat(2, 130px);
    }
  }
  @keyframes draw {
    from {
      stroke-dashoffset: 400;
    }
  }
  @keyframes shake {
    20%,
    60% {
      transform: translateX(-8px);
    }
    40%,
    80% {
      transform: translateX(8px);
    }
  }
  @keyframes rise {
    from {
      transform: translateY(12px);
      opacity: 0;
    }
  }
</style>
