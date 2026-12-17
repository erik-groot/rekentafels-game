<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Veulen met manen en lange pootjes. viewBox 0 0 200 240
  const skin = '#C8955E', shade = '#B07E4A', light = '#E2BC8E', mane = '#6E4B33', line = '#7A4F2E';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><path d="M148 168 C 172 170 180 194 170 216 C 166 200 160 190 146 186 Z" fill={mane} {...L} /></g>
{#each [64, 84, 102, 122] as x, i (x)}
  <rect x={x} y="176" width="15" height="54" rx="6" fill={i === 1 || i === 2 ? skin : shade} {...L} />
  <path d="M{x} 220 h15 v6 a4 4 0 0 1 -4 4 h-7 a4 4 0 0 1 -4 -4 z" fill="#4A3426" />
{/each}
<ellipse cx="100" cy="166" rx="54" ry="36" fill={skin} {...L} />
<path d="M140 150 C 154 164 152 186 134 196 C 144 182 146 166 140 150 Z" fill={shade} />
<g class="ear ear-l"><path d="M70 62 L64 26 L90 48 Z" fill={skin} {...L} /><path d="M70 54 L68 36 L82 48 Z" fill={light} /></g>
<g class="ear ear-r"><path d="M130 62 L136 26 L110 48 Z" fill={skin} {...L} /><path d="M130 54 L132 36 L118 48 Z" fill={light} /></g>
<path d="M64 90 C 64 62 80 48 100 48 C 120 48 136 62 136 90 C 136 112 132 128 126 140 C 118 152 82 152 74 140 C 68 128 64 112 64 90 Z" fill={skin} {...L} />
<path d="M96 60 C 92 80 94 100 98 118 L 106 118 C 108 100 108 80 104 60 Z" fill="#FFF7EC" />
<ellipse cx="100" cy="134" rx="28" ry="18" fill={light} {...L} />
<ellipse cx="91" cy="134" rx="3.5" ry="5" fill={line} />
<ellipse cx="109" cy="134" rx="3.5" ry="5" fill={line} />
<g class="tuft"><path d="M80 52 C 84 34 102 28 118 36 C 112 40 108 46 110 56 C 100 48 90 48 80 52 Z" fill={mane} {...L} /></g>
<Eyes xs={[80, 120]} y={92} r={6.5} iris="#5A3A22" {happy} />
<path d="M94 146 q6 4 12 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
