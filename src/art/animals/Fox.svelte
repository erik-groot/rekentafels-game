<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Vosje met witte bef en pluimstaart met wit puntje. viewBox 0 0 200 240
  const fur = '#E08A4B', shade = '#C46F33', light = '#FBEEDC', line = '#8A4A22', dark = '#5A3A2E', pink = '#EDB3A2';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M128 222 C 176 226 196 190 186 158 C 180 140 168 136 160 146 C 170 170 160 196 124 206 Z" fill={fur} {...L} />
  <path d="M186 158 C 180 140 168 136 160 146 C 166 156 168 166 166 176 C 176 176 184 170 186 158 Z" fill={light} {...L} />
</g>
<path d="M52 228 C 42 184 64 148 100 146 C 136 148 158 184 148 228 Z" fill={fur} {...L} />
<path d="M140 170 C 150 190 152 212 146 226 L 136 226 C 140 208 138 190 130 176 Z" fill={shade} />
<path d="M76 152 C 86 168 92 186 100 214 C 108 186 114 168 124 152 C 116 148 84 148 76 152 Z" fill={light} />
<rect x="78" y="190" width="16" height="38" rx="8" fill={dark} {...L} />
<rect x="106" y="190" width="16" height="38" rx="8" fill={dark} {...L} />
<g class="ear ear-l">
  <path d="M58 92 L 50 34 L 92 70 Z" fill={fur} {...L} />
  <path d="M62 82 L 57 46 L 82 68 Z" fill={light} />
  <path d="M50 34 L 56 52 L 64 46 Z" fill={dark} />
</g>
<g class="ear ear-r">
  <path d="M142 92 L 150 34 L 108 70 Z" fill={fur} {...L} />
  <path d="M138 82 L 143 46 L 118 68 Z" fill={light} />
  <path d="M150 34 L 144 52 L 136 46 Z" fill={dark} />
</g>
<path d="M50 104 C 50 76 72 62 100 62 C 128 62 150 76 150 104 C 150 124 138 138 120 146 L 100 152 L 80 146 C 62 138 50 124 50 104 Z" fill={fur} {...L} />
<path d="M52 110 C 62 122 82 124 100 152 C 118 124 138 122 148 110 C 146 126 132 140 118 146 L 100 152 L 82 146 C 68 140 54 126 52 110 Z" fill={light} />
<Eyes xs={[80, 120]} y={102} r={7} iris="#5A3418" {happy} />
<ellipse cx="100" cy="128" rx="7" ry="5" fill="#3A2A22" />
<path d="M100 133 v4 M100 137 q-4 3 -7 0 M100 137 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="68" cy="118" rx="7" ry="4" fill={pink} opacity=".5" />
<ellipse cx="132" cy="118" rx="7" ry="4" fill={pink} opacity=".5" />
