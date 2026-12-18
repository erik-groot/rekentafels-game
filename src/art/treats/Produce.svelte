<svelte:options namespace="svg" />

<script lang="ts">
  // Van de boerderij (en uit de zandbak), 100 × 100.
  import type { Produce } from '../../lib/village';

  let { what }: { what: Produce } = $props();
</script>

<g stroke="#5B4636" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  {#if what === 'appel'}
    <path d="M50 30 C34 18 12 26 14 52 C16 76 34 92 50 84 C66 92 84 76 86 52 C88 26 66 18 50 30 Z" fill="#E0475A" />
    <path d="M50 30 Q50 18 56 10" fill="none" />
    <path d="M54 20 Q66 8 78 16 Q68 28 54 20 Z" fill="#81B29A" stroke-width="3" />
    <ellipse cx="32" cy="44" rx="6" ry="10" fill="#fff" opacity=".45" stroke="none" />
  {:else if what === 'wortel'}
    <path d="M30 26 Q48 20 60 30 L54 92 Q50 96 46 92 Z" fill="#F08A3C" transform="rotate(-20 50 60)" />
    <path d="M42 22 Q34 6 26 4 M48 22 Q48 4 54 0 M54 24 Q64 8 74 8" fill="none" stroke="#4F7A48" stroke-width="5" transform="rotate(-20 50 60)" />
    <path d="M40 46 L48 46 M44 62 L52 62 M46 76 L52 76" fill="none" stroke="#B85E1E" stroke-width="3" transform="rotate(-20 50 60)" />
  {:else if what === 'ei'}
    <path d="M50 10 C26 10 16 46 18 64 C20 84 34 94 50 94 C66 94 80 84 82 64 C84 46 74 10 50 10 Z" fill="#FBF3E2" />
    <ellipse cx="38" cy="40" rx="6" ry="12" fill="#fff" stroke="none" />
    <circle cx="62" cy="70" r="3" fill="#D9C3A0" stroke="none" />
    <circle cx="56" cy="80" r="2" fill="#D9C3A0" stroke="none" />
  {:else if what === 'aardbei'}
    <path d="M50 92 C28 78 14 58 18 40 C22 26 38 24 50 30 C62 24 78 26 82 40 C86 58 72 78 50 92 Z" fill="#E0475A" />
    <path d="M30 28 L40 16 L50 26 L60 16 L70 28 Q50 36 30 28 Z" fill="#81B29A" stroke-width="3" />
    {#each [[36, 46], [50, 44], [64, 46], [42, 60], [58, 60], [50, 74]] as d, i (i)}
      <ellipse cx={d[0]} cy={d[1]} rx="2" ry="3" fill="#F9E07F" stroke="none" />
    {/each}
  {:else}
    <rect x="46" y="52" width="8" height="46" rx="4" fill="#FFFCF6" />
    <circle cx="50" cy="38" r="30" fill="#F4A6B8" />
    <path d="M50 38 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16 a20 20 0 1 1 -20 -20" fill="none" stroke="#FFFCF6" stroke-width="5" />
  {/if}
</g>
