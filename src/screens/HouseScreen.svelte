<script lang="ts">
  import { onMount } from 'svelte';
  import HouseWorld from '../art/scenes/HouseWorld.svelte';
  import BuildSheet from '../components/BuildSheet.svelte';
  import Coins from '../components/Coins.svelte';
  import Speaker from '../components/icons/Speaker.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import type { AreaDef, AreaId } from '../lib/catalog';
  import { DEMO, game, toggleSound } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';

  let {
    onopen,
    onshop,
    onplay,
    updateReady = false,
    onupdate,
  }: {
    onopen: (a: AreaId) => void;
    onshop: () => void;
    onplay: () => void;
    updateReady?: boolean;
    onupdate?: () => void;
  } = $props();

  let scroller: HTMLDivElement;
  let building: AreaDef | null = $state(null);

  onMount(() => {
    // Start met het huis (x = 1300 van 3060) in het midden van het scherm.
    requestAnimationFrame(() => (scroller.scrollLeft = (1300 / 3060) * scroller.scrollWidth - scroller.clientWidth / 2));
  });

  function area(a: AreaDef) {
    sfx.pop();
    if (game.areas.includes(a.id)) onopen(a.id);
    else building = a;
  }
</script>

<div class="house">
  <div class="scroller" bind:this={scroller}>
    <HouseWorld save={game} onarea={area} />
  </div>

  <header>
    <div class="ui-title">
      {#if DEMO}<span class="demo">demo</span>{/if}
      {game.animals.length} {game.animals.length === 1 ? 'dier' : 'dieren'}
    </div>
    <div class="right">
      <Coins value={game.hearts} icon="heart" />
      <Coins value={game.coins} />
      <button class="ui-btn icon" onclick={toggleSound} aria-label="geluid aan/uit"><Speaker on={game.sound} size={28} /></button>
    </div>
  </header>

  {#if updateReady}
    <button class="ui-btn navy update" onclick={onupdate}>Nieuwe versie! Tik om bij te werken</button>
  {/if}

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
  .house {
    position: absolute;
    inset: 0;
    background: #a9c98a;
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
  .right {
    display: flex;
    gap: 10px;
  }
  .demo {
    background: var(--ui-navy);
    color: #fff;
    border-radius: 8px;
    padding: 2px 8px;
    font-size: 0.85rem;
  }
  .play {
    font-size: 1.45rem;
    min-height: 3.8rem;
    padding: 0 1.4em;
  }
  .update {
    position: absolute;
    top: 86px;
    left: 50%;
    transform: translateX(-50%);
  }
</style>
