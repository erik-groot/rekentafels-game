<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Uiltje met oorpluimpjes. viewBox 0 0 200 240
  const feather = '#B08968', shade = '#94704F', light = '#F1E0C8', disc = '#F7EEDF', line = '#6A4A30', beak = '#F2A541';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<ellipse cx="80" cy="229" rx="14" ry="6" fill={beak} stroke="#C97F22" stroke-width="2.5" />
<ellipse cx="120" cy="229" rx="14" ry="6" fill={beak} stroke="#C97F22" stroke-width="2.5" />
<g class="ear ear-l"><path d="M50 82 L 46 36 L 82 68 Z" fill={feather} {...L} /></g>
<g class="ear ear-r"><path d="M150 82 L 154 36 L 118 68 Z" fill={feather} {...L} /></g>
<path d="M44 140 C 42 86 66 58 100 58 C 134 58 158 86 156 140 C 154 192 132 226 100 226 C 68 226 46 192 44 140 Z" fill={feather} {...L} />
<path d="M70 150 C 70 136 84 130 100 130 C 116 130 130 136 130 150 C 132 190 120 216 100 216 C 80 216 68 190 70 150 Z" fill={light} />
{#each [[86, 154], [104, 154], [94, 172], [112, 172], [86, 190], [104, 190]] as v, i (i)}
  <path d="M{v[0]} {v[1]} l5 6 l5 -6" fill="none" stroke={shade} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
{/each}
<g class="wing"><path d="M48 120 C 34 146 34 180 48 202 C 60 186 64 158 60 130 Z" fill={shade} {...L} /></g>
<g class="wing"><path d="M152 120 C 166 146 166 180 152 202 C 140 186 136 158 140 130 Z" fill={shade} {...L} /></g>
<circle cx="78" cy="100" r="24" fill={disc} {...L} />
<circle cx="122" cy="100" r="24" fill={disc} {...L} />
<Eyes xs={[78, 122]} y={100} r={11} iris="#E8A33A" {happy} />
<path d="M92 112 L 108 112 L 100 128 Z" fill={beak} stroke="#C97F22" stroke-width="2.5" stroke-linejoin="round" />
