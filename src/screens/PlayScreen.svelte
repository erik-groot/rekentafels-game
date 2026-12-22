<script lang="ts">
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import ArrayVisual from '../components/ArrayVisual.svelte';
  import CounterPill from '../components/CounterPill.svelte';
  import GroupsVisual from '../components/GroupsVisual.svelte';
  import Bolt from '../components/icons/Bolt.svelte';
  import NumPad from '../components/NumPad.svelte';
  import RoundResult from '../components/RoundResult.svelte';
  import { addCoins, completeRound, game, noteAnswer, type RoundOutcome } from '../lib/game.svelte';
  import {
    answerOf,
    buildRound,
    choiceOptions,
    diplomaUnlocked,
    factKey,
    FAST_STEP,
    isHelpedKind,
    isSpeedRound,
    levelTitle,
    MIXED_STEP,
    nextLevel,
    roundStars,
    SMART_STEP,
    stepsFor,
    stepStars,
    stepUnlocked,
    type Level,
    type Question,
  } from '../lib/learn';
  import { deriveFrom, hintFor, mistakeNote, pictureFor, strategyFor } from '../lib/lesson';
  import { requeueIfWrong } from '../lib/round';
  import { coinsForAnswer, FAST_MS, learnCoins, practiceBonus, praise, REWARD, roundBonus, STREAK_EVERY } from '../lib/rewards';
  import { modal } from '../lib/modal';
  import { sfx } from '../lib/sound';
  import { onDestroy, onMount } from 'svelte';

  let { level, onhome, onnext }: { level: Level; onhome: () => void; onnext: (l: Level) => void } = $props();

  type Mark = 'todo' | 'good' | 'oops';

  let queue: Question[] = $state([]);
  let marks: Mark[] = $state([]);
  let index = $state(0);
  let typed = $state('');
  let feedback: 'none' | 'correct' | 'wrong' = $state('none');
  let shake = $state(false);
  let bubble = $state('');
  let popups: { id: number; text: string; fast: boolean; gain?: boolean }[] = $state([]);
  let mascotBounce = $state(0);
  let startedAt = 0;
  let mistakes = 0;
  let correctCount = 0;
  let fastCount = 0;
  let streak = 0;
  let streakCoins = 0;
  let earnedInRound = 0;
  let firstTotal = 0;
  let result:
    | (RoundOutcome & { stars: number; bonus: number; earned: number; correct: number; fast: number; mistakes: number; mastered: boolean; streakCoins: number; gainCoins: number })
    | null = $state(null);
  // Een stap die al 3 sterren had: geen muntjes per som, wel voor leerwinst.
  let mastered = false;
  // Slim rekenen, zelf splitsen: na hoeveel rijen de lijn staat.
  let splitAt: number | undefined = $state(undefined);
  // Omdraaien: het plaatje draait een kwartslag.
  let turned = $state(false);
  // "Hoe dan?": pas na 3 seconden te tikken, zodat je eerst zelf nadenkt.
  let helpReady = $state(false);
  let helpOpen = $state(false);
  let timers: ReturnType<typeof setTimeout>[] = [];
  // Na een fout: de uitleg (bij een som die al goed zat eerst alleen het antwoord).
  let whyOpen = $state(true);
  let wrongGiven = $state(0);
  // Traag maar goed: een tip om het sneller te doen, hooguit twee per ronde.
  let tip = $state('');
  let tips = 0;
  let gainCoins = 0;
  let popupId = 0;
  // Stoppen vragen we eerst na, zodat een per ongeluk getikt kruisje de ronde niet weggooit.
  let quitting = $state(false);
  // Na een goed antwoord vanzelf door. Staat stil zolang we vragen of je wilt stoppen.
  let nextTimer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => {
    clearTimeout(nextTimer);
    for (const t of timers) clearTimeout(t);
  });
  let scroll: HTMLElement | undefined = $state();

  const q = $derived(queue[index]);
  // Een hoge kaart (plaatje of uitleg): dan wijkt de mascotte.
  const tall = $derived.by(() => !!q && (feedback === 'wrong' || helpOpen || ['groups', 'derive', 'split', 'flip'].includes(q.kind)));
  const title = $derived(levelTitle(level));
  const isDiploma = $derived(level.type === 'diploma');
  const speedy = $derived(level.type === 'step' && level.step === FAST_STEP);
  const smart = $derived(level.type === 'step' && level.step === SMART_STEP);
  // "Hoe dan?" bij Door elkaar en Vlot.
  const canAskHow = $derived(level.type === 'step' && (level.step === MIXED_STEP || level.step === FAST_STEP));
  // Sommen van Slim rekenen leggen we uit vanuit het aantal groepjes (nooit omdraaien).
  const byGroups = $derived(!!q && isHelpedKind(q.kind) && q.kind !== 'flip');
  const known = $derived(
    !q ? '' : q.kind === 'flip' ? `${q.b} × ${q.a} = ${q.a * q.b}` : q.kind === 'derive' ? knownOf(q) : '',
  );
  const derivePic = $derived(q && q.kind === 'derive' && !q.bare ? pictureFor(q.a, q.b, { groups: true }) : null);
  const explainPic = $derived(q ? pictureFor(q.a, q.b, { reveal: true, groups: byGroups }) : null);
  const howPic = $derived(q ? pictureFor(q.a, q.b) : null);
  const how = $derived(q ? hintFor(q.a, q.b) : null);
  const note = $derived.by(() => (q && feedback === 'wrong' && q.kind !== 'missing' ? mistakeNote(q.a, q.b, wrongGiven) : null));
  const prevFast = $derived(level.type === 'step' ? (game.lastFast[String(level.table)] ?? null) : null);

  function knownOf(x: Question) {
    const { from } = deriveFrom(x.a, x.b);
    return `${from} × ${x.b} = ${from * x.b}`;
  }
  // Bliksemmuntjes alleen waar snelheid de bedoeling is: Vlot en het Meesterlevel.
  const speedRound = $derived(isSpeedRound(level));
  // Vrij oefenen: geen sterren en geen muntjes per som (wel aan het eind), telt niet mee voor de beheersing.
  const practice = $derived(level.type === 'practice');
  const choice = $derived(level.type === 'practice' && level.mode === 'choice');
  let options: number[] = $state([]);
  let picked: number | null = $state(null);
  // Mascotte: het nieuwste dier uit het huis
  const mascot = $derived(game.animals[game.animals.length - 1]?.species ?? 'kitten');

  function start() {
    queue = buildRound(level, game, Date.now(), Math.random, game.settings.hidden);
    firstTotal = queue.length;
    marks = queue.map(() => 'todo');
    index = 0;
    typed = '';
    feedback = 'none';
    bubble = isDiploma
      ? 'Zet hem op!'
      : speedy
        ? prevFast !== null
          ? `Vorige keer ${prevFast} bliksemsnel!`
          : 'Zo snel als je kunt!'
        : smart
          ? 'Reken slim!'
          : 'Daar gaan we!';
    mistakes = correctCount = fastCount = earnedInRound = streak = streakCoins = tips = gainCoins = 0;
    mastered = level.type === 'step' && stepStars(game, level.table, level.step) >= 3;
    result = null;
    quitting = false;
    prepare();
  }

  /** Klaarzetten voor de som op `index`. */
  function prepare() {
    picked = null;
    options = choice && queue[index] ? choiceOptions(queue[index]) : [];
    splitAt = undefined;
    turned = false;
    helpReady = helpOpen = false;
    tip = '';
    for (const t of timers) clearTimeout(t);
    timers = [];
    if (canAskHow) timers.push(setTimeout(() => (helpReady = true), 3000));
    if (queue[index]?.kind === 'flip') timers.push(setTimeout(() => (turned = true), 1200));
    startedAt = performance.now();
  }

  function askHow() {
    if (!helpReady || feedback !== 'none' || !q) return;
    sfx.key();
    helpOpen = true;
    // Met hulp goed telt niet mee voor een hoger bakje.
    queue[index] = { ...q, helped: true };
  }

  function chooseSplit(rows: number) {
    if (feedback !== 'none' || quitting) return;
    splitAt = rows;
    sfx.key();
  }

  function pick(n: number) {
    if (feedback !== 'none' || quitting) return;
    picked = n;
    typed = String(n);
    ok();
  }
  start();

  function askQuit() {
    sfx.key();
    // Nog niets beantwoord: gewoon terug.
    if (index === 0 && feedback === 'none' && typed === '') onhome();
    else if (practice) onhome(); // oefenen: er valt niets te verliezen
    else {
      clearTimeout(nextTimer);
      quitting = true;
    }
  }

  function keepPlaying() {
    quitting = false;
    // Tijd van het nadenken over stoppen telt niet mee voor de bliksem.
    if (feedback === 'none') startedAt = performance.now();
    else if (feedback === 'correct') nextTimer = setTimeout(next, 700);
  }

  /** De terugknop van de browser: eerst vragen, net als bij het kruisje. */
  function onleave(e: Event) {
    if (result || practice || (index === 0 && feedback === 'none' && typed === '')) return;
    e.preventDefault();
    clearTimeout(nextTimer);
    quitting = true;
  }

  onMount(() => {
    window.addEventListener('tafelsterug', onleave);
    return () => window.removeEventListener('tafelsterug', onleave);
  });

  function onkeydown(e: KeyboardEvent) {
    // Een knop met focus handelt Enter zelf af.
    if (e.target instanceof HTMLButtonElement) return;
    if (!quitting && feedback === 'wrong' && e.key === 'Enter') next();
  }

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

  function pop(text: string, fast = false, gain = false) {
    const id = popupId++;
    popups = [...popups, { id, text, fast, gain }];
    setTimeout(() => (popups = popups.filter((p) => p.id !== id)), 1200);
  }

  function ok() {
    if (feedback !== 'none' || typed === '' || !q) return;
    if (q.kind === 'split' && !splitAt) return;
    const ms = performance.now() - startedAt;
    const correct = Number(typed) === answerOf(q);
    const boxBefore = game.facts[factKey(q.a, q.b)]?.box ?? 0;
    const news = practice ? { stuck: false, remembered: false } : noteAnswer(q, correct, ms);
    if (correct && practice) {
      feedback = 'correct';
      correctCount++;
      if (marks[index] === 'todo') marks[index] = 'good';
      bubble = praise();
      mascotBounce++;
      sfx.correct();
      nextTimer = setTimeout(next, 900);
    } else if (correct) {
      feedback = 'correct';
      const fast = ms < FAST_MS && !q.helped;
      // Muntjes per som, maar niet in een stap die al 3 sterren heeft: daar telt alleen leerwinst.
      const base = mastered ? 0 : smart ? REWARD.derived : coinsForAnswer(true, fast ? ms : FAST_MS, speedRound);
      const gain = Math.min(learnCoins(news), REWARD.gainMax - gainCoins);
      gainCoins += gain;
      if (fast) fastCount++;
      correctCount++;
      earnedInRound += base + gain;
      addCoins(base + gain);
      if (marks[index] === 'todo') marks[index] = 'good';
      streak++;
      bubble = news.remembered ? 'Onthouden!' : news.stuck ? 'Deze zit!' : praise();
      mascotBounce++;
      sfx.correct();
      if (base + gain > 0) setTimeout(() => sfx.coin(), 180);
      if (base > 0) pop(`+${base}`, fast && speedRound);
      if (gain > 0) setTimeout(() => pop(`+${gain} ${news.remembered ? 'onthouden' : 'deze zit'}`, false, true), base > 0 ? 300 : 0);
      if (!mastered && streak % STREAK_EVERY === 0) {
        streakCoins += REWARD.streak;
        earnedInRound += REWARD.streak;
        addCoins(REWARD.streak);
        bubble = `${streak} goed op rij!`;
        setTimeout(() => pop(`+${REWARD.streak} reeks`), 350);
      }
      // Goed, maar traag bij een som die nog niet vastzit: laat zien hoe het sneller kan.
      let wait = 1000;
      if (ms > 6000 && boxBefore <= 2 && q.kind === 'normal' && !q.retry && !q.helped && !practice && tips < 2) {
        tips++;
        tip = `Zo gaat hij sneller: ${strategyFor(q.a, q.b).short}.`;
        bubble = 'Goed zo!';
        wait = 3500;
      }
      nextTimer = setTimeout(next, wait);
    } else {
      feedback = 'wrong';
      wrongGiven = Number(typed);
      // Zat hij al goed (bakje 3 of 4)? Dan eerst alleen het goede antwoord, de uitleg achter "Hoe dan?".
      whyOpen = boxBefore < 3 || isHelpedKind(q.kind);
      mistakes += q.retry ? 0 : 1;
      streak = 0;
      marks[index] = 'oops';
      // Meteen nog een keer, met de uitleg klein erbij (telt niet als extra fout),
      // en aan het eind van de ronde nog eens.
      let nq = queue;
      if (!q.again) {
        nq = [...nq.slice(0, index + 1), { ...q, again: true, retry: true, helped: false }, ...nq.slice(index + 1)];
        marks = [...marks.slice(0, index + 1), 'todo', ...marks.slice(index + 1)];
      }
      const withEnd = requeueIfWrong(nq, q, false);
      if (withEnd.length > nq.length) marks = [...marks, 'todo'];
      queue = withEnd;
      bubble = 'Bijna! Kijk maar…';
      shake = true;
      setTimeout(() => (shake = false), 500);
      sfx.wrong();
    }
  }

  function next() {
    if (index + 1 >= queue.length) {
      const stars = practice ? 0 : roundStars(level, mistakes, fastCount, firstTotal);
      const bonus = practice ? practiceBonus(mistakes) : roundBonus(mistakes, mastered);
      const outcome = completeRound(level, stars, mistakes, bonus, fastCount);
      result = {
        ...outcome,
        stars,
        bonus,
        earned:
          earnedInRound + bonus + outcome.starCoins + (outcome.diploma ? REWARD.diploma : 0) + outcome.bolts.length * REWARD.bolt,
        correct: correctCount,
        fast: fastCount,
        mistakes,
        mastered,
        streakCoins,
        gainCoins,
      };
      return;
    }
    index++;
    typed = '';
    feedback = 'none';
    scroll?.scrollTo({ top: 0 });
    if (queue[index]?.again) bubble = 'Nog een keer!';
    prepare();
  }

  // Volgende oefening: liefst de volgende stap (of het diploma) van dezelfde tafel.
  const upcoming = $derived.by((): Level | null => {
    if (!result) return null;
    // Na het oefenen: verder op weg naar het diploma van deze tafel.
    const { order, hidden } = game.settings;
    const visible = order.filter((t) => !hidden.includes(t));
    if (level.type === 'practice') return nextLevel(game, [level.table, ...visible.filter((t) => t !== level.table)], Date.now(), hidden);
    if (level.type === 'step') {
      const t = level.table;
      const steps = stepsFor(t);
      const after = steps[steps.indexOf(level.step) + 1];
      if (after !== undefined && stepUnlocked(game, t, after)) return { type: 'step', table: t, step: after };
      if (after === undefined && diplomaUnlocked(game, t) && !game.diplomas.includes(t)) return { type: 'diploma', table: t };
    }
    return nextLevel(game, visible, Date.now(), hidden);
  });
