<script lang="ts">
  import { onMount } from 'svelte';
  import VillageWorld from '../art/scenes/VillageWorld.svelte';
  import BuildSheet from '../components/BuildSheet.svelte';
  import ScrollArrows from '../components/ScrollArrows.svelte';
  import Coins from '../components/Coins.svelte';
  import CompanionSheet from '../components/CompanionSheet.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import VillagePass from '../components/VillagePass.svelte';
  import Walkers from '../components/Walkers.svelte';
  import { VILLAGE_AREAS, type AreaDef, type AreaId } from '../lib/catalog';
  import { game, petAnimal } from '../lib/game.svelte';
  import { sideways } from '../lib/sideways';
  import { sfx } from '../lib/sound';
  import { companionsOf, passGiftsWaiting } from '../lib/village';

  let { onopen, onhome, onshop, onplay }: { onopen: (a: AreaId) => void; onhome: () => void; onshop: () => void; onplay: () => void } = $props();

  let scroller: HTMLDivElement | undefined = $state();
  let building: AreaDef | null = $state(null);
  const count = $derived(VILLAGE_AREAS.filter((a) => game.areas.includes(a.id)).length);

  let pass = $state(false);
  let picking = $state(false);
  const mates = $derived(companionsOf(game));
  const newGifts = $derived(passGiftsWaiting(game).length);

  // De maatjes lopen mee als je door de straat schuift.
  let walking = $state(false);
  let left = $state(false);
  let walkTimer: ReturnType<typeof setTimeout>;
  function scrolled() {
    const x = scroller!.scrollLeft;
    if (Math.abs(x - lastScroll) > 1) left = x < lastScroll;
    lastScroll = x;
    walking = true;
    clearTimeout(walkTimer);
    walkTimer = setTimeout(() => (walking = false), 180);
  }

  // Onthoud waar je was, zodat je na een gebouw weer op dezelfde plek in de straat staat.
  let lastScroll = 0;
  onMount(() => {
    const saved = Number(sessionStorage.getItem('dorp-scroll') ?? 0);
    requestAnimationFrame(() => {
      if (scroller) scroller.scrollLeft = saved;
    });
    return () => sessionStorage.setItem('dorp-scroll', String(lastScroll));
  });

  function area(a: AreaDef) {
    sfx.pop();
    if (game.areas.includes(a.id)) onopen(a.id);
    else building = a;
  }
</script>

<div class="village">
  <div class="scroller" bind:this={scroller} use:sideways onscroll={scrolled}>
    <VillageWorld save={game} onarea={area} {onhome} />
  </div>
  <ScrollArrows {scroller} />

  <header>
    <div class="left">
      <button class="ui-btn icon" onclick={onhome} aria-label="terug naar het huis"><UiIcon name="home" /></button>
      <div class="ui-title">Het dorp <small>{count}/{VILLAGE_AREAS.length} gebouwen</small></div>
    </div>
    <div class="right">
      <button class="ui-btn pass" onclick={() => (sfx.pop(), (pass = true))}>
        <UiIcon name="stamp" /> Dorpspas{#if newGifts}<b>!</b>{/if}
      </button>
      <Coins value={game.coins} />
    </div>
  </header>

  {#if mates.length}
    <Walkers
      animals={mates}
      {walking}
      {left}
      onpet={(a) => {
        sfx.squeak();
        petAnimal(a.id);
      }}
    />
  {/if}

  <footer>
    <span class="left">
      <button class="ui-btn navy" onclick={onshop} aria-label="Winkel"><UiIcon name="shop" /><span class="lbl">Winkel</span></button>
      {#if game.animals.length}
        <button class="ui-btn" aria-label="Wie gaat mee?" onclick={() => (sfx.pop(), (picking = true))}><UiIcon name="paw" /><span class="lbl">Wie gaat mee?</span></button>
      {/if}
    </span>
    <button class="ui-btn coral play" onclick={onplay}>Rekenen en verdienen</button>
  </footer>

  {#if pass}
    <VillagePass onclose={() => (pass = false)} />
  {/if}
  {#if picking}
    <CompanionSheet onclose={() => (picking = false)} ongo={() => (picking = false)} />
  {/if}

  {#if building}
    <BuildSheet
      area={building}
      onclose={() => (building = null)}
      onbuilt={(a) => {
        building = null;
        onopen(a.id);
      }}
      onplay={() => {
        building = null;
        onplay();
      }}
    />
  {/if}
</div>

<style>
  .village {
    position: absolute;
    inset: 0;
    background: #8f8a86;
  }
  .scroller {
    position: absolute;
    inset: 0;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .scroller::-webkit-scrollbar {
    display: none;
  }
  header,
  footer {
    position: absolute;
    left: max(18px, env(safe-area-inset-left));
    right: max(18px, env(safe-area-inset-right));
    display: flex;
    justify-content: space-between;
    align-items: center;
    pointer-events: none;
  }
  header > *,
  footer > * {
    pointer-events: auto;
  }
  header {
    top: max(16px, env(safe-area-inset-top));
  }
  footer {
    bottom: max(18px, env(safe-area-inset-bottom));
  }
  .left,
  .right {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .pass b {
    margin-left: 4px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-grid;
    place-items: center;
    background: var(--ui-coral);
    color: #fff;
    font: 700 1rem var(--font);
    animation: nudge 1.2s ease-in-out infinite;
  }
  @keyframes nudge {
    50% {
      transform: scale(1.2);
    }
  }
  @media (max-width: 900px) {
    .lbl {
      display: none;
    }
  }
  small {
    margin-left: 6px;
    color: var(--ui-soft);
    font-size: 0.8em;
  }
  .play {
    font-size: 1.45rem;
    min-height: 3.8rem;
    padding: 0 1.4em;
  }
</style>
