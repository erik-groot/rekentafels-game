<script lang="ts">
  // "Wie gaat er mee?": kies tot 3 dieren voor een wandeling door het dorp.
  // De vorige keuze staat al klaar, dus meestal is het één tik op Op pad!
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import { game, setCompanions } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import { companionsOf, MAX_COMPANIONS } from '../lib/village';
  import Sheet from './Sheet.svelte';

  let { onclose, ongo }: { onclose: () => void; ongo: () => void } = $props();

  let chosen: string[] = $state(companionsOf(game).map((a) => a.id));
  let note = $state('');

  function toggle(id: string) {
    note = '';
    if (chosen.includes(id)) {
      chosen = chosen.filter((x) => x !== id);
      sfx.key();
    } else if (chosen.length >= MAX_COMPANIONS) {
      note = `Er mogen ${MAX_COMPANIONS} dieren mee. Tik eerst op een ander om het thuis te laten.`;
      sfx.wrong();
    } else {
      chosen = [...chosen, id];
      sfx.squeak();
    }
  }

  function go() {
    if (setCompanions(chosen).ok) {
      sfx.pop();
      ongo();
    }
  }
</script>

<Sheet title="Wie gaat er mee naar het dorp?" {onclose}>
  <p class="intro">Kies {MAX_COMPANIONS} dieren. Ze lopen mee door de straat en gaan met je naar binnen.</p>
  <div class="grid">
    {#each game.animals as a (a.id)}
      {@const on = chosen.includes(a.id)}
      <button class="pick" class:on onclick={() => toggle(a.id)}>
        <span class="art"><AnimalSprite species={a.species} width={92} still wear={a.wear} /></span>
        <strong>{a.name}</strong>
        {#if on}<span class="num">{chosen.indexOf(a.id) + 1}</span>{/if}
      </button>
    {/each}
  </div>
  {#if note}<p class="note">{note}</p>{/if}
  <div class="row">
    <span class="count">{chosen.length} van {MAX_COMPANIONS}</span>
    <button class="ui-btn coral go" disabled={!chosen.length} onclick={go}>Op pad!</button>
  </div>
</Sheet>

<style>
  .intro {
    margin: 0 0 14px;
    font-size: 1.1rem;
    font-weight: 600;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(124px, 1fr));
    gap: 10px;
  }
  .pick {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 8px 6px 10px;
    border-radius: 18px;
    background: var(--ui-paper);
    border: 4px solid transparent;
    box-shadow: 0 3px 10px rgba(63, 50, 41, 0.1);
  }
  .pick.on {
    border-color: var(--ui-sage);
    background: #eef5ee;
  }
  .art {
    display: block;
    height: 108px;
  }
  .pick strong {
    font: 700 1.1rem var(--font);
  }
  .num {
    position: absolute;
    top: 6px;
    right: 8px;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--ui-sage);
    color: #fff;
    font: 700 1.05rem var(--font);
  }
  .note {
    margin: 12px 0 0;
    font-weight: 700;
    color: var(--ui-coral-d);
  }
  .row {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 16px;
    margin-top: 14px;
    padding-top: 10px;
    background: var(--ui-sand);
  }
  .count {
    font: 700 1.2rem var(--font);
    color: var(--ui-soft);
  }
  .go {
    min-height: 3.8rem;
    padding: 0 2em;
    font-size: 1.4rem;
  }
</style>
