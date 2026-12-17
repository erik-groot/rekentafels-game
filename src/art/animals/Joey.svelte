<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Kangoeroe-jong: rechtop op grote achtervoeten, staart op de grond. viewBox 0 0 200 240
  const fur = '#C9925E', shade = '#AE7746', light = '#F0DCC0', line = '#7A4E2C', pink = '#E2A99A';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M120 184 C 150 196 182 212 198 228 C 184 233 150 232 118 224 Z" fill={fur} {...L} />
  <path d="M150 212 C 170 218 186 224 196 228 C 180 231 160 230 140 226 Z" fill={shade} opacity=".8" />
</g>

<path d="M58 228 C 46 180 64 128 100 124 C 136 128 152 180 140 228 Z" fill={fur} {...L} />
<ellipse cx="128" cy="200" rx="22" ry="28" fill={fur} {...L} />
<path d="M138 182 C 148 196 148 214 140 226 L 130 226 C 138 212 138 196 132 186 Z" fill={shade} />
<ellipse cx="96" cy="186" rx="25" ry="34" fill={light} />
<ellipse cx="64" cy="228" rx="34" ry="8" fill={fur} {...L} />
<ellipse cx="116" cy="229" rx="30" ry="7" fill={shade} {...L} />
<ellipse cx="84" cy="160" rx="8" ry="16" fill={fur} {...L} transform="rotate(16 84 160)" />
<ellipse cx="110" cy="160" rx="8" ry="16" fill={fur} {...L} transform="rotate(-16 110 160)" />

<g class="ear ear-l">
  <ellipse cx="74" cy="32" rx="13" ry="31" fill={fur} {...L} transform="rotate(-14 74 32)" />
  <ellipse cx="74" cy="36" rx="6" ry="21" fill={pink} transform="rotate(-14 74 36)" />
</g>
<g class="ear ear-r">
  <ellipse cx="124" cy="32" rx="13" ry="31" fill={fur} {...L} transform="rotate(14 124 32)" />
  <ellipse cx="124" cy="36" rx="6" ry="21" fill={pink} transform="rotate(14 124 36)" />
</g>

<path d="M62 92 C 60 66 78 54 99 54 C 120 54 138 66 136 92 C 134 118 120 136 99 138 C 78 136 64 118 62 92 Z" fill={fur} {...L} />
<path d="M128 74 C 136 90 134 112 124 126 C 118 134 110 138 102 138 C 120 128 130 108 128 74 Z" fill={shade} opacity=".7" />
<ellipse cx="99" cy="117" rx="20" ry="16" fill={light} />
<Eyes xs={[82, 116]} y={90} r={7} iris="#4A2E1E" {happy} />
<ellipse cx="99" cy="109" rx="8" ry="5.5" fill="#4A3226" />
<ellipse cx="96.5" cy="107.5" rx="2.5" ry="1.5" fill="#fff" opacity=".6" />
<path d="M99 115 v5 M99 120 q-5 4 -9 0 M99 120 q5 4 9 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="70" cy="108" rx="7" ry="4" fill={pink} opacity=".45" />
<ellipse cx="128" cy="108" rx="7" ry="4" fill={pink} opacity=".45" />
