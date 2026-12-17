<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Biggetje met krulstaartje. viewBox 0 0 200 240
  const skin = '#F2B8B5', shade = '#E09A98', light = '#FBE0DE', line = '#B0666A', snout = '#EE9C9C';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail"><path d="M146 196 c 14 -2 22 -12 14 -20 c -8 -6 -16 4 -6 10 c 8 4 18 -2 22 -10" fill="none" stroke={line} stroke-width="5" stroke-linecap="round" /></g>
<path d="M48 228 C 38 186 62 148 100 146 C 138 148 162 186 152 228 Z" fill={skin} {...L} />
<path d="M142 170 C 152 190 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<ellipse cx="100" cy="194" rx="28" ry="30" fill={light} />
<rect x="74" y="200" width="18" height="30" rx="8" fill={skin} {...L} />
<rect x="108" y="200" width="18" height="30" rx="8" fill={skin} {...L} />
<path d="M74 222 h18 M83 222 v8 M108 222 h18 M117 222 v8" stroke={line} stroke-width="2.5" />
<g class="ear ear-l flop"><path d="M58 76 C 46 62 44 46 50 34 C 64 42 80 54 84 72 Z" fill={skin} {...L} /><path d="M60 68 C 54 58 54 50 56 44 C 64 50 72 58 74 66 Z" fill={shade} /></g>
<g class="ear ear-r flop"><path d="M142 76 C 154 62 156 46 150 34 C 136 42 120 54 116 72 Z" fill={skin} {...L} /><path d="M140 68 C 146 58 146 50 144 44 C 136 50 128 58 126 66 Z" fill={shade} /></g>
<path d="M50 108 C 50 78 72 64 100 64 C 128 64 150 78 150 108 C 150 136 128 152 100 152 C 72 152 50 136 50 108 Z" fill={skin} {...L} />
<path d="M142 88 C 150 104 150 124 142 136 C 134 146 120 152 108 152 C 128 142 142 122 142 88 Z" fill={shade} opacity=".6" />
<Eyes xs={[78, 122]} y={100} r={6.5} iris="#4A2E2E" {happy} />
<ellipse cx="100" cy="124" rx="20" ry="14" fill={snout} {...L} />
<ellipse cx="93" cy="124" rx="3.5" ry="5" fill={line} />
<ellipse cx="107" cy="124" rx="3.5" ry="5" fill={line} />
<path d="M93 142 q7 5 14 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
<ellipse cx="66" cy="122" rx="8" ry="4.5" fill="#E58A8C" opacity=".45" />
<ellipse cx="134" cy="122" rx="8" ry="4.5" fill="#E58A8C" opacity=".45" />
