<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Draakje met vleugeltjes en hoorntjes. viewBox 0 0 200 240
  const scale = '#8CCB9B', shade = '#6FAF80', belly = '#F3E6B5', line = '#3F7A55', wing = '#F4A7A0', horn = '#F2DDA0', pink = '#F1A5A0';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M130 214 C 166 222 188 206 188 184 C 178 196 160 202 134 200 Z" fill={scale} {...L} />
  <path d="M184 186 L 196 172 L 194 192 Z" fill={wing} {...L} />
</g>
<g class="wing"><path d="M58 160 C 30 140 16 116 22 98 C 34 110 44 112 52 110 C 46 124 50 140 64 150 Z" fill={wing} {...L} /></g>
<g class="wing"><path d="M142 160 C 170 140 184 116 178 98 C 166 110 156 112 148 110 C 154 124 150 140 136 150 Z" fill={wing} {...L} /></g>
<path d="M50 228 C 40 186 62 150 100 148 C 138 150 160 186 150 228 Z" fill={scale} {...L} />
<path d="M142 172 C 152 192 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<path d="M76 168 C 76 156 124 156 124 168 C 128 196 120 222 100 222 C 80 222 72 196 76 168 Z" fill={belly} {...L} />
<path d="M80 180 h40 M78 194 h44 M80 208 h40" stroke="#D8C68A" stroke-width="2.5" stroke-linecap="round" />
<ellipse cx="68" cy="228" rx="22" ry="7" fill={scale} {...L} />
<ellipse cx="132" cy="228" rx="22" ry="7" fill={scale} {...L} />
<g class="ear ear-l"><path d="M70 74 C 62 60 62 46 70 36 C 76 48 82 58 86 68 Z" fill={horn} {...L} /></g>
<g class="ear ear-r"><path d="M130 74 C 138 60 138 46 130 36 C 124 48 118 58 114 68 Z" fill={horn} {...L} /></g>
<path d="M52 106 C 52 78 74 64 100 64 C 126 64 148 78 148 106 C 148 134 126 150 100 150 C 74 150 52 134 52 106 Z" fill={scale} {...L} />
<path d="M140 88 C 148 104 148 122 140 134 C 132 144 120 150 108 150 C 126 140 140 120 140 88 Z" fill={shade} opacity=".7" />
<path d="M92 64 L 100 52 L 108 64 Z" fill={wing} {...L} />
<ellipse cx="100" cy="128" rx="22" ry="14" fill="#A6D9B2" />
<Eyes xs={[78, 122]} y={100} r={8} iris="#C97F22" {happy} />
<ellipse cx="92" cy="124" rx="2.5" ry="2" fill={line} />
<ellipse cx="108" cy="124" rx="2.5" ry="2" fill={line} />
<path d="M90 134 q10 7 20 0" fill="none" stroke={line} stroke-width="2.4" stroke-linecap="round" />
<ellipse cx="66" cy="122" rx="7" ry="4" fill={pink} opacity=".55" />
<ellipse cx="134" cy="122" rx="7" ry="4" fill={pink} opacity=".55" />
