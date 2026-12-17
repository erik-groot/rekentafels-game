<script lang="ts">
  import AreaScene from '../art/scenes/AreaScene.svelte';
  import DecorArt from '../art/decor/DecorArt.svelte';
  import Coins from '../components/Coins.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import Sheet from '../components/Sheet.svelte';
  import { areaDef, DECOR, decorDef, fitsSlot, type AreaId, type Slot } from '../lib/catalog';
  import { game, petAnimal, placeDecor, removeDecor } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import { available } from '../lib/world';

  let { area, onback, onshop }: { area: AreaId; onback: () => void; onshop: () => void } = $props();

  const def = $derived(areaDef(area));
  const animals = $derived(game.animals.filter((a) => a.area === area));
  const placed = $derived(game.placed[area] ?? {});
  let editing = $state(false);
  let slot: Slot | null = $state(null);

  const options = $derived(slot ? DECOR.filter((d) => fitsSlot(d, slot!) && available(game, d.id) > 0) : []);
  const placeName = $derived.by(() => {
    const p = (slot as Slot | null)?.place;
    return p === 'wall' ? 'aan de muur' : p === 'floor' ? 'op de vloer' : 'buiten';
  });

  function choose(id: (typeof DECOR)[number]['id']) {
    if (slot && placeDecor(area, slot.id, id).ok) {
      sfx.pop();
      slot = null;
    }
  }
  function clear() {
    if (slot && removeDecor(area, slot.id).ok) {
      sfx.key();
      slot = null;
    }
  }
</script>

<div class="room">
  <AreaScene
    {area}
    {placed}
    {animals}
    {editing}
    preserve="xMidYMax slice"
    onslot={(s) => (slot = s)}
    onpet={(a) => {
      sfx.squeak();
      petAnimal(a.id);
    }}
  />

  <header>
    <div class="left">
      <button class="ui-btn icon" onclick={onback} aria-label="terug naar het huis"><UiIcon name="home" /></button>
      <div class="ui-title">{def.name} <small>{animals.length}/{def.spots.length} dieren</small></div>
    </div>
    <Coins value={game.coins} />
  </header>

  <footer>
    <button class="ui-btn navy" onclick={onshop}><UiIcon name="shop" /> Winkel</button>
    <button class="ui-btn" class:on={editing} onclick={() => (editing = !editing)}>
      <UiIcon name="brush" />
      {editing ? 'Klaar' : 'Inrichten'}
    </button>
  </footer>

  {#if editing}
    <div class="hint">Tik op een plek om iets neer te zetten</div>
  {/if}

  {#if slot}
    <Sheet title="Kies iets {placeName}" onclose={() => (slot = null)}>
      {#if placed[slot.id]}
        <div class="current">
          <span>Hier staat nu: <strong>{decorDef(placed[slot.id]).name}</strong></span>
          <button class="ui-btn coral" onclick={clear}>Weghalen</button>
        </div>
      {/if}
      {#if options.length}
        <div class="grid">
          {#each options as d (d.id)}
            <button class="item" onclick={() => choose(d.id)}>
              <svg viewBox="-10 -10 {d.w + 20} {d.h + 20}" width="110" height="90" preserveAspectRatio="xMidYMid meet"><DecorArt id={d.id} /></svg>
              <span>{d.name}</span>
              <small>{available(game, d.id)}× over</small>
            </button>
          {/each}
        </div>
      {:else}
        <p class="empty">Je hebt niets meer dat {placeName} past.</p>
      {/if}
      <button class="ui-btn navy shop" onclick={onshop}><UiIcon name="shop" /> Naar de winkel</button>
    </Sheet>
  {/if}
</div>

<style>
  .room {
    position: absolute;
    inset: 0;
    background: #3b2a1e;
  }
  .room > :global(svg) {
    position: absolute;
    inset: 0;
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
  }
  small {
    font: 600 0.95rem var(--font-body);
    color: var(--ui-soft);
  }
  .hint {
    position: absolute;
    top: 90px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 20px;
    border-radius: 14px;
    background: rgba(63, 50, 41, 0.85);
    color: #fff;
    font: 600 1.1rem var(--font);
    white-space: nowrap;
  }
  .current {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    margin-bottom: 16px;
    border-radius: 16px;
    background: var(--ui-paper);
    font-size: 1.1rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 14px;
    margin-bottom: 18px;
  }
  .item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 14px 10px 12px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: 0 4px 0 #e2d6c3;
    font: 600 1.05rem var(--font);
  }
  .item:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 #e2d6c3;
  }
  .empty {
    font-size: 1.1rem;
    margin: 0 0 16px;
  }
  .shop {
    width: 100%;
  }
</style>
