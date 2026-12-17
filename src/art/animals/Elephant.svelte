<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Olifantje met grote flaporen en een slurf omhoog. viewBox 0 0 200 240
  const skin = '#A9B4C2', shade = '#8E9AAA', light = '#D9DFE7', line = '#5F6B7A', pink = '#E9B4BC';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<path d="M50 228 C 40 186 62 150 100 148 C 138 150 160 186 150 228 Z" fill={skin} {...L} />
<path d="M142 172 C 152 192 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<rect x="66" y="196" width="24" height="34" rx="10" fill={skin} {...L} />
<rect x="110" y="196" width="24" height="34" rx="10" fill={skin} {...L} />
<path d="M70 226 h4 M78 227 h4 M114 226 h4 M122 227 h4" stroke={light} stroke-width="3" stroke-linecap="round" />
<g class="ear ear-l flop"><path d="M60 72 C 28 64 10 86 14 116 C 18 140 40 150 62 138 Z" fill={skin} {...L} /><path d="M56 82 C 34 78 24 94 26 114 C 28 130 42 136 56 130 Z" fill={pink} opacity=".7" /></g>
<g class="ear ear-r flop"><path d="M140 72 C 172 64 190 86 186 116 C 182 140 160 150 138 138 Z" fill={skin} {...L} /><path d="M144 82 C 166 78 176 94 174 114 C 172 130 158 136 144 130 Z" fill={pink} opacity=".7" /></g>
<path d="M56 104 C 56 76 76 62 100 62 C 124 62 144 76 144 104 C 144 128 128 144 100 146 C 72 144 56 128 56 104 Z" fill={skin} {...L} />
<path d="M136 86 C 144 100 142 120 132 132 C 126 140 116 145 108 146 C 124 136 136 116 136 86 Z" fill={shade} opacity=".6" />
<g class="tuft"><path d="M90 116 C 88 140 92 160 110 164 C 124 166 132 154 128 144 C 122 150 112 152 106 146 C 102 140 108 126 110 116 Z" fill={skin} {...L} />
<path d="M118 154 c 3 1 6 0 8 -3" stroke={line} stroke-width="2" fill="none" stroke-linecap="round" /></g>
<Eyes xs={[80, 120]} y={100} r={6.5} iris="#3A3A48" {happy} />
<ellipse cx="72" cy="120" rx="7" ry="4" fill={pink} opacity=".6" />
<ellipse cx="128" cy="120" rx="7" ry="4" fill={pink} opacity=".6" />
