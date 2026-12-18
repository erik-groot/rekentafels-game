<script lang="ts">
  import { onMount } from 'svelte';
  import { sfx } from '../lib/sound';
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import { speciesDef, theName, type AreaId, type Species } from '../lib/catalog';
  import { isSpeedRound, LESSON_STEP, levelTitle, type Level } from '../lib/learn';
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
    level?: Level;
    species?: Species;
    next?: Level | null;
    onagain: () => void;
    onhome: () => void;
    onnext?: (l: Level) => void;
  } = $props();

  // Bliksem telt alleen bij Vlot en het Meesterlevel.
  const speedRound = $derived(!!level && isSpeedRound(level));
  const isPractice = $derived(level?.type === 'practice');
  const isLesson = $derived(level?.type === 'step' && level.step === LESSON_STEP);
  const diplomaCount = $derived(game.diplomas.length);
  const nextArea = $derived(diploma ? nextDiplomaArea(game) : null);
  const isDiplomaRound = $derived(level?.type === 'diploma');
  const failedDiploma = $derived(isDiplomaRound && mistakes > 0);
  const title = $derived(
    diploma
      ? 'Diploma gehaald!'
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
  {#if (stars >= 2 && !failedDiploma) || diploma || animal || (isPractice && mistakes === 0) || isLesson}
    <div class="confetti" aria-hidden="true">
      {#each confetti as c, i (i)}
        <i style="left:{c.left}%; background:{c.color}; animation-delay:{c.delay}s; animation-duration:{c.dur}s; --rot:{c.rot}deg; border-radius:{c.round ? '50%' : '3px'}"></i>
      {/each}
    </div>
  {/if}
  <div class="card" class:gold={diploma || !!animal}>
    <div class="mascot"><AnimalSprite species={animal ?? species} width={150} happy {bounce} /></div>
    <h2>{title}</h2>
    {#if level}<p class="what">{levelTitle(level)}</p>{/if}
    {#if diploma}
      <p class="big-news">
        Je kent de hele tafel van {level?.type === 'diploma' ? level.table : ''}! Als beloning krijg je
        {#if animal}<strong>een {speciesDef(animal).label.toLowerCase()}</strong> en{/if} {REWARD.diploma} muntjes.
      </p>
      {#each areas as a (a)}
        <p class="big-news extra">En je hebt nu {diplomaCount} diploma's: <strong>{theName(a)}</strong> staat voor je klaar op het Diplomaplein in het dorp!</p>
      {/each}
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
    {/if}
    <div class="earned">
      <Coin size={52} /> <strong>+{earned}</strong>
    </div>
    <div class="details">
      <span>{correct} goed</span>
      {#if fast > 0 && speedRound}<span><Bolt size={22} /> {fast} bliksem</span>{/if}
      <span>bonus {bonus}</span>
    </div>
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
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    background: rgba(91, 58, 41, 0.35);
    animation: fade 0.25s ease;
    overflow: hidden;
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
    color: var(--pink-deep);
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
    margin-top: 26px;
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
