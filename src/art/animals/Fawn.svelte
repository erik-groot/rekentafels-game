<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Hertje met witte stipjes. viewBox 0 0 200 240
  const fur = '#C99566', shade = '#AD7A4C', light = '#F4E4CF', line = '#7A5232', spot = '#FAF0E2', pink = '#E8B2A2', hoof = '#5A3E2E';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><ellipse cx="146" cy="206" rx="12" ry="9" fill={light} {...L} /></g>
<path d="M54 228 C 44 182 64 146 100 144 C 136 146 156 182 146 228 Z" fill={fur} {...L} />
<path d="M138 168 C 148 188 150 212 144 226 L 134 226 C 138 208 136 188 128 174 Z" fill={shade} />
{#each [[64, 176], [76, 160], [70, 198], [132, 176], [126, 158], [134, 198]] as p, i (i)}
  <ellipse cx={p[0]} cy={p[1]} rx="5" ry="4" fill={spot} />
{/each}
<ellipse cx="100" cy="192" rx="22" ry="30" fill={light} />
<rect x="80" y="196" width="13" height="34" rx="6" fill={fur} {...L} />
<rect x="107" y="196" width="13" height="34" rx="6" fill={fur} {...L} />
<rect x="80" y="222" width="13" height="9" rx="4" fill={hoof} />
<rect x="107" y="222" width="13" height="9" rx="4" fill={hoof} />
<g class="ear ear-l">
  <ellipse cx="50" cy="78" rx="30" ry="14" fill={fur} {...L} transform="rotate(-28 50 78)" />
  <ellipse cx="52" cy="78" rx="19" ry="7" fill={pink} transform="rotate(-28 52 78)" />
</g>
<g class="ear ear-r">
  <ellipse cx="150" cy="78" rx="30" ry="14" fill={fur} {...L} transform="rotate(28 150 78)" />
  <ellipse cx="148" cy="78" rx="19" ry="7" fill={pink} transform="rotate(28 148 78)" />
</g>
<path d="M62 96 C 62 72 78 60 100 60 C 122 60 138 72 138 96 C 138 122 124 146 100 148 C 76 146 62 122 62 96 Z" fill={fur} {...L} />
<path d="M130 80 C 138 96 134 120 124 134 C 118 142 110 147 104 148 C 120 136 130 112 130 80 Z" fill={shade} opacity=".6" />
<ellipse cx="100" cy="128" rx="19" ry="16" fill={light} />
<ellipse cx="84" cy="72" rx="4" ry="3" fill={spot} />
<ellipse cx="116" cy="72" rx="4" ry="3" fill={spot} />
<Eyes xs={[82, 118]} y={98} r={8} iris="#3E2818" {happy} />
<ellipse cx="100" cy="122" rx="8" ry="5.5" fill="#3A2A22" />
<path d="M100 127 v4 M100 131 q-4 3 -7 0 M100 131 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="72" cy="116" rx="7" ry="4" fill={pink} opacity=".5" />
<ellipse cx="128" cy="116" rx="7" ry="4" fill={pink} opacity=".5" />
