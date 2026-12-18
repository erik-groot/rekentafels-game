<script lang="ts">
  // Stijlgids (open via #stijl): alle bouwstenen bij elkaar om de stijl te beoordelen.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import DecorArt from '../art/decor/DecorArt.svelte';
  import AreaScene from '../art/scenes/AreaScene.svelte';
  import GroupsVisual from '../components/GroupsVisual.svelte';
  import Bolt from '../components/icons/Bolt.svelte';
  import Coin from '../components/icons/Coin.svelte';
  import Heart from '../components/icons/Heart.svelte';
  import Star from '../components/icons/Star.svelte';
  import { AREAS, DECOR, SPECIES } from '../lib/catalog';
  import type { AccessoryId, Slot } from '../lib/village';

  let { onclose }: { onclose: () => void } = $props();
  const ui = ['coral', 'sage', 'navy', 'gold', 'ink', 'sand'];
  /** Proef voor de ankerpunten: zitten hoedjes, brillen en sjaals goed op elk dier? */
  const OUTFITS: Partial<Record<Slot, AccessoryId>>[] = [
    { head: 'petje', face: 'brilletje', neck: 'sjaal' },
    { head: 'strik-roze', neck: 'vlinderdas' },
    { head: 'strohoed', face: 'zonnebril', neck: 'bandana' },
  ];
</script>

<div class="guide">
  <button class="ui-btn close" onclick={onclose}>Terug</button>
  <h1>Stijlproef 2</h1>

  <h2>Kleuren voor huis en winkel</h2>
  <div class="row">
    {#each ui as c (c)}<div class="swatch"><span style="background: var(--ui-{c})"></span><small>{c}</small></div>{/each}
  </div>

  <h2>Babydieren</h2>
  <div class="row">
    {#each SPECIES as s (s.id)}
      <div class="tile"><AnimalSprite species={s.id} width={170} /><small>{s.label}</small></div>
    {/each}
  </div>
  <div class="row">
    {#each SPECIES as s (s.id)}
      <div class="tile"><AnimalSprite species={s.id} width={120} happy /></div>
    {/each}
  </div>

  <h2>Accessoires van de kapper</h2>
  {#each OUTFITS as wear, i (i)}
    <div class="row" data-outfit={i}>
      {#each SPECIES.filter((x) => !x.art) as s (s.id)}
        <div class="tile"><AnimalSprite species={s.id} width={130} {wear} still /></div>
      {/each}
    </div>
  {/each}

  <h2>Spullen</h2>
  <div class="row bottom">
    {#each DECOR as d (d.id)}
      <div class="tile">
        <svg width={d.w * 0.42} height={d.h * 0.42} viewBox="0 0 {d.w} {d.h}"><DecorArt id={d.id} /></svg>
        <small>{d.name}</small>
      </div>
    {/each}
  </div>

  <h2>Verblijven</h2>
  <div class="rooms">
    {#each AREAS as a (a.id)}
      <div class="room"><AreaScene area={a.id} preserve="xMidYMid slice" /><small>{a.name}</small></div>
    {/each}
  </div>

  <h2>Iconen</h2>
  <div class="row"><Coin size={56} /><Heart size={56} /><Star size={56} /><Star size={56} on={false} /><Bolt size={56} /></div>

  <h2>Uitleg bij een fout</h2>
  <GroupsVisual a={3} b={4} />
</div>

<style>
  .guide {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    padding: 30px 40px 80px;
    background: var(--ui-sand);
    font-family: var(--font-body);
    color: var(--ui-ink);
  }
  .close {
    position: fixed;
    top: 20px;
    right: 24px;
    z-index: 2;
  }
  h1 {
    margin: 0;
    font: 700 2.4rem var(--font);
    color: var(--ui-coral);
  }
  h2 {
    margin: 30px 0 12px;
    font: 700 1.4rem var(--font);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
  }
  .row.bottom {
    align-items: flex-end;
  }
  .tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 12px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: 0 3px 10px rgba(63, 50, 41, 0.08);
  }
  .swatch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .swatch span {
    width: 70px;
    height: 70px;
    border-radius: 18px;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.08);
  }
  .rooms {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }
  .room {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .room :global(svg) {
    aspect-ratio: 1.6;
    height: auto;
    border-radius: 16px;
  }
  small {
    font-weight: 700;
  }
</style>
