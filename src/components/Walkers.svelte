<script lang="ts">
  // De maatjes die onderin het dorp meelopen terwijl je door de straat schuift.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import type { OwnedAnimal } from '../lib/save';

  let { animals, walking = false, left = false, onpet }: { animals: OwnedAnimal[]; walking?: boolean; left?: boolean; onpet?: (a: OwnedAnimal) => void } = $props();
</script>

<div class="walkers" class:walking>
  {#each animals as a, i (a.id)}
    <svg viewBox="0 0 200 240" class="w" style="--i:{i}" overflow="visible">
      <AnimalSprite species={a.species} cx={100} feet={232} width={190} name={a.name} wear={a.wear} tricks={a.tricks} flip={left} ontap={() => onpet?.(a)} />
    </svg>
  {/each}
</div>

<style>
  .walkers {
    position: absolute;
    left: 50%;
    bottom: calc(max(18px, env(safe-area-inset-bottom)) + 12px);
    transform: translateX(-50%);
    display: flex;
    align-items: flex-end;
    gap: 4px;
    pointer-events: none;
    z-index: 2;
  }
  .w {
    width: min(15vh, 120px);
    height: min(18vh, 144px);
    pointer-events: auto;
  }
  .walking .w {
    animation: walk 0.36s ease-in-out infinite alternate;
    animation-delay: calc(var(--i) * -0.12s);
  }
  @keyframes walk {
    from {
      transform: translateY(0) rotate(-3deg);
    }
    to {
      transform: translateY(-12px) rotate(3deg);
    }
  }
</style>
