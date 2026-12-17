<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Kalfje met vlekken. viewBox 0 0 200 240
  const skin = '#F6EFE4', shade = '#E3D8C8', spot = '#8C5A3C', line = '#7A5A44', muzzle = '#F2B8B5';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><path d="M148 194 C 166 188 172 172 168 160" fill="none" stroke={line} stroke-width="4" stroke-linecap="round" /><path d="M168 160 c -6 -4 -4 -14 2 -16 c 6 2 8 10 -2 16 z" fill={spot} {...L} /></g>
<path d="M46 228 C 36 184 62 146 100 144 C 138 146 164 184 154 228 Z" fill={skin} {...L} />
<path d="M120 160 C 140 162 150 180 146 196 C 132 198 118 186 120 160 Z" fill={spot} opacity=".9" />
<path d="M56 200 C 62 188 76 190 78 204 C 72 212 58 212 56 200 Z" fill={spot} opacity=".9" />
<path d="M144 172 C 154 192 156 212 150 226 L 140 226 C 144 208 142 190 134 178 Z" fill={shade} />
{#each [70, 112] as x (x)}
  <rect x={x} y="196" width="18" height="34" rx="7" fill={skin} {...L} />
  <path d="M{x} 220 h18 v6 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#5B4636" />
{/each}
<g class="ear ear-l"><ellipse cx="46" cy="90" rx="24" ry="11" fill={skin} transform="rotate(-22 46 90)" {...L} /><ellipse cx="46" cy="90" rx="14" ry="5" fill={muzzle} transform="rotate(-22 46 90)" /></g>
<g class="ear ear-r"><ellipse cx="154" cy="90" rx="24" ry="11" fill={skin} transform="rotate(22 154 90)" {...L} /><ellipse cx="154" cy="90" rx="14" ry="5" fill={muzzle} transform="rotate(22 154 90)" /></g>
<path d="M76 66 c -4 -10 -2 -18 4 -20 c 4 4 6 12 4 20 Z M124 66 c 4 -10 2 -18 -4 -20 c -4 4 -6 12 -4 20 Z" fill="#E9DCC5" {...L} />
<ellipse cx="100" cy="102" rx="50" ry="46" fill={skin} {...L} />
<path d="M110 58 C 130 58 146 70 148 90 C 138 96 122 92 114 80 C 108 72 106 64 110 58 Z" fill={spot} />
<Eyes xs={[80, 120]} y={98} r={6.5} {happy} />
<ellipse cx="100" cy="132" rx="34" ry="22" fill={muzzle} {...L} />
<ellipse cx="88" cy="130" rx="4" ry="5.5" fill={line} />
<ellipse cx="112" cy="130" rx="4" ry="5.5" fill={line} />
<path d="M92 144 q8 5 16 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
