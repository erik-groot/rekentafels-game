<script lang="ts">
  // Korte uitleg bij de allereerste start (3 kaartjes), met een naam voor het eerste diertje.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import { game, markOnboarded, renameAnimal } from '../lib/game.svelte';
  import { modal } from '../lib/modal';
  import { sfx } from '../lib/sound';
  import Coin from './icons/Coin.svelte';
  import Star from './icons/Star.svelte';

  let page = $state(0);
  const first = game.animals[0];
  let name = $state(first?.name ?? '');

  function next() {
    sfx.pop();
    if (page < 2) page++;
    else {
      if (first && name.trim()) renameAnimal(first.id, name);
      sfx.fanfare();
      markOnboarded();
    }
  }
</script>

<div class="backdrop">
  <div class="card" role="dialog" aria-modal="true" aria-label="Welkom" use:modal={undefined}>
    {#if page === 0}
      <div class="art"><AnimalSprite species={first?.species ?? 'kitten'} width={150} happy /></div>
      <h2>Welkom in {game.settings.houseName}!</h2>
      <p>Hier wonen babydieren. Er woont al één kitten. Samen maak je er het allerfijnste dierenhuis van.</p>
    {:else if page === 1}
      <div class="art row">
        <span class="sum">7 × 3 = 21</span>
        <Coin size={70} />
        <Star size={70} />
      </div>
      <h2>Rekenen en verdienen</h2>
      <p>Oefen de tafels. Voor elke goede som krijg je muntjes, en met een heel goede ronde verdien je sterren. Haal je een tafeldiploma, dan krijg je zelfs een bijzonder diertje!</p>
    {:else}
      <div class="art"><AnimalSprite species={first?.species ?? 'kitten'} width={130} /></div>
      <h2>Hoe heet jouw kitten?</h2>
      <input aria-label="naam van je kitten" bind:value={name} maxlength="16" autocomplete="off" spellcheck="false" onkeydown={(e) => e.key === 'Enter' && next()} />
      <p>Met je muntjes koop je nieuwe dieren, spullen en kamers. Tik in het huis op een dier om het te aaien.</p>
    {/if}
    <div class="dots">{#each [0, 1, 2] as i (i)}<i class:on={page === i}></i>{/each}</div>
    <button class="ui-btn coral go" onclick={next}>{page < 2 ? 'Verder' : 'Beginnen!'}</button>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    background: rgba(40, 30, 24, 0.45);
    animation: fade 0.3s ease;
  }
  .card {
    width: min(92vw, 560px);
    padding: 28px 34px 30px;
    border-radius: 32px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    text-align: center;
    font-family: var(--font-body);
    color: var(--ui-ink);
    animation: rise 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .art {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 14px;
    min-height: 170px;
  }
  .art.row {
    align-items: center;
  }
  .sum {
    font: 700 2.6rem var(--font);
  }
  h2 {
    margin: 10px 0 6px;
    font: 700 1.9rem var(--font);
  }
  p {
    margin: 0 auto;
    max-width: 440px;
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.4;
    color: var(--ui-soft);
  }
  input {
    width: 70%;
    margin: 6px 0 14px;
    padding: 10px 16px;
    border: 2px solid #e2d4bf;
    border-radius: 16px;
    background: #fff;
    text-align: center;
    font: 700 1.6rem var(--font);
    color: var(--ui-ink);
    -webkit-user-select: text;
    user-select: text;
  }
  .dots {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin: 18px 0 14px;
  }
  .dots i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #e2d4bf;
  }
  .dots i.on {
    background: var(--ui-coral);
  }
  .go {
    min-width: 200px;
    font-size: 1.3rem;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(40px) scale(0.92);
      opacity: 0;
    }
  }
</style>
