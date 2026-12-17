<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Kuikentje: een pluizig bolletje. viewBox 0 0 200 240
  const skin = '#F7D96B', shade = '#E8C04E', light = '#FBEBA8', line = '#B8902A', beak = '#F29A3E';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g stroke={beak} stroke-width="5" stroke-linecap="round" fill="none">
  <path d="M82 214 V230 M82 230 l-10 3 M82 230 l10 3 M118 214 V230 M118 230 l-10 3 M118 230 l10 3" />
</g>
<ellipse cx="100" cy="166" rx="62" ry="56" fill={skin} {...L} />
<path d="M150 140 C 164 170 156 204 128 218 C 148 196 154 170 150 140 Z" fill={shade} />
<ellipse cx="100" cy="182" rx="34" ry="30" fill={light} />
<g class="wing"><path d="M42 150 C 22 160 22 192 46 200 C 50 184 52 166 42 150 Z" fill={shade} {...L} /></g>
<g class="wing"><path d="M158 150 C 178 160 178 192 154 200 C 150 184 148 166 158 150 Z" fill={shade} {...L} /></g>
<circle cx="100" cy="100" r="48" fill={skin} {...L} />
<path d="M136 74 C 150 96 146 124 124 140 C 138 120 142 98 136 74 Z" fill={shade} opacity=".7" />
<g class="tuft"><path d="M100 54 C 94 40 98 30 104 26 M100 54 C 104 42 112 38 118 38 M100 54 C 96 46 86 42 80 44" fill="none" stroke={line} stroke-width="3.5" stroke-linecap="round" /></g>
<Eyes xs={[82, 118]} y={96} r={6.5} {happy} />
<path d="M90 110 L100 104 L110 110 L100 122 Z" fill={beak} stroke="#B8622A" stroke-width="2.5" stroke-linejoin="round" />
<path d="M90 110 H110" stroke="#B8622A" stroke-width="2" />
<ellipse cx="70" cy="116" rx="8" ry="4.5" fill="#F29A7E" opacity=".45" />
<ellipse cx="130" cy="116" rx="8" ry="4.5" fill="#F29A7E" opacity=".45" />
