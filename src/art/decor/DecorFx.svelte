<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { DecorId } from '../../lib/catalog';

  /** Spullen die iets doen als je erop tikt (thuis, niet bij het inrichten). */
  export const TAPPABLE: Partial<Record<DecorId, 'lamp' | 'piano' | 'fontein' | 'aquarium'>> = {
    lamp: 'lamp',
    wandlamp: 'lamp',
    ijslamp: 'lamp',
    lantaarn: 'lamp',
    piano: 'piano',
    fontein: 'fontein',
    aquarium: 'aquarium',
  };
</script>

<script lang="ts">
  // Het effect bovenop een voorwerp: een lamp die aan gaat, muzieknootjes, spuitwater, belletjes.
  // `on` is voor aan/uit (lampen), `n` telt omhoog bij elke tik (de rest speelt één keer af).
  let { item, on = false, n = 0 }: { item: DecorId; on?: boolean; n?: number } = $props();

  // waar het licht zit, in de tekening van het voorwerp
  const GLOW: Partial<Record<DecorId, [number, number, number]>> = {
    lamp: [85, 110, 150],
    wandlamp: [60, 80, 110],
    ijslamp: [100, 74, 130],
    lantaarn: [60, 110, 110],
  };
  const glow = $derived(GLOW[item]);
  const uid = $props.id();
</script>

{#if glow && on}
  <defs>
    <radialGradient id="glow-{uid}">
      <stop offset="0" stop-color="#FFF3B0" stop-opacity=".95" />
      <stop offset=".45" stop-color="#FFE38A" stop-opacity=".45" />
      <stop offset="1" stop-color="#FFE38A" stop-opacity="0" />
    </radialGradient>
  </defs>
  <circle cx={glow[0]} cy={glow[1]} r={glow[2]} fill="url(#glow-{uid})" class="glow" pointer-events="none" />
{:else if item === 'piano' && n}
  {#key n}
    <g pointer-events="none">
      {#each [0, 1, 2, 3] as i (i)}
        <g class="note" style="--dx:{(i % 2 ? 1 : -1) * (30 + i * 14)}px; animation-delay:{i * 0.18}s">
          <g transform="translate({150 + i * 30} 40)">
            {#if i % 2}
              <path d="M0 0 V-40 L24 -48 V-8" fill="none" stroke="#3D5A80" stroke-width="5" stroke-linecap="round" />
              <ellipse cx="-6" cy="0" rx="10" ry="7" fill="#3D5A80" />
              <ellipse cx="18" cy="-8" rx="10" ry="7" fill="#3D5A80" />
            {:else}
              <path d="M0 0 V-42 Q12 -36 16 -26" fill="none" stroke="#E07A5F" stroke-width="5" stroke-linecap="round" />
              <ellipse cx="-6" cy="0" rx="10" ry="7" fill="#E07A5F" />
            {/if}
          </g>
        </g>
      {/each}
    </g>
  {/key}
{:else if item === 'fontein' && n}
  {#key n}
    <g pointer-events="none" class="spray">
      <g fill="none" stroke="#9BCAD8" stroke-width="7" stroke-linecap="round">
        <path d="M180 30 Q180 -120 180 -150" class="jet" />
        <path d="M180 0 Q110 -100 60 60" class="jet" style="animation-delay:.1s" />
        <path d="M180 0 Q250 -100 300 60" class="jet" style="animation-delay:.1s" />
      </g>
      {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
        <circle cx={60 + i * 22} cy={-60 - (i % 3) * 40} r="7" fill="#CDEBF2" stroke="#6FA6BB" stroke-width="2" class="drop" style="animation-delay:{0.2 + (i % 4) * 0.12}s" />
      {/each}
    </g>
  {/key}
{:else if item === 'aquarium' && n}
  {#key n}
    <g pointer-events="none">
      {#each Array.from({ length: 9 }, (_, i) => i) as i (i)}
        <circle cx={70 + ((i * 37) % 200)} cy="190" r={5 + (i % 3) * 3} fill="#EAF7FB" stroke="#6FA6BB" stroke-width="2" class="bubble" style="animation-delay:{i * 0.12}s" />
      {/each}
    </g>
  {/key}
{/if}

<style>
  .glow {
    animation: on 0.25s ease-out;
  }
  @keyframes on {
    from {
      opacity: 0;
    }
  }
  .note {
    opacity: 0;
    animation: float 1.6s ease-out forwards;
  }
  @keyframes float {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    15% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), -150px) rotate(15deg);
    }
  }
  .jet {
    stroke-dasharray: 400;
    stroke-dashoffset: 400;
    animation: jet 1.6s ease-out forwards;
  }
  @keyframes jet {
    30% {
      stroke-dashoffset: 0;
      opacity: 1;
    }
    100% {
      stroke-dashoffset: 0;
      opacity: 0;
    }
  }
  .drop {
    opacity: 0;
    animation: drop 1.2s ease-in forwards;
  }
  @keyframes drop {
    10% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(220px);
    }
  }
  .bubble {
    opacity: 0;
    animation: rise 1.6s ease-out forwards;
  }
  @keyframes rise {
    15% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(-150px);
    }
  }
</style>
