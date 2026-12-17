<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Koalaatje met pluizige oren en een grote neus. viewBox 0 0 200 240
  const fur = '#A9A7A4', shade = '#8E8B87', light = '#ECE8E2', line = '#5E5A56', nose = '#3A3533', pink = '#E2B4AC';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<path d="M50 228 C 40 186 62 150 100 148 C 138 150 160 186 150 228 Z" fill={fur} {...L} />
<path d="M142 172 C 152 192 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<ellipse cx="100" cy="196" rx="28" ry="30" fill={light} />
<ellipse cx="68" cy="228" rx="22" ry="7" fill={fur} {...L} />
<ellipse cx="132" cy="228" rx="22" ry="7" fill={fur} {...L} />
<ellipse cx="80" cy="186" rx="11" ry="15" fill={fur} {...L} transform="rotate(-24 80 186)" />
<ellipse cx="120" cy="186" rx="11" ry="15" fill={fur} {...L} transform="rotate(24 120 186)" />
<path d="M84 196 l-2 5 M89 194 l-1 5 M116 196 l2 5 M111 194 l1 5" stroke={nose} stroke-width="2" stroke-linecap="round" />

<g class="ear ear-l">
  <circle cx="50" cy="76" r="30" fill={fur} {...L} />
  <circle cx="53" cy="79" r="18" fill={light} />
  <path d="M36 70 l-8 -4 M38 82 l-9 1 M42 92 l-6 6 M44 62 l-4 -8" stroke={light} stroke-width="4" stroke-linecap="round" />
</g>
<g class="ear ear-r">
  <circle cx="150" cy="76" r="30" fill={fur} {...L} />
  <circle cx="147" cy="79" r="18" fill={light} />
  <path d="M164 70 l8 -4 M162 82 l9 1 M158 92 l6 6 M156 62 l4 -8" stroke={light} stroke-width="4" stroke-linecap="round" />
</g>

<path d="M48 110 C 48 78 72 62 100 62 C 128 62 152 78 152 110 C 152 140 128 156 100 156 C 72 156 48 140 48 110 Z" fill={fur} {...L} />
<path d="M144 88 C 152 104 152 124 144 138 C 134 150 120 156 106 156 C 128 146 144 124 144 88 Z" fill={shade} opacity=".7" />
<ellipse cx="100" cy="138" rx="24" ry="12" fill={light} opacity=".9" />
<Eyes xs={[74, 126]} y={102} r={6} iris="#3A2A20" {happy} />
<path d="M86 112 C 86 98 92 94 100 94 C 108 94 114 98 114 112 C 114 128 108 136 100 136 C 92 136 86 128 86 112 Z" fill={nose} stroke="#2A2523" stroke-width="2.5" />
<ellipse cx="94" cy="104" rx="3.5" ry="6" fill="#fff" opacity=".35" />
<path d="M94 143 q6 4 12 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
<ellipse cx="66" cy="124" rx="8" ry="4.5" fill={pink} opacity=".45" />
<ellipse cx="134" cy="124" rx="8" ry="4.5" fill={pink} opacity=".45" />
