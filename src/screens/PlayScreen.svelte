<script lang="ts">
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import CounterPill from '../components/CounterPill.svelte';
  import GroupsVisual from '../components/GroupsVisual.svelte';
  import Bolt from '../components/icons/Bolt.svelte';
  import NumPad from '../components/NumPad.svelte';
  import RoundResult from '../components/RoundResult.svelte';
  import { addCoins, finishRound, game } from '../lib/game.svelte';
  import { answerOf, makeRound, requeueIfWrong, type Question } from '../lib/round';
  import { coinsForAnswer, FAST_MS, praise, roundBonus, starsFor } from '../lib/rewards';
  import { sfx } from '../lib/sound';

  let { table, onhome }: { table: number; onhome: () => void } = $props();

  type Mark = 'todo' | 'good' | 'oops';

  let queue: Question[] = $state([]);
  let marks: Mark[] = $state([]);
  let index = $state(0);
  let typed = $state('');
  let feedback: 'none' | 'correct' | 'wrong' = $state('none');
  let shake = $state(false);
  let bubble = $state('');
  let popups: { id: number; amount: number; fast: boolean }[] = $state([]);
  let mascotBounce = $state(0);
  let startedAt = 0;
  let mistakes = 0;
  let correctCount = 0;
  let fastCount = 0;
  let earnedInRound = 0;
  let result: { stars: number; bonus: number; earned: number; correct: number; fast: number } | null = $state(null);
  let popupId = 0;

  const q = $derived(queue[index]);
  // Mascotte: het nieuwste dier uit het huis
  const mascot = $derived(game.animals[game.animals.length - 1]?.species ?? 'kitten');

  function start() {
    queue = makeRound(table);
    marks = queue.map(() => 'todo');
    index = 0;
    typed = '';
    feedback = 'none';
    bubble = 'Daar gaan we!';
    mistakes = correctCount = fastCount = earnedInRound = 0;
    result = null;
    startedAt = performance.now();
  }
  start();

  function digit(d: number) {
    if (feedback !== 'none' || typed.length >= 3) return;
    if (typed === '0') typed = '';
    typed += String(d);
    sfx.key();
  }

  function back() {
    if (feedback !== 'none') return;
    typed = typed.slice(0, -1);
    sfx.key();
  }

  function ok() {
    if (feedback !== 'none' || typed === '' || !q) return;
    const ms = performance.now() - startedAt;
    const correct = Number(typed) === answerOf(q);
    if (correct) {
      feedback = 'correct';
      const coins = coinsForAnswer(true, ms);
      const fast = ms < FAST_MS;
      if (fast) fastCount++;
      correctCount++;
      earnedInRound += coins;
      addCoins(coins);
      if (marks[index] === 'todo') marks[index] = 'good';
      bubble = praise();
      mascotBounce++;
      sfx.correct();
      setTimeout(() => sfx.coin(), 180);
      const id = popupId++;
      popups = [...popups, { id, amount: coins, fast }];
      setTimeout(() => (popups = popups.filter((p) => p.id !== id)), 1200);
      setTimeout(next, 1000);
    } else {
      feedback = 'wrong';
      mistakes += q.retry ? 0 : 1;
      marks[index] = 'oops';
      queue = requeueIfWrong(queue, q, false);
      if (marks.length < queue.length) marks = [...marks, 'todo'];
      bubble = 'Bijna! Kijk maar…';
      shake = true;
      setTimeout(() => (shake = false), 500);
      sfx.wrong();
    }
  }

  function next() {
    if (index + 1 >= queue.length) {
      const stars = starsFor(mistakes);
      const bonus = roundBonus(mistakes);
      finishRound(table, stars, bonus);
      result = { stars, bonus, earned: earnedInRound + bonus, correct: correctCount, fast: fastCount };
      return;
    }
    index++;
    typed = '';
    feedback = 'none';
    startedAt = performance.now();
  }
</script>

