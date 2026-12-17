<svelte:options namespace="svg" />

<script lang="ts">
  // Mandje, in twee lagen: 'back' achter het dier en 'front' ervoor,
  // zodat een diertje er echt in kan zitten. viewBox 0 0 300 160
  let { part }: { part: 'back' | 'front' } = $props();
  const S = { stroke: 'var(--ink)', 'stroke-width': 4.5, 'stroke-linejoin': 'round' } as const;
</script>

{#if part === 'back'}
  <ellipse cx="150" cy="58" rx="132" ry="30" fill="#E9B27A" {...S} />
  <ellipse cx="150" cy="60" rx="112" ry="20" fill="#FFC2CF" />
  <ellipse cx="150" cy="56" rx="90" ry="12" fill="#FFD6DF" />
{:else}
  <path d="M18 60 Q18 150 150 150 Q282 150 282 60 Q216 92 150 92 Q84 92 18 60 Z" fill="#EDB57C" {...S} />
  <g fill="none" stroke="#C98B52" stroke-width="4" stroke-linecap="round">
    <path d="M40 90 Q150 118 260 90" />
    <path d="M58 118 Q150 140 242 118" />
    {#each [60, 95, 130, 165, 200, 235] as x (x)}
      <path d="M{x} {x < 150 ? 84 : 84} q6 18 0 34 q-6 12 0 22" opacity=".8" />
    {/each}
  </g>
  <path d="M18 60 Q84 92 150 92 Q216 92 282 60" fill="none" stroke="#F6CC9C" stroke-width="10" stroke-linecap="round" />
  <path d="M18 60 Q84 92 150 92 Q216 92 282 60" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" />
  <!-- strikje -->
  <g transform="translate(232 104)">
    <path d="M0 0 L-22 -14 Q-28 0 -22 14 Z M0 0 L22 -14 Q28 0 22 14 Z" fill="var(--pink)" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" />
    <circle r="7" fill="var(--pink-deep)" stroke="var(--ink)" stroke-width="3.5" />
  </g>
{/if}
