<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Hamstertje met bolle wangen. viewBox 0 0 200 240
  const skin = '#E9B97A', shade = '#D6A262', light = '#FBF4EA', line = '#A9744A', pink = '#F2B8B5';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<ellipse cx="74" cy="226" rx="20" ry="9" fill={pink} {...L} />
<ellipse cx="126" cy="226" rx="20" ry="9" fill={pink} {...L} />
<path d="M36 170 C 34 120 62 92 100 92 C 138 92 166 120 164 170 C 162 210 136 226 100 226 C 64 226 38 210 36 170 Z" fill={skin} {...L} />
<path d="M150 130 C 166 160 160 200 132 218 C 150 194 156 160 150 130 Z" fill={shade} />
<path d="M62 180 C 62 150 80 134 100 134 C 120 134 138 150 138 180 C 138 206 122 220 100 220 C 78 220 62 206 62 180 Z" fill={light} />
<ellipse cx="84" cy="176" rx="11" ry="8" fill={pink} {...L} />
<ellipse cx="116" cy="176" rx="11" ry="8" fill={pink} {...L} />
<g class="ear ear-l"><circle cx="58" cy="62" r="17" fill={skin} {...L} /><circle cx="58" cy="62" r="9" fill={pink} /></g>
<g class="ear ear-r"><circle cx="142" cy="62" r="17" fill={skin} {...L} /><circle cx="142" cy="62" r="9" fill={pink} /></g>
<path d="M50 104 C 50 72 72 54 100 54 C 128 54 150 72 150 104 C 150 130 130 144 100 144 C 70 144 50 130 50 104 Z" fill={skin} {...L} />
<path d="M84 56 C 92 70 108 70 116 56" fill={light} opacity=".7" />
<path d="M48 110 C 40 130 50 150 72 148 C 86 146 92 136 88 126" fill={skin} {...L} />
<path d="M152 110 C 160 130 150 150 128 148 C 114 146 108 136 112 126" fill={skin} {...L} />
<path d="M82 128 C 82 110 118 110 118 128 C 118 144 82 144 82 128 Z" fill={light} />
<Eyes xs={[80, 120]} y={98} r={6} {happy} />
<path d="M96 116 h8 l-4 5 z" fill="#D9707A" stroke="#A9505A" stroke-width="2" stroke-linejoin="round" />
<path d="M100 121 v5 M93 128 q7 4 14 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
<ellipse cx="66" cy="126" rx="9" ry="5" fill="#F29A8E" opacity=".45" />
<ellipse cx="134" cy="126" rx="9" ry="5" fill="#F29A8E" opacity=".45" />