<div class="play">
  <svg class="backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="play-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#BDE3FF" />
        <stop offset="1" stop-color="#FFF4F7" />
      </linearGradient>
    </defs>
    <rect x="-400" y="-400" width="2400" height="1800" fill="url(#play-sky)" />
    <g fill="#fff" opacity=".9">
      <path class="c1" d="M180 200 a40 40 0 0 1 70 -26 a48 48 0 0 1 88 14 a34 34 0 0 1 6 68 h-156 a32 32 0 0 1 -8 -56 z" />
      <path class="c2" d="M1180 140 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
    </g>
    <path d="M-400 860 Q100 720 600 840 T1600 800 T2000 820 V1400 H-400 Z" fill="#C8EFD6" stroke="var(--ink)" stroke-width="5" />
    <path d="M-400 930 Q300 840 900 930 T2000 900 V1400 H-400 Z" fill="var(--mint)" stroke="var(--ink)" stroke-width="5" />
  </svg>

  <header>
    <button class="btn round paper" onpointerdown={onhome} aria-label="terug naar het huis">
      <svg viewBox="0 0 48 48" width="28" height="28"><path d="M12 12 L36 36 M36 12 L12 36" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" /></svg>
    </button>
    <div class="progress" aria-label="voortgang">
      {#each marks as m, i (i)}
        <span class="dot {m}" class:current={i === index && !result}></span>
      {/each}
    </div>
    <CounterPill value={game.coins} />
  </header>

  <main>
    <section class="left">
      <div class="card" class:correct={feedback === 'correct'} class:wrong={feedback === 'wrong'} class:shake>
        <div class="table-tag">Tafel van {table}</div>
        {#if q}
          <div class="sum">
            <span>{q.a}</span><span class="op">×</span><span>{q.b}</span><span class="op">=</span>
            {#if feedback === 'wrong'}
              <span class="answer fixed">{answerOf(q)}</span>
            {:else}
              <span class="answer" class:empty={typed === ''}>{typed || '?'}</span>
            {/if}
          </div>
          {#if feedback === 'wrong'}
            <div class="explain">
              <GroupsVisual a={q.a} b={q.b} />
              <p>{q.a} {q.a === 1 ? 'groepje' : 'groepjes'} van {q.b} is <strong>{answerOf(q)}</strong></p>
              <button class="btn sky big" onpointerdown={next}>Verder</button>
            </div>
          {/if}
        {/if}
        {#each popups as p (p.id)}
          <div class="popup">+{p.amount}{#if p.fast}<Bolt size={30} />{/if}</div>
        {/each}
      </div>
      <div class="mascot">
        {#if bubble}
          {#key bubble + index}
            <div class="bubble">{bubble}</div>
          {/key}
        {/if}
        <AnimalSprite species={mascot} width={180} happy={feedback === 'correct'} bounce={mascotBounce} />
      </div>
    </section>
    <section class="right">
      <NumPad disabled={feedback !== 'none'} ondigit={digit} onback={back} onok={ok} />
    </section>
  </main>

  {#if result}
    <RoundResult {...result} species={mascot} onagain={start} {onhome} />
  {/if}
</div>

<style>
  .play {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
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
  .c1 {
    animation: drift 20s ease-in-out infinite alternate;
  }
  .c2 {
    animation: drift 26s ease-in-out infinite alternate-reverse;
  }
  @keyframes drift {
    to {
      transform: translateX(120px);
    }
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .progress {
    flex: 1;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 3.5px solid var(--ink);
    background: var(--paper);
    transition: transform 0.2s;
  }
  .dot.good {
    background: var(--mint-deep);
  }
  .dot.oops {
    background: var(--peach-deep);
  }
  .dot.current {
    transform: scale(1.35);
    background: var(--butter);
  }
  main {
    flex: 1;
    display: grid;
    grid-template-columns: 1.25fr 1fr;
    align-items: center;
    gap: clamp(16px, 4vw, 48px);
    min-height: 0;
  }
  .left {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .right {
    display: flex;
    justify-content: center;
  }
  .card {
    position: relative;
    width: 100%;
    max-width: 640px;
    background: var(--paper);
    border: var(--line) solid var(--ink);
    border-radius: 40px;
    box-shadow: 0 10px 0 var(--ink);
    padding: clamp(26px, 5vmin, 48px) clamp(16px, 3vmin, 32px);
    text-align: center;
    transition: background 0.25s;
  }
  .card.correct {
    background: #e3f8ee;
  }
  .card.wrong {
    background: #fff1e6;
  }
  .card.shake {
    animation: shake 0.45s ease;
  }
  .table-tag {
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--pink);
    border: 3.5px solid var(--ink);
    border-radius: 999px;
    padding: 2px 18px;
    font-weight: 650;
    font-size: 1.2rem;
    white-space: nowrap;
  }
  .sum {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.22em;
    font-size: clamp(3.4rem, 11vmin, 6.5rem);
    font-weight: 650;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .op {
    color: var(--pink-deep);
  }
  .answer {
    min-width: 1.9em;
    padding: 0.06em 0.18em;
    border-radius: 24px;
    background: var(--cream);
    border: 4px solid var(--ink);
  }
  .answer.empty {
    color: #d9c6b4;
    border-style: dashed;
    animation: pulse 1.4s ease-in-out infinite;
  }
  .answer.fixed {
    background: var(--butter);
    animation: bump 0.4s ease;
  }
  .card.correct .answer {
    background: var(--mint);
  }
  .explain {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 22px;
    animation: rise 0.3s ease;
  }
  .explain p {
    margin: 0;
    font-size: 1.4rem;
  }
  .popup {
    position: absolute;
    top: 10px;
    right: 26px;
    display: flex;
    align-items: center;
    font-size: 2.4rem;
    font-weight: 700;
    color: var(--coin-deep);
    -webkit-text-stroke: 1.5px var(--ink);
    animation: popup 1.2s ease-out forwards;
  }
  .mascot {
    position: relative;
    align-self: flex-start;
    margin-left: 4%;
    display: flex;
    align-items: flex-end;
    gap: 10px;
  }
  .bubble {
    position: absolute;
    left: 180px;
    top: 30px;
    background: var(--paper);
    border: 3.5px solid var(--ink);
    border-radius: 22px;
    padding: 8px 18px;
    font-size: 1.4rem;
    font-weight: 600;
    white-space: nowrap;
    animation: rise 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  .bubble::before {
    content: '';
    position: absolute;
    left: -14px;
    top: 50%;
    width: 18px;
    height: 18px;
    background: var(--paper);
    border-left: 3.5px solid var(--ink);
    border-bottom: 3.5px solid var(--ink);
    transform: translateY(-50%) rotate(45deg);
  }

  @media (max-aspect-ratio: 1/1) {
    main {
      grid-template-columns: 1fr;
      align-content: center;
    }
    .mascot {
      display: none;
    }
  }
  @media (max-height: 700px) {
    .mascot {
      display: none;
    }
  }

  @keyframes shake {
    20%,
    60% {
      transform: translateX(-10px);
    }
    40%,
    80% {
      transform: translateX(10px);
    }
  }
  @keyframes pulse {
    50% {
      border-color: var(--pink-deep);
    }
  }
  @keyframes rise {
    from {
      transform: translateY(16px);
      opacity: 0;
    }
  }
  @keyframes popup {
    0% {
      transform: translateY(10px) scale(0.5);
      opacity: 0;
    }
    20% {
      transform: translateY(-10px) scale(1.15);
      opacity: 1;
    }
    100% {
      transform: translateY(-80px) scale(1);
      opacity: 0;
    }
  }
</style>