</script>

<svelte:window {onkeydown} />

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
    <button class="btn round paper" onclick={askQuit} aria-label="stoppen met deze ronde">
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
    <section class="left" class:tall>
      <div class="card" class:correct={feedback === 'correct'} class:wrong={feedback === 'wrong'} class:shake>
        <div class="table-tag" class:gold={isDiploma}>{title}</div>
        <div class="scroll" bind:this={scroll}>
        {#if q}
          {#if known && feedback !== 'wrong'}
            <div class="known">Je weet: <strong>{known}</strong></div>
          {/if}
          {#if q.kind === 'groups' && feedback !== 'wrong'}
            <div class="groups-hint">
              <GroupsVisual a={q.a} b={q.b} />
              <p>{q.a} {q.a === 1 ? 'groepje' : 'groepjes'} van {q.b}</p>
            </div>
          {:else if derivePic && feedback !== 'wrong'}
            <div class="smart-hint">
              <ArrayVisual a={derivePic.rows} b={derivePic.cols} parts={derivePic.parts} ghost={derivePic.ghost} labels={derivePic.labels} />
              <p>{deriveFrom(q.a, q.b).hint}</p>
            </div>
          {:else if q.kind === 'split' && feedback !== 'wrong'}
            <div class="smart-hint">
              <ArrayVisual a={q.a} b={q.b} chosen={splitAt} onsplit={chooseSplit} />
              <p>{splitAt ? 'Hoeveel is het samen?' : 'Splits hem in twee stukken: tik tussen twee rijen.'}</p>
            </div>
          {:else if q.kind === 'flip' && feedback !== 'wrong'}
            <div class="smart-hint">
              <button class="turn-box" style="--n:{Math.max(q.a, q.b)}" onclick={() => (turned = !turned)} aria-label="draai het plaatje om">
                <span class="turn" class:turned><ArrayVisual a={q.a} b={q.b} small /></span>
              </button>
              <p>{turned ? `${q.b} groepjes van ${q.a}: net zoveel stippen!` : `${q.a} groepjes van ${q.b}`}</p>
            </div>
          {/if}
          <div class="sum">
            {#if q.kind === 'missing'}
              {#if feedback === 'wrong'}
                <span class="answer fixed">{answerOf(q)}</span>
              {:else}
                <span class="answer" class:empty={typed === ''}>{typed || '?'}</span>
              {/if}
              <span class="op">×</span><span>{q.b}</span><span class="op">=</span><span>{q.a * q.b}</span>
            {:else}
              <span>{q.a}</span><span class="op">×</span><span>{q.b}</span><span class="op">=</span>
              {#if feedback === 'wrong'}
                <span class="answer fixed">{answerOf(q)}</span>
              {:else}
                <span class="answer" class:empty={typed === ''}>{typed || '?'}</span>
              {/if}
            {/if}
          </div>
          {#if q.review && feedback === 'none' && !q.again}<div class="review">Weet je deze nog?</div>{/if}
          {#if q.again && feedback === 'none'}<p class="again-tip">{strategyFor(q.a, q.b, byGroups).text}</p>{/if}
          {#if tip && feedback === 'correct'}<p class="tip">{tip}</p>{/if}
          {#if canAskHow && feedback === 'none' && !q.again}
            {#if helpOpen && how && howPic}
              <div class="how">
                {#if how.known}<div class="known">Je weet: <strong>{how.known}</strong></div>{/if}
                <ArrayVisual a={howPic.rows} b={howPic.cols} parts={howPic.parts} ghost={howPic.ghost} labels={howPic.labels} small />
                <p>{how.hint}</p>
              </div>
            {:else}
              <button class="btn paper how-btn" class:ready={helpReady} disabled={!helpReady} onclick={askHow}>Hoe dan?</button>
            {/if}
          {/if}
          {#if feedback === 'wrong'}
            <div class="explain">
              {#if note}<p class="note">{note}</p>{/if}
              {#if whyOpen && explainPic}
                <ArrayVisual
                  a={explainPic.rows}
                  b={explainPic.cols}
                  parts={explainPic.parts}
                  ghost={explainPic.ghost}
                  labels={explainPic.labels}
                  small
                />
                <p>{strategyFor(q.a, q.b, byGroups).text}</p>
                {#if q.kind === 'missing'}<p>Dus er mist een <strong>{q.a}</strong>.</p>{/if}
              {:else}
                <button class="btn paper" onclick={() => (whyOpen = true)}>Hoe dan?</button>
              {/if}
            </div>
          {/if}
        {/if}
        </div>
        {#if feedback === 'wrong'}<button class="btn sky big go-on" onclick={next}>Verder</button>{/if}
        {#each popups as p (p.id)}
          <div class="popup" class:gain={p.gain}>{p.text}{#if p.fast}<Bolt size={30} />{/if}</div>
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
      {#if choice}
        <div class="choices" class:disabled={feedback !== 'none' || quitting}>
          {#each options as n, i (n)}
            {@const right = q && n === answerOf(q)}
            <button
              class="btn choice {['sky', 'mint', 'butter', 'lavender'][i]}"
              class:hit={feedback !== 'none' && right}
              class:miss={feedback === 'wrong' && picked === n}
              disabled={feedback !== 'none' || quitting}
              onpointerdown={(e) => (e.preventDefault(), pick(n))}
              onclick={(e) => e.detail === 0 && pick(n)}>{n}</button
            >
          {/each}
        </div>
      {:else}
        <NumPad disabled={feedback !== 'none' || quitting || (q?.kind === 'split' && !splitAt)} ondigit={digit} onback={back} onok={ok} />
      {/if}
    </section>
  </main>

  <p class="sr" role="status">
    {#if q && feedback === 'correct'}Goed! {bubble}
    {:else if q && feedback === 'wrong'}Nog niet goed. {q.a} keer {q.b} is {q.a * q.b}.{/if}
  </p>

  {#if quitting}
    <div class="quit-backdrop">
      <div class="quit" role="dialog" aria-modal="true" aria-labelledby="quit-title" use:modal={keepPlaying}>
        <h2 id="quit-title">Stoppen met deze ronde?</h2>
        <p>Je muntjes hou je, maar de ronde telt dan niet mee.</p>
        <div class="quit-actions">
          <button class="btn mint big" onclick={keepPlaying}>Doorgaan</button>
          <button class="btn paper big" onclick={onhome}>Stoppen</button>
        </div>
      </div>
    </div>
  {/if}

  {#if result}
    <RoundResult
      {...result}
      {level}
      species={mascot}
      onagain={start}
      {onhome}
      next={upcoming && JSON.stringify(upcoming) !== JSON.stringify(level) ? upcoming : null}
      onnext={(l) => onnext(l)}
    />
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
    grid-template-rows: minmax(0, 1fr);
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
    min-height: 0;
    max-height: 100%;
    /* ruimte voor het naambordje boven en de schaduw onder de kaart */
    padding: 22px 0 12px;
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
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 0;
    text-align: center;
    transition: background 0.25s;
  }
  /* Past de uitleg niet, dan schuift hij in de kaart: de som, Verder en de toetsen blijven in beeld. */
  .scroll {
    width: 100%;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    padding: clamp(26px, 5vmin, 48px) clamp(16px, 3vmin, 32px);
    border-radius: inherit;
    background: inherit;
  }
  .go-on {
    flex-shrink: 0;
    margin: 0 0 clamp(18px, 3.5vmin, 32px);
  }
  .card.wrong .scroll {
    padding-bottom: 16px;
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
    position: sticky;
    top: 0;
    bottom: 0;
    z-index: 1;
    padding: 4px 0;
    background: inherit;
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
  .table-tag.gold {
    background: var(--butter);
  }
  .groups-hint {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    margin-bottom: 18px;
  }
  .groups-hint p,
  .flip {
    margin: 0;
    font-size: 1.25rem;
    color: #8a6a55;
  }
  .review {
    margin-top: 12px;
    font-size: 1.1rem;
    color: #8a6a55;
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
    font-size: 1.3rem;
    max-width: 30em;
  }
  .explain .note {
    font-weight: 650;
    color: var(--pink-text);
  }
  .known {
    display: inline-block;
    margin-bottom: 12px;
    padding: 4px 16px;
    border-radius: 999px;
    background: var(--cream);
    border: 3px solid var(--ink);
    font-size: 1.35rem;
  }
  .smart-hint,
  .how {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }
  .how {
    margin: 16px 0 0;
    animation: rise 0.3s ease;
  }
  .how .known {
    margin: 0;
  }
  .smart-hint p,
  .how p,
  .again-tip,
  .tip {
    margin: 0;
    font-size: 1.2rem;
    color: #8a6a55;
  }
  .again-tip,
  .tip {
    margin-top: 14px;
    animation: rise 0.3s ease;
  }
  .tip {
    color: var(--ink);
    font-weight: 600;
  }
  .how-btn {
    margin-top: 16px;
    opacity: 0.45;
    transition: opacity 0.3s;
  }
  .how-btn.ready {
    opacity: 1;
  }
  .turn-box {
    all: unset;
    display: grid;
    place-items: center;
    width: calc(var(--n) * 17px + 24px);
    height: calc(var(--n) * 17px + 24px);
    cursor: pointer;
  }
  .turn {
    display: block;
    transition: transform 0.8s cubic-bezier(0.5, 0, 0.3, 1.3);
  }
  .turn.turned {
    transform: rotate(-90deg);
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
  .popup.gain {
    top: 64px;
    font-size: 1.7rem;
    white-space: nowrap;
  }
  .mascot {
    flex-shrink: 0;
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

  .choices {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: clamp(12px, 2.4vmin, 22px);
    width: 100%;
    max-width: 440px;
  }
  .choice {
    aspect-ratio: 1.25;
    border-radius: 30px;
    padding: 0;
    font-size: clamp(2.4rem, 8vmin, 4rem);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    transition: opacity 0.2s, transform 0.2s;
  }
  .choices.disabled .choice:not(.hit):not(.miss) {
    opacity: 0.45;
  }
  .choice.hit {
    --c: var(--mint-deep);
    animation: bump 0.4s ease;
  }
  .choice.miss {
    --c: var(--peach-deep);
    animation: shake 0.45s ease;
  }
  .quit-backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgba(91, 58, 41, 0.35);
  }
  .quit {
    width: min(100%, 480px);
    padding: 28px 28px 32px;
    border-radius: 36px;
    background: var(--paper);
    border: var(--line) solid var(--ink);
    box-shadow: 0 10px 0 var(--ink);
    text-align: center;
    animation: rise 0.25s ease;
  }
  .quit h2 {
    margin: 0 0 8px;
    font-size: 1.9rem;
    font-weight: 650;
  }
  .quit p {
    margin: 0 0 22px;
    font-size: 1.2rem;
    color: #8a6a55;
  }
  .quit-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 14px;
  }

  @media (max-aspect-ratio: 1/1) {
    main {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
      gap: 14px;
      padding-top: 8px;
    }
    .mascot {
      display: none;
    }
    .scroll {
      padding-block: 24px 14px;
    }
  }
  /* Kaart met plaatje of uitleg op een liggende iPad: de mascotte zou half buiten beeld staan. */
  @media (max-height: 900px) {
    .tall .mascot {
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
