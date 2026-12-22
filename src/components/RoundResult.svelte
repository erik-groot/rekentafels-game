<script lang="ts">
  import { onMount } from 'svelte';
  import { modal } from '../lib/modal';
  import { sfx } from '../lib/sound';
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import { speciesDef, theName, type AreaId, type Species } from '../lib/catalog';
  import { factsLeft, isSpeedRound, LESSON_STEP, levelTitle, PASS_STARS, stepsPassed, type Level } from '../lib/learn';
  import { REWARD } from '../lib/rewards';
  import { game } from '../lib/game.svelte';
  import { nextDiplomaArea } from '../lib/goals';
  import Bolt from './icons/Bolt.svelte';
  import Coin from './icons/Coin.svelte';
  import Star from './icons/Star.svelte';

  let {
    stars,
    correct,
    fast,
    bonus,
    earned,
    mistakes = 0,
    newStars = 0,
    starCoins = 0,
    animal = null,
    diploma = false,
    areas = [],
    bolts = [],
    prevFast = null,
    mastered = false,
    streakCoins = 0,
    gainCoins = 0,
    level,
    species = 'kitten',
    next = null,
    onagain,
    onhome,
    onnext,
  }: {
    stars: number;
    correct: number;
    fast: number;
    bonus: number;
    earned: number;
    mistakes?: number;
    newStars?: number;
    starCoins?: number;
    animal?: Species | null;
    diploma?: boolean;
    areas?: AreaId[];
    /** tafels met een nieuw bliksemdiploma */
    bolts?: number[];
    /** Vlot: bliksemsnel de vorige keer */
    prevFast?: number | null;
    /** de stap had al 3 sterren */
    mastered?: boolean;
    /** muntjes voor vijf op rij, en voor sommen die beter zijn gaan zitten */
    streakCoins?: number;
    gainCoins?: number;
    level?: Level;
    species?: Species;
    next?: Level | null;
    onagain: () => void;
    onhome: () => void;
    onnext?: (l: Level) => void;
  } = $props();

  // Waar de muntjes vandaan komen: samen precies `earned`.
  const coinParts = $derived.by(() => {
    const fixed: [string, number][] = [
      ['goed op rij', streakCoins],
      ['beter onthouden', gainCoins],
      ['bonus', bonus],
      [newStars === 1 ? 'nieuwe ster' : 'nieuwe sterren', starCoins],
      ['diploma', diploma ? REWARD.diploma : 0],
      ['bliksemdiploma', bolts.length * REWARD.bolt],
    ];
    const sums = earned - fixed.reduce((s, [, n]) => s + n, 0);
    return ([['sommen', sums], ...fixed] as [string, number][]).filter(([, n]) => n > 0);
  });
  // Bliksem telt alleen bij Vlot en het Meesterlevel.
  const speedRound = $derived(!!level && isSpeedRound(level));
  const isPractice = $derived(level?.type === 'practice');
  const isLesson = $derived(level?.type === 'step' && level.step === LESSON_STEP);
  const diplomaCount = $derived(game.diplomas.length);
  const nextArea = $derived(diploma ? nextDiplomaArea(game) : null);
  const isDiplomaRound = $derived(level?.type === 'diploma');
  const failedDiploma = $derived(isDiplomaRound && mistakes > 0);
  const table = $derived(level && level.type !== 'mix' ? level.table : 0);
  const isStep = $derived(level?.type === 'step' && level.step !== LESSON_STEP);
  // Een stap haal je met 2 sterren (Vlot met 1).
  const passStars = $derived(level?.type === 'step' ? PASS_STARS[level.step] : 0);
  // Alle stappen gehaald, maar nog niet elke som op 2 dagen goed: dan wacht het diploma op morgen.
  const leftForDiploma = $derived(
    isStep && table && !game.diplomas.includes(table) && stepsPassed(game, table) ? factsLeft(game, table).length : 0,
  );
  const title = $derived(
    diploma
      ? 'Diploma gehaald!'
      : bolts.length
        ? 'Bliksemdiploma!'
        : animal
        ? 'Nieuw dier verdiend!'
        : failedDiploma
          ? 'Bijna!'
          : isLesson
            ? 'Uitleg klaar!'
            : isPractice
            ? mistakes === 0
              ? 'Foutloos!'
              : 'Goed geoefend!'
            : stars === 3
              ? 'Foutloos!'
              : stars === 2
                ? 'Goed gedaan!'
                : 'Ronde klaar!',
  );
  const confettiColors = ['var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--butter)', 'var(--lavender)', 'var(--peach)'];
  const confetti = Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.8,
    dur: 2.2 + Math.random() * 1.6,
    color: confettiColors[i % confettiColors.length],
    rot: Math.random() * 360,
    round: i % 3 === 0,
  }));

  let bounce = $state(0);
  onMount(() => {
    sfx.fanfare();
    const t = setInterval(() => bounce++, 900);
    return () => clearInterval(t);
  });
