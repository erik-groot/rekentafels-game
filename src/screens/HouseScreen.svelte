<script lang="ts">
  import { onMount } from 'svelte';
  import HouseWorld from '../art/scenes/HouseWorld.svelte';
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import AdoptSheet from '../components/AdoptSheet.svelte';
  import BuildSheet from '../components/BuildSheet.svelte';
  import CompanionSheet from '../components/CompanionSheet.svelte';
  import Welcome from '../components/Welcome.svelte';
  import ScrollArrows from '../components/ScrollArrows.svelte';
  import Coins from '../components/Coins.svelte';
  import Speaker from '../components/icons/Speaker.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import { speciesDef, theName, type AreaDef, type AreaId } from '../lib/catalog';
  import { DEMO, game, sync, toggleSound } from '../lib/game.svelte';
  import { sideways } from '../lib/sideways';
  import { sfx } from '../lib/sound';
  import { guests } from '../lib/world';

  let {
    onopen,
    onshop,
    onplay,
    onalbum,
    onparent,
    onvillage,
    updateReady = false,
    onupdate,
  }: {
    onalbum: () => void;
    onparent: () => void;
    onvillage: () => void;
    onopen: (a: AreaId) => void;
    onshop: () => void;
    onplay: () => void;
    updateReady?: boolean;
    onupdate?: () => void;
  } = $props();

  let scroller: HTMLDivElement | undefined = $state();
  let building: AreaDef | null = $state(null);
  let adopting = $state(false);
  let walking = $state(false);
  const waiting = $derived(game.pending[0] ?? null);
  const guest = $derived(waiting ? null : (guests(game)[0] ?? null));

  onMount(() => {
    // Start met het huis (x = 1300 van 3490) in het midden van het scherm.
    requestAnimationFrame(() => {
      if (scroller) scroller.scrollLeft = (1300 / 3490) * scroller.scrollWidth - scroller.clientWidth / 2;
    });
  });

  function area(a: AreaDef) {
    sfx.pop();
    if (game.areas.includes(a.id)) onopen(a.id);
    else building = a;
  }
</script>

<div class="house">
  <div class="scroller" bind:this={scroller} use:sideways>
    <HouseWorld save={game} onarea={area} />
  </div>
  <ScrollArrows {scroller} />

  <header>
    <div class="ui-title">
      {#if DEMO}<span class="demo">demo</span>{/if}
      {game.animals.length} {game.animals.length === 1 ? 'dier' : 'dieren'}
    </div>
    <div class="right">
      <Coins value={game.hearts} icon="heart" />
      <Coins value={game.coins} />
      <button class="ui-btn icon" onclick={toggleSound} aria-label="geluid aan/uit"><Speaker on={game.sound} size={28} /></button>
      <button class="ui-btn icon" onclick={onparent} aria-label="voor ouders"><UiIcon name="gear" /></button>
    </div>
  </header>

  {#if updateReady}
    <button class="ui-btn navy update" onclick={onupdate}>Nieuwe versie! Tik om bij te werken</button>
  {/if}

  {#if waiting}
    <button class="waiting" onclick={() => (sfx.pop(), (adopting = true))}>
      <span class="w-art"><AnimalSprite species={waiting} width={74} still /></span>
      <span class="w-text"><strong>{speciesDef(waiting).label} wacht op een plekje!</strong><small>Tik om te kiezen waar het gaat wonen</small></span>
    </button>
  {:else if guest}
    <button class="waiting" onclick={() => (sfx.pop(), (adopting = true))}>
      <span class="w-art"><AnimalSprite species={guest.species} width={74} still wear={guest.wear} /></span>
      <span class="w-text"><strong>{guest.name} logeert nog in {theName(guest.area)}</strong><small>Tik om een plekje thuis te kiezen</small></span>
    </button>
  {/if}

  <footer>
    <span class="left">
      <button class="ui-btn navy" onclick={onshop} aria-label="Winkel"><UiIcon name="shop" /><span class="lbl">Winkel</span></button>
      <button class="ui-btn" onclick={onalbum} aria-label="Plakboek"><UiIcon name="book" /><span class="lbl">Plakboek</span></button>
      <button class="ui-btn sage" aria-label="Dorp" onclick={() => (game.animals.length ? (sfx.pop(), (walking = true)) : onvillage())}><UiIcon name="village" /><span class="lbl">Dorp</span></button>
    </span>
    <button class="ui-btn coral play" onclick={onplay}>Rekenen en verdienen</button>
  </footer>

  {#if !game.onboarded && sync.ready}
    <Welcome />
  {/if}

  {#if adopting && (waiting || guest)}
    <AdoptSheet
      onclose={() => (adopting = false)}
      onshop={() => {
        adopting = false;
        onshop();
      }}
    />
  {/if}

  {#if walking}
    <CompanionSheet
      onclose={() => (walking = false)}
      ongo={() => {
        walking = false;
        onvillage();
      }}
    />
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
  .left {
    display: flex;
    gap: 10px;
  }
  .waiting {
    position: absolute;
    left: 50%;
    top: 92px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 20px 6px 8px;
    border-radius: 22px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    font-family: var(--font-body);
    color: var(--ui-ink);
    text-align: left;
    animation: nudge 2.4s ease-in-out infinite;
  }
  .w-art {
    display: grid;
    place-items: end center;
    width: 74px;
    height: 80px;
    border-radius: 16px;
    background: #fdf0d8;
  }
  .w-text {
    display: flex;
    flex-direction: column;
  }
  .w-text strong {
    font: 700 1.25rem var(--font);
  }
  .w-text small {
    color: var(--ui-soft);
    font-weight: 700;
  }
  @keyframes nudge {
    0%,
    80%,
    100% {
      transform: translateX(-50%);
    }
    85% {
      transform: translateX(-50%) rotate(-2deg);
    }
    90% {
      transform: translateX(-50%) rotate(2deg);
    }
  }
  .play {
    font-size: 1.45rem;
    min-height: 3.8rem;
    padding: 0 1.4em;
  }
  @media (max-width: 900px) {
    .lbl {
      display: none;
    }
  }
  .update {
    position: absolute;
    top: 86px;
    left: 50%;
    transform: translateX(-50%);
  }
</style>
