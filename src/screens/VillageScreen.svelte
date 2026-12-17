<script lang="ts">
  import { onMount } from 'svelte';
  import VillageWorld from '../art/scenes/VillageWorld.svelte';
  import BuildSheet from '../components/BuildSheet.svelte';
  import Coins from '../components/Coins.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import { VILLAGE_AREAS, type AreaDef, type AreaId } from '../lib/catalog';
  import { game } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';

  let { onopen, onhome, onshop, onplay }: { onopen: (a: AreaId) => void; onhome: () => void; onshop: () => void; onplay: () => void } = $props();

  let scroller: HTMLDivElement;
  let building: AreaDef | null = $state(null);
  const count = $derived(VILLAGE_AREAS.filter((a) => game.areas.includes(a.id)).length);

  // Onthoud waar je was, zodat je na een gebouw weer op dezelfde plek in de straat staat.
  let lastScroll = 0;
  onMount(() => {
    const saved = Number(sessionStorage.getItem('dorp-scroll') ?? 0);
    requestAnimationFrame(() => (scroller.scrollLeft = saved));
    return () => sessionStorage.setItem('dorp-scroll', String(lastScroll));
  });

  function area(a: AreaDef) {
    sfx.pop();
    if (game.areas.includes(a.id)) onopen(a.id);
    else building = a;
  }
</script>

<div class="village">
  <div class="scroller" bind:this={scroller} onscroll={() => (lastScroll = scroller.scrollLeft)}>
    <VillageWorld save={game} onarea={area} {onhome} />
  </div>

  <header>
    <div class="left">
      <button class="ui-btn icon" onclick={onhome} aria-label="terug naar het huis"><UiIcon name="home" /></button>
      <div class="ui-title">Het dorp <small>{count}/{VILLAGE_AREAS.length} gebouwen</small></div>
    </div>
    <Coins value={game.coins} />
  </header>

  <footer>
    <button class="ui-btn navy" onclick={onshop}><UiIcon name="shop" /> Winkel</button>
    <button class="ui-btn coral play" onclick={onplay}>Rekenen en verdienen</button>
  </footer>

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
  .left {
    display: flex;
    gap: 10px;
    align-items: center;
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
