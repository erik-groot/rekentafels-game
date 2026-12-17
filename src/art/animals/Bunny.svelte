<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Zandkleurig konijntje. viewBox 0 0 200 240
  const fur = '#D9C0A2', shade = '#C1A27F', light = '#F7EDE0', line = '#86664A', pink = '#E6B0A6';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<circle cx="152" cy="212" r="14" fill={light} {...L} />
<path d="M50 228 C 38 176 62 134 102 132 C 142 134 162 176 150 228 Z" fill={fur} {...L} />
<path d="M140 160 C 152 182 154 210 148 226 L 136 226 C 142 204 140 182 130 164 Z" fill={shade} />
<ellipse cx="100" cy="188" rx="27" ry="33" fill={light} />
<ellipse cx="62" cy="228" rx="24" ry="7" fill={light} {...L} />
<ellipse cx="138" cy="228" rx="24" ry="7" fill={light} {...L} />
<rect x="83" y="196" width="15" height="32" rx="7.5" fill={fur} {...L} />
<rect x="102" y="196" width="15" height="32" rx="7.5" fill={fur} {...L} />

<g class="ear ear-l">
  <ellipse cx="80" cy="48" rx="14" ry="40" fill={fur} {...L} transform="rotate(-8 80 48)" />
  <ellipse cx="80" cy="52" rx="6.5" ry="29" fill={pink} transform="rotate(-8 80 52)" />
</g>
<g class="ear ear-r">
  <ellipse cx="121" cy="48" rx="14" ry="40" fill={fur} {...L} transform="rotate(10 121 48)" />
  <ellipse cx="121" cy="52" rx="6.5" ry="29" fill={pink} transform="rotate(10 121 52)" />
</g>
<path d="M58 106 C 58 78 76 66 100 66 C 124 66 142 78 142 106 C 142 132 124 144 100 144 C 76 144 58 132 58 106 Z" fill={fur} {...L} />
<path d="M134 84 C 142 98 142 118 134 130 C 126 140 114 144 104 144 C 122 136 134 116 134 84 Z" fill={shade} opacity=".7" />
<ellipse cx="100" cy="122" rx="15" ry="10" fill={light} />
<Eyes xs={[82, 118]} y={102} r={6.5} iris="#5A3A28" {happy} />
<path d="M96 116 q4 -3 8 0 q-4 5 -8 0 z" fill="#D9878A" stroke="#D9878A" stroke-width="1.5" stroke-linejoin="round" />
<path d="M100 120 v4 M100 124 q-4 3 -7 0 M100 124 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="70" cy="118" rx="7" ry="4" fill={pink} opacity=".35" />
<ellipse cx="130" cy="118" rx="7" ry="4" fill={pink} opacity=".35" />