</script>

<div class="backdrop">
  {#if (stars >= 2 && !failedDiploma) || diploma || bolts.length || animal || (isPractice && mistakes === 0) || isLesson}
    <div class="confetti" aria-hidden="true">
      {#each confetti as c, i (i)}
        <i style="left:{c.left}%; background:{c.color}; animation-delay:{c.delay}s; animation-duration:{c.dur}s; --rot:{c.rot}deg; border-radius:{c.round ? '50%' : '3px'}"></i>
      {/each}
    </div>
  {/if}
  <div class="card" class:gold={diploma || !!animal || bolts.length > 0} role="dialog" aria-modal="true" aria-label={title} use:modal={undefined}>
    <div class="mascot"><AnimalSprite species={animal ?? species} width={150} happy {bounce} /></div>
    <h2>{title}</h2>
    {#if level}<p class="what">{levelTitle(level)}</p>{/if}
    {#if diploma}
      <p class="big-news">
        Je snapt de tafel van {table}: je weet de sommen, of je rekent ze slim uit. Als beloning krijg je
        {#if animal}<strong>een {speciesDef(animal).label.toLowerCase()}</strong> en{/if} {REWARD.diploma} muntjes.
      </p>
      {#each areas as a (a)}
        <p class="big-news extra">En je hebt nu {diplomaCount} diploma's: <strong>{theName(a)}</strong> staat voor je klaar op het Diplomaplein in het dorp!</p>
      {/each}
    {/if}
    {#each bolts as t (t)}
      <p class="big-news bolt"><Bolt size={30} /> Bliksemdiploma! Je weet de tafel van {t} uit je hoofd. (+{REWARD.bolt} muntjes)</p>
    {/each}
    {#if diploma}
      <!-- het diploma is hierboven al verteld -->
    {:else if animal}
      <p class="big-news">Wat knap! Voor deze mix krijg je <strong>een {speciesDef(animal).label.toLowerCase()}</strong>.</p>
    {:else if failedDiploma}
      <p class="big-news">Voor het diploma moet alles in één keer goed. Je had er {mistakes} fout. Probeer het nog eens!</p>
    {:else if isLesson}
      <p class="big-news">
        Nu weet je hoe de tafel van {level?.type === 'step' ? level.table : ''} werkt. Oefen hem maar met Slepen of Meerkeuze, en ga dan op weg naar je diploma!
      </p>
      {#if newStars > 0}<p class="new">Eerste keer: +{starCoins} muntjes extra</p>{/if}
    {:else if isPractice}
      <p class="big-news">
        {mistakes === 0 ? 'Alles in één keer goed!' : `${mistakes} keer was het nog niet goed. Oefenen helpt!`}
        Oefenen telt niet mee voor sterren of je diploma.
      </p>
    {:else if !isDiplomaRound}
      <div class="stars">
        {#each [1, 2, 3] as s (s)}
          <span class="star" style="--i:{s}"><Star size={78} on={stars >= s} /></span>
        {/each}
      </div>
      {#if newStars > 0}<p class="new">+{newStars} nieuwe {newStars === 1 ? 'ster' : 'sterren'}! (+{starCoins} muntjes)</p>{/if}
      {#if isStep && stars < passStars}
        <p class="hint">Haal {passStars} sterren om verder te gaan: dan mag je hooguit 2 foutjes maken.</p>
      {/if}
    {/if}
    {#if speedRound && level?.type === 'step' && prevFast !== null}
      <p class="hint">
        {fast > prevFast
          ? `Vorige keer ${prevFast} bliksemsnel, nu ${fast}. Sneller dan vorige keer!`
          : fast === prevFast
            ? `Net als vorige keer ${fast} bliksemsnel.`
            : `Vorige keer ${prevFast} bliksemsnel, nu ${fast}. Volgende keer weer!`}
      </p>
    {/if}
    {#if leftForDiploma > 0}
      <p class="hint">
        Alle stappen gehaald! Nog {leftForDiploma} {leftForDiploma === 1 ? 'som moet' : 'sommen moeten'} morgen nog een keer goed gaan, dan
        mag je op voor je diploma.
      </p>
    {/if}
    {#if mastered}
      <p class="hint">Deze stap kun je al! Muntjes krijg je hier nu voor sommen die beter gaan zitten.</p>
    {/if}
    <div class="earned">
      <Coin size={52} /> <strong>+{earned}</strong>
    </div>
    <div class="details">
      <span>{correct} goed{isPractice && bonus > 0 ? `, samen ${bonus} muntjes` : ''}</span>
      {#if fast > 0 && speedRound}<span><Bolt size={22} /> {fast} bliksem</span>{/if}
    </div>
    {#if coinParts.length > 1}
      <div class="details" aria-label="waar je muntjes vandaan komen">
        {#each coinParts as [what, n] (what)}<span><Coin size={20} /> {n} {what}</span>{/each}
      </div>
    {/if}
    {#if animal}<p class="hint">{speciesDef(animal).label} wacht in het huis op een plekje.</p>{/if}
    {#if diploma && nextArea}<p class="hint">Nog {nextArea.left} {nextArea.left === 1 ? 'diploma' : "diploma's"} tot {theName(nextArea.area.id)}.</p>{/if}
    <div class="actions">
      {#if next && onnext && !failedDiploma}
        {@const n = next}
        <button class="btn mint big" onclick={() => onnext(n)}>Volgende: {levelTitle(n).replace('Tafel van ', 'tafel ')}</button>
      {/if}
      <button class="btn sky big" onclick={onagain}>Nog een keer</button>
      <button class="btn paper big" onclick={onhome}>Naar het huis</button>
    </div>
  </div>
</div>

<style>
  .extra {
    margin-top: 6px;
  }
  .bolt {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: safe center;
    /* boven ruimte voor het dier dat op de kaart zit; past het niet, dan schuift het */
    padding: 116px 0 22px;
    background: rgba(91, 58, 41, 0.35);
    animation: fade 0.25s ease;
    overflow: hidden auto;
  }
  .card {
    position: relative;
    background: var(--cream);
    border: var(--line) solid var(--ink);
    border-radius: 44px;
    box-shadow: 0 10px 0 var(--ink);
    padding: 80px clamp(24px, 5vmin, 56px) clamp(24px, 4vmin, 40px);
    text-align: center;
    width: min(92vw, 600px);
    animation: rise 0.45s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .mascot {
    position: absolute;
    top: -110px;
    left: 50%;
    transform: translateX(-50%);
  }
  .card.gold {
    background: #fff3d1;
  }
  .what {
    margin: 4px 0 0;
    color: var(--ink-soft);
    font-size: 1.15rem;
  }
  .big-news {
    margin: 14px auto 10px;
    max-width: 440px;
    font-size: 1.3rem;
    line-height: 1.35;
  }
  .new {
    margin: 0 0 8px;
    color: var(--pink-text);
    font-weight: 650;
    font-size: 1.2rem;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-soft);
  }
  h2 {
    margin: 0;
    font-size: clamp(2rem, 6vmin, 3rem);
    font-weight: 700;
  }
  .stars {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin: 10px 0;
  }
  .star {
    animation: star-pop 0.5s cubic-bezier(0.3, 1.8, 0.5, 1) backwards;
    animation-delay: calc(0.3s + var(--i) * 0.25s);
  }
  .star:nth-child(2) {
    position: relative;
    top: -14px;
  }
  .earned {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: clamp(2rem, 6vmin, 2.8rem);
    animation: bump 0.4s ease 1.2s backwards;
  }
  .details {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin-top: 6px;
    color: var(--ink-soft);
    font-size: 1.1rem;
  }
  .details span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 16px;
    /* Bij een lange uitslag (diploma) blijven de knoppen in beeld terwijl de rest schuift. */
    position: sticky;
    bottom: -22px;
    margin-top: 14px;
    padding: 12px 0 14px;
    background: inherit;
  }
  .confetti {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .confetti i {
    position: absolute;
    top: -20px;
    width: 14px;
    height: 20px;
    border: 2.5px solid var(--ink);
    animation: fall linear infinite;
  }
  @keyframes fall {
    from {
      transform: translateY(-20px) rotate(0);
    }
    to {
      transform: translateY(110vh) rotate(var(--rot));
    }
  }
  @keyframes star-pop {
    from {
      transform: scale(0) rotate(-40deg);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(60px) scale(0.85);
      opacity: 0;
    }
  }
</style>
