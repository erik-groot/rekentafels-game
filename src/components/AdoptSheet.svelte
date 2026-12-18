<script lang="ts">
  // Een verdiend dier (diploma of mix), of een dier dat nog in het dorp logeert, kiest een plekje thuis.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import AreaScene from '../art/scenes/AreaScene.svelte';
  import { areaDef, HOUSE_AREAS, speciesDef, theName, type AreaId } from '../lib/catalog';
  import { adoptPending, game, moveAnimal } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import { capacity, guests, hasRoomFor } from '../lib/world';
  import Sheet from './Sheet.svelte';

  let { onclose, onshop }: { onclose: () => void; onshop: () => void } = $props();

  /** Eerst wie er wacht (verdiend), dan wie er nog logeert. */
  const guest = $derived(game.pending.length ? null : (guests(game)[0] ?? null));
  const species = $derived(game.pending[0] ?? guest?.species ?? null);
  const def = $derived(species ? speciesDef(species) : null);
  const homes = $derived(HOUSE_AREAS.map((a) => a.id).filter((a) => game.areas.includes(a)));
  const who = $derived(guest ? guest.name : def ? def.label.toLowerCase() : '');

  function choose(area: AreaId) {
    const r = guest ? moveAnimal(guest.id, area) : adoptPending(0, area);
    if (r.ok) {
      sfx.fanfare();
      if (!game.pending.length && !guests(game).length) onclose();
    }
  }
</script>

{#if def && species}
  <Sheet title={guest ? `${guest.name} logeert nog in ${theName(guest.area)}` : `${def.label} zoekt een plekje`} {onclose}>
    <div class="intro">
      <div class="art"><AnimalSprite species={species} width={120} happy wear={guest?.wear} /></div>
      <p>Waar mag {who} wonen? Elk dier mag in elke kamer en elk buitenverblijf. Kies er een met een vrij plekje.</p>
    </div>
    <div class="homes">
      {#each homes as id (id)}
        {@const free = hasRoomFor(game, id)}
        {@const a = areaDef(id)}
        <button class="home" disabled={!free} onclick={() => choose(id)}>
          <span class="scene">
            <AreaScene area={id} placed={game.placed[id] ?? []} animals={game.animals.filter((x) => x.area === id)} mini preserve="xMidYMid slice" />
          </span>
          <strong>{a.name}</strong>
          <small>{free ? `${capacity(game, id) - game.animals.filter((x) => x.area === id).length} vrij` : 'Vol'}</small>
        </button>
      {/each}
    </div>
    {#if !homes.some((h) => hasRoomFor(game, h))}
      <p class="full">Alles is vol. Bouw een nieuwe kamer, of maak een kamer groter met een uitbouw.</p>
      <button class="ui-btn navy" onclick={onshop}>Naar de winkel</button>
    {/if}
  </Sheet>
{/if}

<style>
  .intro {
    display: flex;
    align-items: center;
    gap: 18px;
    margin-bottom: 14px;
  }
  .art {
    flex-shrink: 0;
  }
  .intro p {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
  }
  .homes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 12px;
  }
  .home {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    padding: 8px 8px 10px;
    border-radius: 18px;
    background: var(--ui-paper);
    box-shadow: 0 3px 10px rgba(63, 50, 41, 0.1);
    text-align: left;
  }
  .home:disabled {
    opacity: 0.5;
  }
  .scene {
    display: block;
    width: 100%;
    height: 100px;
    border-radius: 12px;
    overflow: hidden;
  }
  .scene :global(svg) {
    width: 100%;
    height: 100%;
  }
  .home strong {
    margin: 6px 4px 0;
    font: 700 1.15rem var(--font);
  }
  .home small {
    margin: 0 4px;
    color: var(--ui-soft);
    font-weight: 700;
  }
  .full {
    font-weight: 700;
    color: var(--ui-coral-d);
  }
</style>
