<script lang="ts">
  import AreaScene from '../art/scenes/AreaScene.svelte';
  import { residentsOf, type AreaDef } from '../lib/catalog';
  import { buyArea, game } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import Coin from './icons/Coin.svelte';
  import Sheet from './Sheet.svelte';

  let { area, onclose, onbuilt, onplay }: { area: AreaDef; onclose: () => void; onbuilt: (a: AreaDef) => void; onplay: () => void } = $props();
  const short = $derived(area.price - game.coins);
  const plural = (w: string) => (w.endsWith('a') ? `${w}'s` : `${w}s`);
  const residents = $derived(
    residentsOf(area)
      .map((s) => plural(s.label.toLowerCase()))
      .join(' en '),
  );

  function build() {
    if (buyArea(area.id).ok) {
      sfx.fanfare();
      onbuilt(area);
    }
  }
</script>

<Sheet title="{area.name} bouwen" {onclose}>
  <div class="body">
    <div class="preview">
      <AreaScene area={area.id} mini preserve="xMidYMid slice" />
    </div>
    <div class="info">
      <p>
        {#if area.village}Een {area.kind === 'indoor' ? 'gebouw' : 'plek'} in het dorp. Alle dieren mogen hier komen, met plek voor 3 dieren en {area.slots.length} spullen.
        {:else if area.kind === 'indoor'}Een nieuwe kamer in het huis, met plek voor 3 dieren en 5 spullen.
        {:else}Een buitenverblijf voor {residents}, met plek voor 3 dieren.{/if}
      </p>
      <div class="price"><Coin size={40} /> {area.price}</div>
      {#if short > 0}
        <p class="short">Je hebt nog <strong>{short}</strong> muntjes nodig.</p>
        <button class="ui-btn coral" onclick={onplay}>Muntjes verdienen</button>
      {:else}
        <button class="ui-btn sage" onclick={build}>Bouwen!</button>
      {/if}
    </div>
  </div>
</Sheet>

<style>
  .body {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 24px;
    align-items: center;
  }
  .preview {
    border-radius: 20px;
    overflow: hidden;
    aspect-ratio: 1.6;
    box-shadow: var(--ui-shadow);
  }
  .preview :global(svg) {
    width: 100%;
    height: 100%;
  }
  p {
    margin: 0 0 14px;
    font-size: 1.15rem;
    line-height: 1.4;
  }
  .price {
    display: flex;
    align-items: center;
    gap: 8px;
    font: 700 2rem var(--font);
    margin-bottom: 14px;
  }
  .short {
    color: var(--ui-coral-d);
  }
</style>
