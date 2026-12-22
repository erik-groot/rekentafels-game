<script lang="ts">
  // Oefenkaart: per tafel eerst de uitleg, dan twee vrije oefenvormen, dan vijf stappen (vier bij
  // de tafels van 1 en 10) en het diploma, met daarboven het bliksemdiploma. Plus de gemengde levels.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import Coins from '../components/Coins.svelte';
  import Bolt from '../components/icons/Bolt.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import Star from '../components/icons/Star.svelte';
  import Sheet from '../components/Sheet.svelte';
  import { DIPLOMA_ANIMAL, speciesDef, theName } from '../lib/catalog';
  import { nextDiplomaArea } from '../lib/goals';
  import { game } from '../lib/game.svelte';
  import {
    diplomaUnlocked,
    factsLeft,
    LESSON_STEP,
    levelTitle,
    MIXED_STEP,
    MIXES,
    mixOpen,
    mixUnlocked,
    nextLevel,
    PASS_STARS,
    PRACTICE,
    prevStep,
    STEPS,
    stepPassed,
    stepsFor,
    stepsPassed,
    stepStars,
    stepUnlocked,
    tableStars,
    type Level,
    type MixDef,
  } from '../lib/learn';
  import { REWARD } from '../lib/rewards';
  import { sfx } from '../lib/sound';

  let { onback, onplay }: { onback: () => void; onplay: (level: Level) => void } = $props();

  let tab: 'tafels' | 'mixen' = $state('tafels');
  let open: number | null = $state(null);

  const tables = $derived(game.settings.order.filter((t) => !game.settings.hidden.includes(t)));
  const next = $derived(nextLevel(game, tables.length ? tables : game.settings.order, Date.now(), game.settings.hidden));
  const nextTable = $derived(next.type === 'mix' ? null : next.table);

  const nextArea = $derived(nextDiplomaArea(game));

  function start(level: Level) {
    sfx.pop();
    open = null;
    onplay(level);
  }

  function lockText(mix: MixDef): string {
    if (mixUnlocked(game, mix)) {
      const off = mix.tables.filter((t) => game.settings.hidden.includes(t));
      return `Tafel ${off.join(', ')} ${off.length === 1 ? 'staat' : 'staan'} nu uit`;
    }
    if (mix.master) return 'Eerst een ster bij de Grote mix';
    const missing = mix.tables.filter((t) => stepStars(game, t, MIXED_STEP) < 1);
    return `Eerst "Door elkaar" bij tafel ${missing.join(', ')}`;
  }

  function stepHint(t: number, i: number) {
    const before = prevStep(t, i);
    if (before === LESSON_STEP) return 'Bekijk eerst de uitleg';
    return `Eerst ${PASS_STARS[before]} sterren bij "${STEPS[before].name}"`;
  }
  // De officiële stappen van deze tafel (alles behalve de uitleg), met hun echte index.
  const diplomaSteps = (t: number) => stepsFor(t).filter((i) => i !== LESSON_STEP).map((i) => ({ st: STEPS[i], i }));
</script>

