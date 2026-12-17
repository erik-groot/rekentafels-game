<script lang="ts">
  import AnimalSprite from '../components/animals/AnimalSprite.svelte';
  import { ANIMAL_INFO } from '../components/animals/types';
  import CounterPill from '../components/CounterPill.svelte';
  import Basket from '../components/decor/Basket.svelte';
  import Cushion from '../components/decor/Cushion.svelte';
  import Plant from '../components/decor/Plant.svelte';
  import Yarn from '../components/decor/Yarn.svelte';
  import Speaker from '../components/icons/Speaker.svelte';
  import Star from '../components/icons/Star.svelte';
  import Knuffelhoek from '../components/room/Knuffelhoek.svelte';
  import { addHearts, game, toggleSound } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';

  let { onplay, updateReady = false, onupdate }: { onplay: () => void; updateReady?: boolean; onupdate?: () => void } = $props();

  let w = $state(1024);
  let h = $state(768);
  // Liggend: scène vult het scherm. Staand: hele scène tonen.
  const par = $derived(w / h >= 1.15 ? 'xMidYMax slice' : 'xMidYMid meet');

  function pet() {
    sfx.squeak();
    addHearts(1);
  }
</script>

<svelte:window bind:innerWidth={w} bind:innerHeight={h} />

<div class="shelter">
  <svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio={par}>
    <Knuffelhoek />
    <svg x="150" y="430" width="200" height="300" viewBox="0 0 160 240"><Plant /></svg>

    <svg x="975" y="722" width="380" height="203" viewBox="0 0 300 160"><Basket part="back" /></svg>
    <AnimalSprite kind="kitten" cx={1165} feet={846} width={265} name={ANIMAL_INFO.kitten.name} ontap={pet} />
    <svg x="975" y="722" width="380" height="203" viewBox="0 0 300 160"><Basket part="front" /></svg>

    <svg x="275" y="762" width="360" height="180" viewBox="0 0 260 130"><Cushion /></svg>
    <AnimalSprite kind="bunny" cx={455} feet={852} width={290} name={ANIMAL_INFO.bunny.name} ontap={pet} />

    <AnimalSprite kind="duckling" cx={815} feet={918} width={245} flip name={ANIMAL_INFO.duckling.name} ontap={pet} />
    <svg x="600" y="884" width="130" height="93" viewBox="0 0 140 100"><Yarn /></svg>
  </svg>

  <header>
    <div class="sign">
      <span class="sign-small">Mijn opvang</span>
      <span class="sign-big">Knuffelhoek</span>
    </div>
    <div class="counters">
      <CounterPill value={game.hearts} icon="heart" />
      <CounterPill value={game.coins} />
      <button class="btn round paper" onpointerdown={toggleSound} aria-label="geluid aan/uit">
        <Speaker on={game.sound} />
      </button>
    </div>
  </header>

  {#if updateReady}
    <button class="btn butter update" onpointerdown={onupdate}>Nieuwe versie! Tik om bij te werken</button>
  {/if}

  <footer>
    <button class="btn mint big play" onpointerdown={onplay}>
      <Star size={40} /> Rekenen!
    </button>
  </footer>
</div>

<style>
  .shelter {
    position: absolute;
    inset: 0;
    background: linear-gradient(#ffe6eb 50%, #f6cfa6 50%);
  }
  .scene {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  header {
    position: absolute;
    top: max(14px, env(safe-area-inset-top));
    left: max(18px, env(safe-area-inset-left));
    right: max(18px, env(safe-area-inset-right));
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    pointer-events: none;
  }
  header > * {
    pointer-events: auto;
  }
  .sign {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: var(--paper);
    border: var(--line) solid var(--ink);
    border-radius: 24px;
    box-shadow: 0 6px 0 var(--ink);
    padding: 6px 26px 8px;
    transform: rotate(-2deg);
  }
  .sign-small {
    font-size: 0.95rem;
    color: var(--ink-soft);
    font-weight: 600;
  }
  .sign-big {
    font-size: clamp(1.5rem, 4vmin, 2.1rem);
    font-weight: 700;
    color: var(--pink-deep);
    line-height: 1.05;
  }
  .counters {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  footer {
    position: absolute;
    bottom: max(20px, env(safe-area-inset-bottom));
    right: max(24px, env(safe-area-inset-right));
  }
  .play {
    font-size: clamp(1.8rem, 4.6vmin, 2.6rem);
    padding: 0.35em 1.1em 0.35em 0.6em;
    animation: nudge 3s ease-in-out infinite;
  }
  .play:active {
    animation: none;
  }
  .update {
    position: absolute;
    top: 110px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 1.1rem;
  }
  @keyframes nudge {
    0%,
    85%,
    100% {
      transform: rotate(0);
    }
    90% {
      transform: rotate(-4deg) scale(1.04);
    }
    95% {
      transform: rotate(3deg) scale(1.04);
    }
  }
</style>
