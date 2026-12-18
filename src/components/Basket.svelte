<script lang="ts">
  // Het mandje: een rij onderin met je ijsjes, koekjes en oogst.
  // Sleep iets omhoog naar een dier om het te voeren (dieren in de scène hebben data-aid).
  import Treat from '../art/treats/Treat.svelte';
  import { game } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import { itemName, MAX_BASKET, basketUnits } from '../lib/village';
  import UiIcon from './icons/UiIcon.svelte';

  let {
    onfeed,
    onclose,
    onhint,
  }: {
    /** iets uit het mandje (index) naar een dier (id) */
    onfeed: (index: number, animalId: string) => void;
    onclose: () => void;
    /** een korte uitleg tonen ("Sleep het naar een dier") */
    onhint: (text: string) => void;
  } = $props();

  let drag: { index: number; x: number; y: number; sx: number; sy: number; started: boolean } | null = $state(null);
  let target: Element | null = null;

  function animalAt(x: number, y: number): Element | null {
    for (const el of document.elementsFromPoint(x, y)) {
      const a = el.closest('[data-aid]');
      if (a) return a;
    }
    return null;
  }

  function mark(el: Element | null) {
    if (el === target) return;
    target?.classList.remove('feed-target');
    el?.classList.add('feed-target');
    target = el;
  }

  function down(e: PointerEvent, index: number) {
    if (drag || !e.isPrimary) return;
    drag = { index, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, started: false };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  }

  function move(e: PointerEvent) {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (!drag.started) {
      // opzij vegen is scrollen, omhoog trekken is slepen
      const upward = -dy > 10 && -dy > Math.abs(dx) * 0.4;
      if (!upward) return Math.abs(dx) > 24 ? cancel() : undefined;
      drag.started = true;
      sfx.key();
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    mark(animalAt(e.clientX, e.clientY - 30));
  }

  function up(e: PointerEvent) {
    if (!drag || !e.isPrimary) return;
    const d = drag;
    const aid = target?.getAttribute('data-aid') ?? null;
    cancel();
    if (!d.started) return onhint('Sleep het naar een dier!');
    if (aid) onfeed(d.index, aid);
  }

  function cancel() {
    drag = null;
    mark(null);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
  }
</script>

<div class="basket">
  <div class="title">
    <strong>Mandje</strong>
    <small>{basketUnits(game)} / {MAX_BASKET}</small>
  </div>
  <div class="list">
    {#each game.basket as item, i (i + JSON.stringify(item))}
      <button
        class="item"
        class:dragged={drag?.started && drag.index === i}
        onpointerdown={(e) => down(e, i)}
        oncontextmenu={(e) => e.preventDefault()}
        aria-label={itemName(item)}
      >
        <Treat {item} size={72} />
        {#if item.kind !== 'ijs' && item.n > 1}<b>{item.n}</b>{/if}
      </button>
    {:else}
      <div class="empty">Je mandje is leeg. Maak ijsjes en koekjes in het dorp!</div>
    {/each}
  </div>
  <button class="ui-btn sage" onclick={onclose}><UiIcon name="check" /> Klaar</button>
</div>

{#if drag?.started}
  <div class="ghost" style="left: {drag.x}px; top: {drag.y}px">
    <Treat item={game.basket[drag.index]} size={96} />
  </div>
{/if}

<style>
  .basket {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: calc(130px + env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 max(14px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(14px, env(safe-area-inset-left));
    background: var(--ui-paper);
    box-shadow: 0 -4px 18px rgba(63, 50, 41, 0.18);
    font-family: var(--font);
    color: var(--ui-ink);
    z-index: 3;
  }
  .title {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 6px;
  }
  .title strong {
    font: 700 1.2rem var(--font);
  }
  .title small {
    font: 600 0.9rem var(--font-body);
    color: var(--ui-soft);
  }
  .list {
    flex: 1;
    display: flex;
    gap: 10px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 8px 2px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .item {
    position: relative;
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    width: 96px;
    height: 96px;
    border-radius: 18px;
    background: var(--ui-sand);
    box-shadow: 0 3px 0 #e2d6c3;
    touch-action: pan-x;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .item b {
    position: absolute;
    top: 4px;
    right: 6px;
    min-width: 26px;
    padding: 1px 7px;
    border-radius: 12px;
    background: var(--ui-coral);
    color: #fff;
    font: 700 0.85rem var(--font);
  }
  .item.dragged {
    opacity: 0.35;
  }
  .empty {
    align-self: center;
    padding: 0 10px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
  }
  .ghost {
    position: fixed;
    z-index: 20;
    transform: translate(-50%, -85%) rotate(-6deg);
    pointer-events: none;
    filter: drop-shadow(0 8px 10px rgba(63, 50, 41, 0.3));
  }
  :global(.feed-target) {
    filter: drop-shadow(0 0 10px #fff6c8) drop-shadow(0 0 4px #f2c14e);
  }
</style>
