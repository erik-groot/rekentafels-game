<script lang="ts">
  // Stijlgids (open via #stijl): alle bouwstenen bij elkaar om de stijl te beoordelen.
  import AnimalSprite from '../components/animals/AnimalSprite.svelte';
  import type { AnimalKind } from '../components/animals/types';
  import Basket from '../components/decor/Basket.svelte';
  import Cushion from '../components/decor/Cushion.svelte';
  import Plant from '../components/decor/Plant.svelte';
  import Yarn from '../components/decor/Yarn.svelte';
  import GroupsVisual from '../components/GroupsVisual.svelte';
  import Bolt from '../components/icons/Bolt.svelte';
  import Coin from '../components/icons/Coin.svelte';
  import Heart from '../components/icons/Heart.svelte';
  import Star from '../components/icons/Star.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const colors = ['pink', 'mint', 'sky', 'butter', 'lavender', 'peach'];
  const kinds: AnimalKind[] = ['bunny', 'kitten', 'duckling'];
</script>

<div class="guide">
  <button class="btn paper close" onpointerdown={onclose}>Terug</button>
  <h1>Stijlproef</h1>

  <h2>Kleuren</h2>
  <div class="row">
    {#each colors as c (c)}
      <div class="swatch">
        <span style="background: var(--{c})"></span><span style="background: var(--{c}-deep)"></span>
        <small>{c}</small>
      </div>
    {/each}
    <div class="swatch"><span style="background: var(--ink)"></span><span style="background: var(--cream)"></span><small>inkt / crème</small></div>
  </div>

  <h2>Letters</h2>
  <p class="type-big">7 × 4 = 28</p>
  <p class="type-body">Fredoka: rond, vriendelijk en goed leesbaar voor beginnende lezers.</p>

  <h2>Babydieren</h2>
  <div class="row">
    {#each kinds as k (k)}
      <div class="animal"><AnimalSprite kind={k} width={170} /></div>
      <div class="animal"><AnimalSprite kind={k} width={170} happy /></div>
    {/each}
  </div>

  <h2>Inrichting</h2>
  <div class="row bottom">
    <svg width="170" height="91" viewBox="0 0 300 160"><Basket part="back" /><Basket part="front" /></svg>
    <svg width="200" height="100" viewBox="0 0 260 130"><Cushion /></svg>
    <svg width="110" height="165" viewBox="0 0 160 240"><Plant /></svg>
    <svg width="110" height="79" viewBox="0 0 140 100"><Yarn /></svg>
  </div>

  <h2>Iconen en knoppen</h2>
  <div class="row">
    <Coin size={56} /><Heart size={56} /><Star size={56} /><Star size={56} on={false} /><Bolt size={56} />
    {#each colors as c (c)}<button class="btn {c}">Knop</button>{/each}
  </div>

  <h2>Uitleg bij een fout</h2>
  <GroupsVisual a={3} b={4} />
</div>

<style>
  .guide {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    padding: 30px 40px 80px;
    background: var(--cream);
    -webkit-overflow-scrolling: touch;
  }
  .close {
    position: fixed;
    top: 20px;
    right: 24px;
    z-index: 2;
  }
  h1 {
    margin: 0;
    font-size: 2.6rem;
    color: var(--pink-deep);
  }
  h2 {
    margin: 34px 0 12px;
    font-size: 1.5rem;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 18px;
  }
  .row.bottom {
    align-items: flex-end;
  }
  .swatch {
    display: flex;
    flex-wrap: wrap;
    width: 120px;
  }
  .swatch span {
    width: 60px;
    height: 60px;
    border: 3px solid var(--ink);
  }
  .swatch span:first-child {
    border-radius: 18px 0 0 18px;
  }
  .swatch span:nth-child(2) {
    border-radius: 0 18px 18px 0;
    border-left: none;
  }
  .swatch small {
    width: 100%;
    text-align: center;
    margin-top: 4px;
  }
  .animal {
    background: var(--paper);
    border: 3px solid var(--ink);
    border-radius: 28px;
    padding: 14px 10px 4px;
  }
  .type-big {
    font-size: 4rem;
    font-weight: 650;
    margin: 0;
  }
  .type-body {
    font-size: 1.3rem;
    margin: 0;
  }
</style>
