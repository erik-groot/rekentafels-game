<script lang="ts">
  // De maatjes in een activiteit: tik er een om te kiezen wie er aan de beurt is.
  import AnimalSprite, { type Reaction } from '../art/AnimalSprite.svelte';
  import type { OwnedAnimal } from '../lib/save';

  let {
    animals,
    picked = null,
    reacts = {},
    size = 130,
    note,
    onpick,
  }: {
    animals: OwnedAnimal[];
    picked?: string | null;
    reacts?: Record<string, Reaction>;
    size?: number;
    /** klein tekstje onder een dier ("Vandaag al nagekeken") */
    note?: (a: OwnedAnimal) => string | null;
    onpick?: (a: OwnedAnimal) => void;
  } = $props();
</script>

<div class="mates">
  {#each animals as a (a.id)}
    {@const n = note?.(a)}
    <button class="mate" class:on={picked === a.id} class:pickable={!!onpick} onclick={() => onpick?.(a)}>
      <svg viewBox="0 0 200 240" width={size} height={size * 1.2} overflow="visible">
        <AnimalSprite species={a.species} cx={100} feet={232} width={200} name={a.name} wear={a.wear} tricks={a.tricks} react={reacts[a.id] ?? null} />
      </svg>
      <strong>{a.name}</strong>
      {#if n}<small>{n}</small>{/if}
    </button>
  {/each}
</div>

<style>
  .mates {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 14px;
    flex-wrap: wrap;
  }
  .mate {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 10px 8px;
    border-radius: 22px;
    border: 4px solid transparent;
    background: rgba(255, 252, 246, 0.7);
    -webkit-tap-highlight-color: transparent;
  }
  .mate.pickable {
    background: var(--ui-paper);
    box-shadow: 0 3px 10px rgba(63, 50, 41, 0.12);
  }
  .mate.on {
    border-color: var(--ui-sage);
    background: #eef5ee;
  }
  .mate strong {
    font: 700 1.1rem var(--font);
  }
  .mate small {
    font-weight: 700;
    color: var(--ui-soft);
  }
</style>
