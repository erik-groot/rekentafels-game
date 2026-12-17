<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Pandaatje met een bamboestengel. viewBox 0 0 200 240
  const white = '#F7F5F0', shade = '#E2DDD3', black = '#3A3533', line = '#2A2523', pink = '#EDB3AE';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<path d="M50 228 C 40 186 62 150 100 148 C 138 150 160 186 150 228 Z" fill={white} {...L} />
<path d="M142 172 C 152 192 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<ellipse cx="68" cy="224" rx="24" ry="12" fill={black} {...L} />
<ellipse cx="132" cy="224" rx="24" ry="12" fill={black} {...L} />
<!-- bamboe -->
<rect x="112" y="128" width="12" height="80" rx="5" fill="#8CBF6A" stroke="#4F7A3A" stroke-width="2.5" />
<path d="M112 152 h12 M112 180 h12" stroke="#4F7A3A" stroke-width="2.5" />
<path d="M124 140 c 12 -8 22 -8 30 -2 c -10 4 -20 6 -30 2 z" fill="#9ED07A" stroke="#4F7A3A" stroke-width="2.5" stroke-linejoin="round" />
<ellipse cx="78" cy="178" rx="13" ry="18" fill={black} {...L} transform="rotate(-20 78 178)" />
<ellipse cx="120" cy="174" rx="13" ry="16" fill={black} {...L} transform="rotate(20 120 174)" />
<g class="ear ear-l"><circle cx="58" cy="70" r="20" fill={black} {...L} /></g>
<g class="ear ear-r"><circle cx="142" cy="70" r="20" fill={black} {...L} /></g>
<path d="M48 108 C 48 78 72 62 100 62 C 128 62 152 78 152 108 C 152 136 128 152 100 152 C 72 152 48 136 48 108 Z" fill={white} {...L} />
<path d="M144 88 C 152 104 152 124 144 136 C 134 148 120 152 108 152 C 128 142 144 122 144 88 Z" fill={shade} opacity=".8" />
<ellipse cx="76" cy="104" rx="15" ry="19" fill={black} transform="rotate(28 76 104)" />
<ellipse cx="124" cy="104" rx="15" ry="19" fill={black} transform="rotate(-28 124 104)" />
<Eyes xs={[78, 122]} y={102} r={6.5} iris="#F7F5F0" {happy} />
<ellipse cx="100" cy="124" rx="8" ry="5.5" fill={black} />
<path d="M100 129 v4 M100 133 q-4 3 -7 0 M100 133 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="62" cy="126" rx="7" ry="4" fill={pink} opacity=".55" />
<ellipse cx="138" cy="126" rx="7" ry="4" fill={pink} opacity=".55" />
