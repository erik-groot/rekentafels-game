<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Geitje met hoorntjes en sikje. viewBox 0 0 200 240
  const skin = '#EEE8DF', shade = '#D8CFC2', light = '#FBF8F3', line = '#8C7B68', horn = '#C9B79C';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><path d="M146 180 C 156 170 160 160 156 150 C 150 156 146 166 142 174 Z" fill={skin} {...L} /></g>
{#each [72, 112] as x (x)}
  <rect x={x} y="190" width="16" height="40" rx="6" fill={skin} {...L} />
  <path d="M{x} 220 h16 v6 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" fill="#5B4636" />
{/each}
<path d="M52 214 C 44 178 66 148 100 146 C 134 148 156 178 148 214 C 132 222 68 222 52 214 Z" fill={skin} {...L} />
<path d="M138 166 C 150 184 150 202 144 214 L 134 216 C 140 200 138 182 128 170 Z" fill={shade} />
<path d="M78 62 C 72 42 78 26 92 20 C 86 34 86 48 90 60 Z M122 62 C 128 42 122 26 108 20 C 114 34 114 48 110 60 Z" fill={horn} {...L} />
<g class="ear ear-l flop"><path d="M60 86 C 40 88 28 100 26 110 C 42 112 56 104 66 96 Z" fill={skin} {...L} /><path d="M56 92 C 44 96 38 102 36 106 C 46 106 54 102 60 98 Z" fill="#F2C6C0" /></g>
<g class="ear ear-r flop"><path d="M140 86 C 160 88 172 100 174 110 C 158 112 144 104 134 96 Z" fill={skin} {...L} /><path d="M144 92 C 156 96 162 102 164 106 C 154 106 146 102 140 98 Z" fill="#F2C6C0" /></g>
<path d="M62 96 C 62 70 80 56 100 56 C 120 56 138 70 138 96 C 138 122 124 146 100 148 C 76 146 62 122 62 96 Z" fill={skin} {...L} />
<g class="tuft"><path d="M90 150 C 92 166 98 174 100 176 C 102 174 108 166 110 150 Z" fill={shade} {...L} /></g>
<Eyes xs={[82, 118]} y={96} r={6.5} iris="#D9A441" {happy} />
<ellipse cx="100" cy="128" rx="22" ry="14" fill={light} {...L} />
<path d="M94 124 l6 4 6 -4" fill="none" stroke={line} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
<path d="M100 128 v6 M93 137 q7 4 14 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
<ellipse cx="70" cy="116" rx="7" ry="4" fill="#F2A8A0" opacity=".45" />
<ellipse cx="130" cy="116" rx="7" ry="4" fill="#F2A8A0" opacity=".45" />