<div class="learn">
  <header>
    <button class="ui-btn icon" onclick={onback} aria-label="terug naar het huis"><UiIcon name="home" /></button>
    <h1>Oefenen</h1>
    <nav>
      <button class="tab" class:active={tab === 'tafels'} onclick={() => (tab = 'tafels')}>Tafels</button>
      <button class="tab" class:active={tab === 'mixen'} onclick={() => (tab = 'mixen')}>Mixen</button>
    </nav>
    <Coins value={game.coins} />
  </header>

  <main>
    <section class="hero">
      <div>
        <p class="kicker">Volgende oefening</p>
        <h2>{levelTitle(next)}</h2>
        <p class="desc">
          {#if next.type === 'step'}{stepPassed(game, next.table, next.step)
              ? 'Nog even oefenen voor je diploma. Morgen weer, dan zitten de sommen er echt in.'
              : STEPS[next.step].desc}
          {:else if next.type === 'diploma'}Alles in één keer goed? Neem rustig de tijd. Dan krijg je het diploma én een bijzonder diertje!
          {:else}Sommen uit verschillende tafels door elkaar.{/if}
        </p>
      </div>
      <button class="ui-btn coral go" onclick={() => start(next)}><UiIcon name="play" /> Start</button>
    </section>

    {#if tab === 'tafels'}
      <div class="grid">
        {#each tables as t (t)}
          {@const total = tableStars(game, t)}
          <button class="table" class:next={t === nextTable} onclick={() => (sfx.pop(), (open = t))}>
            {#if game.diplomas.includes(t)}
              <span class="medal" title={game.bolts.includes(t) ? 'bliksemdiploma' : 'diploma'}>
                {#if game.bolts.includes(t)}<Bolt size={22} />{:else}<UiIcon name="medal" size={22} />{/if}
              </span>
            {/if}
            <span class="num">{t}</span>
            <span class="pips" aria-label="{total} van {stepsFor(t).length * 3} sterren">
              {#each stepsFor(t) as i (i)}
                <i class="pip s{stepStars(game, t, i)}"></i>
              {/each}
            </span>
            <span class="label">{t === nextTable ? 'Nu oefenen' : total === 0 ? 'Nog niet' : `${total} ${total === 1 ? 'ster' : 'sterren'}`}</span>
          </button>
        {/each}
      </div>
    {:else}
      <div class="mixes">
        {#each MIXES as m (m.id)}
          {@const ok = mixOpen(game, m, game.settings.hidden)}
          {@const stars = game.mixStars[m.id] ?? 0}
          <article class="mix" class:locked={!ok}>
            <div class="mix-head">
              <h3>{m.name}</h3>
              <span class="stars">{#each [1, 2, 3] as s (s)}<Star size={26} on={stars >= s} />{/each}</span>
            </div>
            <div class="chips">
              {#if m.tables.length === 10}<span class="chip">alle tafels</span>
              {:else}{#each m.tables as t (t)}<span class="chip">{t}</span>{/each}{/if}
              {#if m.master}<span class="chip gold">ook ? × en vlot</span>{/if}
            </div>
            {#if ok}
              <button class="ui-btn sage" onclick={() => start({ type: 'mix', id: m.id })}><UiIcon name="play" size={22} /> Spelen</button>
            {:else}
              <p class="lock"><UiIcon name="lock" size={18} /> {lockText(m)}</p>
            {/if}
          </article>
        {/each}
      </div>
    {/if}
  </main>

  {#if open !== null}
    {@const t = open}
    {@const animal = DIPLOMA_ANIMAL[t]}
    {@const hasDiploma = game.diplomas.includes(t)}
    {@const lessonDone = stepStars(game, t, LESSON_STEP) >= 1}
    {@const left = factsLeft(game, t).length}
    <Sheet title="Tafel van {t}" onclose={() => (open = null)}>
      <h3 class="part">Uitleg</h3>
      <button class="lesson" class:fresh={!lessonDone} onclick={() => start({ type: 'step', table: t, step: LESSON_STEP })}>
        <span class="idx butter"><UiIcon name="book" size={24} /></span>
        <span class="what">
          <strong>Hoe werkt de tafel van {t}?</strong>
          <small>{STEPS[LESSON_STEP].desc}, met voorlezen</small>
        </span>
        {#if lessonDone}<span class="done"><UiIcon name="check" size={22} /> Gedaan</span>{/if}
        <span class="ui-btn {lessonDone ? '' : 'coral'} fake">{lessonDone ? 'Nog eens' : 'Begin hier'}</span>
      </button>
      <h3 class="part">Oefenen <small>geen sterren, wel {REWARD.practiceDone} tot {REWARD.practiceDone + REWARD.practicePerfect} muntjes</small></h3>
      <div class="practice">
        {#each PRACTICE as pr (pr.mode)}
          <button class="pcard" onclick={() => start({ type: 'practice', table: t, mode: pr.mode })}>
            <span class="idx sky"><UiIcon name={pr.mode === 'drag' ? 'move' : 'check'} size={24} /></span>
            <span class="what">
              <strong>{pr.name}</strong>
              <small>{pr.desc}</small>
            </span>
            <span class="pgo"><UiIcon name="play" size={22} /></span>
          </button>
        {/each}
      </div>
      <h3 class="part">Op weg naar je diploma</h3>
      <ol class="steps">
        {#each diplomaSteps(t) as { st, i }, n (i)}
          {@const ok = stepUnlocked(game, t, i)}
          {@const stars = stepStars(game, t, i)}
          <li class:locked={!ok}>
            <span class="idx">{n + 1}</span>
            <div class="what">
              <strong>{st.name}</strong>
              <small>
                {#if !ok}{stepHint(t, i)}
                {:else if stars > 0 && !stepPassed(game, t, i)}{st.desc}. Haal {PASS_STARS[i]} sterren om verder te gaan.
                {:else}{st.desc}{/if}
              </small>
            </div>
            <span class="stars">{#each [1, 2, 3] as s (s)}<Star size={26} on={stars >= s} />{/each}</span>
            {#if ok}
              <button class="ui-btn {stars ? '' : 'coral'}" onclick={() => start({ type: 'step', table: t, step: i })}>
                {stars ? 'Nog eens' : 'Oefenen'}
              </button>
            {:else}
              <span class="lockbox"><UiIcon name="lock" size={24} /></span>
            {/if}
          </li>
        {/each}
        <li class="diploma" class:locked={!diplomaUnlocked(game, t)}>
          <span class="idx gold"><UiIcon name="medal" size={24} /></span>
          <div class="what">
            <strong>Diploma</strong>
            <small>
              {#if hasDiploma}Gehaald! {speciesDef(animal).label} woont bij je.
              {:else if diplomaUnlocked(game, t)}Alle sommen in één keer goed, zonder haast. Je verdient een {speciesDef(animal).label.toLowerCase()}!
              {:else if stepsPassed(game, t)}Nog {left} {left === 1 ? 'som moet' : 'sommen moeten'} morgen nog een keer goed gaan.
              {:else}Haal bij elke stap 2 sterren, en oefen de sommen op 2 verschillende dagen.{/if}
            </small>
            {#if hasDiploma}
              <small class="bolt-line">
                <Bolt size={18} />
                {game.bolts.includes(t)
                  ? `Bliksemdiploma! Je weet de tafel van ${t} uit je hoofd.`
                  : 'Bliksemdiploma: weet je alle sommen vlot, een paar dagen achter elkaar? Dan krijg je hem vanzelf.'}
              </small>
            {/if}
          </div>
          <span class="reward" class:secret={!hasDiploma}><AnimalSprite species={animal} width={64} still /></span>
          {#if diplomaUnlocked(game, t)}
            <button class="ui-btn {hasDiploma ? '' : 'coral'}" onclick={() => start({ type: 'diploma', table: t })}>
              {hasDiploma ? 'Nog eens' : 'Proberen'}
            </button>
          {:else}
            <span class="lockbox"><UiIcon name="lock" size={24} /></span>
          {/if}
        </li>
      </ol>
      {#if nextArea}
        <p class="teaser">
          <UiIcon name="medal" size={20} /> Bij {nextArea.area.diplomas} diploma's krijg je ook {theName(nextArea.area.id)} in het dorp.
          Nog {nextArea.left} te gaan!
        </p>
      {/if}
    </Sheet>
  {/if}
</div>

<style>
  .part {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    margin: 4px 4px 10px;
    font: 700 1.2rem var(--font);
  }
  .bolt-line {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 4px;
  }
  .part small {
    color: var(--ui-soft);
    font: 600 0.95rem var(--font-body);
  }
  .practice {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 10px;
    margin-bottom: 18px;
  }
  .lesson {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    margin-bottom: 18px;
    padding: 10px 14px;
    border-radius: 18px;
    background: var(--ui-paper);
    text-align: left;
    color: inherit;
  }
  .lesson.fresh {
    outline: 3px solid var(--ui-coral);
    outline-offset: -3px;
  }
  .lesson .fake {
    width: 132px;
    white-space: nowrap;
    padding: 0.5em 0.6em;
    flex-shrink: 0;
  }
  .done {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ui-sage-d);
    font: 700 1rem var(--font);
  }
  .idx.butter {
    background: #fbe6b0;
    color: #6b4a10;
  }
  .pcard {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 18px;
    background: var(--ui-paper);
    text-align: left;
    color: inherit;
    transition: transform 0.1s;
  }
  .pcard:active {
    transform: scale(0.98);
  }
  .idx.sky {
    background: #d7ecfb;
    color: #2f5d80;
  }
  .pgo {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--ui-sage);
    color: #fff;
  }
  .teaser {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 14px 4px 0;
    color: #8a6a1e;
    font-weight: 600;
  }
  .learn {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: var(--ui-sand);
    font-family: var(--font-body);
    color: var(--ui-ink);
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: max(16px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) 14px max(20px, env(safe-area-inset-left));
    background: var(--ui-paper);
    box-shadow: 0 2px 12px rgba(63, 50, 41, 0.1);
    z-index: 1;
  }
  h1 {
    margin: 0;
    font: 700 1.8rem var(--font);
  }
  nav {
    flex: 1;
    display: flex;
    gap: 6px;
    padding: 5px;
    border-radius: 16px;
    background: var(--ui-sand);
    max-width: 360px;
    margin: 0 auto;
  }
  .tab {
    flex: 1;
    padding: 10px 12px;
    border-radius: 12px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
  }
  .tab.active {
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: 0 2px 6px rgba(63, 50, 41, 0.15);
  }
  main {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 20px max(20px, env(safe-area-inset-right)) 40px max(20px, env(safe-area-inset-left));
  }
  .hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 20px 24px;
    margin-bottom: 22px;
    border-radius: 26px;
    background: linear-gradient(120deg, #fff6e6, #fde3d6);
    box-shadow: 0 4px 14px rgba(63, 50, 41, 0.1);
  }
  .kicker {
    margin: 0;
    color: var(--ui-coral-d);
    font: 700 0.95rem var(--font);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .hero h2 {
    margin: 2px 0 4px;
    font: 700 1.9rem var(--font);
  }
  .desc {
    margin: 0;
    color: var(--ui-soft);
    font-weight: 600;
    font-size: 1.05rem;
  }
  .go {
    font-size: 1.45rem;
    min-height: 4rem;
    padding: 0 1.6em;
    flex-shrink: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
  }
  .table {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 18px 10px 14px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: 0 4px 14px rgba(63, 50, 41, 0.1);
    transition: transform 0.1s;
  }
  .table:active {
    transform: scale(0.97);
  }
  .table.next {
    outline: 4px solid var(--ui-coral);
    outline-offset: -4px;
  }
  .num {
    font: 700 3.4rem/1 var(--font);
  }
  .pips {
    display: flex;
    gap: 5px;
  }
  .pip {
    width: 18px;
    height: 10px;
    border-radius: 5px;
    background: #e8dccb;
  }
  .pip.s1 {
    background: #f6d98c;
  }
  .pip.s2 {
    background: #f2c14e;
  }
  .pip.s3 {
    background: #e0a526;
  }
  .label {
    font: 600 0.95rem var(--font);
    color: var(--ui-soft);
  }
  .table.next .label {
    color: var(--ui-coral-d);
  }
  .medal {
    position: absolute;
    top: 10px;
    right: 10px;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--ui-gold);
    color: #6b4a10;
  }
  .mixes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
  }
  .mix {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 18px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: 0 4px 14px rgba(63, 50, 41, 0.1);
  }
  .mix.locked {
    opacity: 0.75;
  }
  .mix-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .mix h3 {
    margin: 0;
    font: 700 1.4rem var(--font);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    min-width: 34px;
    padding: 3px 10px;
    border-radius: 10px;
    background: var(--ui-sand);
    text-align: center;
    font: 700 1rem var(--font);
  }
  .chip.gold {
    background: #fbe6b0;
  }
  .lock {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ui-soft);
    font-weight: 700;
  }
  .stars {
    display: flex;
  }
  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .steps li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 14px;
    border-radius: 18px;
    background: var(--ui-paper);
  }
  .steps li.locked {
    opacity: 0.6;
  }
  .idx {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--ui-sand);
    font: 700 1.3rem var(--font);
  }
  .idx.gold {
    background: var(--ui-gold);
    color: #6b4a10;
  }
  .what {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .what strong {
    font: 700 1.25rem var(--font);
  }
  .what small {
    color: var(--ui-soft);
    font-weight: 600;
    font-size: 0.98rem;
  }
  .lockbox {
    display: grid;
    place-items: center;
    width: 132px;
    color: var(--ui-soft);
  }
  .steps .ui-btn {
    width: 132px;
    white-space: nowrap;
    padding: 0.5em 0.6em;
  }
  .reward {
    display: grid;
    place-items: center;
    width: 70px;
    height: 70px;
  }
  .reward :global(svg) {
    overflow: visible;
  }
  .reward.secret :global(svg) {
    filter: brightness(0);
    opacity: 0.25;
  }
  @media (max-width: 900px) {
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    }
    h1 {
      display: none;
    }
  }
</style>
