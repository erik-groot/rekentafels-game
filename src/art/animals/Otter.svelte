<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Otter die rechtop staat met een schelpje. viewBox 0 0 200 240
  const fur = '#9C6B4A', shade = '#845537', light = '#E8D2B8', line = '#5A3A24', pink = '#E2A99A';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><path d="M126 214 C 160 220 186 210 196 192 C 182 200 160 200 132 198 Z" fill={shade} {...L} /></g>
<path d="M58 228 C 48 178 62 132 100 128 C 138 132 152 178 142 228 Z" fill={fur} {...L} />
<path d="M134 160 C 144 184 146 210 140 226 L 130 226 C 134 206 132 182 124 166 Z" fill={shade} />
<ellipse cx="100" cy="186" rx="28" ry="38" fill={light} />
<ellipse cx="72" cy="229" rx="22" ry="7" fill={shade} {...L} />
<ellipse cx="128" cy="229" rx="22" ry="7" fill={shade} {...L} />
<!-- schelpje in de pootjes -->
<path d="M84 168 C 84 152 116 152 116 168 C 108 174 92 174 84 168 Z" fill="#F4C9D0" stroke="#B37880" stroke-width="2.5" stroke-linejoin="round" />
<path d="M100 158 v12 M92 160 l3 10 M108 160 l-3 10" stroke="#B37880" stroke-width="2" stroke-linecap="round" />
<ellipse cx="80" cy="170" rx="9" ry="11" fill={fur} {...L} />
<ellipse cx="120" cy="170" rx="9" ry="11" fill={fur} {...L} />
<g class="ear ear-l"><circle cx="64" cy="76" r="11" fill={fur} {...L} /><circle cx="64" cy="78" r="5" fill={pink} /></g>
<g class="ear ear-r"><circle cx="136" cy="76" r="11" fill={fur} {...L} /><circle cx="136" cy="78" r="5" fill={pink} /></g>
<path d="M56 104 C 56 78 76 64 100 64 C 124 64 144 78 144 104 C 144 128 126 142 100 142 C 74 142 56 128 56 104 Z" fill={fur} {...L} />
<path d="M136 86 C 144 100 142 120 134 130 C 126 138 114 142 106 142 C 124 134 136 116 136 86 Z" fill={shade} opacity=".6" />
<path d="M64 110 C 70 100 86 98 100 106 C 114 98 130 100 136 110 C 134 130 118 141 100 141 C 82 141 66 130 64 110 Z" fill={light} />
<Eyes xs={[80, 120]} y={98} r={6.5} iris="#2E1E14" {happy} />
<ellipse cx="100" cy="114" rx="9" ry="6" fill="#3A2A22" />
<path d="M100 120 v4 M100 124 q-4 3 -7 0 M100 124 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<path d="M78 118 l-18 -4 M78 124 l-18 2 M122 118 l18 -4 M122 124 l18 2" stroke={line} stroke-width="1.8" stroke-linecap="round" opacity=".7" />
