<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Eendje, kijkt naar links. viewBox 0 0 200 240
  const fur = '#F4D45E', shade = '#E0B53A', light = '#FBE9A4', line = '#B08422', beak = '#E8903E', beakLine = '#A85E24';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<path d="M92 212 v12 M118 212 v12" stroke={beak} stroke-width="5" stroke-linecap="round" />
<path d="M92 222 L76 232 L104 232 Z" fill={beak} stroke={beakLine} stroke-width="2.5" stroke-linejoin="round" />
<path d="M118 222 L106 232 L132 232 Z" fill={beak} stroke={beakLine} stroke-width="2.5" stroke-linejoin="round" />
<path d="M156 170 L184 150 L176 186 Z" fill={fur} {...L} />
<ellipse cx="110" cy="182" rx="58" ry="40" fill={fur} {...L} />
<path d="M58 190 C 76 222 144 226 166 194 C 150 216 92 218 58 190 Z" fill={shade} />
<g class="wing">
  <path d="M112 166 C 142 152 170 170 162 194 C 148 204 122 200 110 188 C 104 178 104 170 112 166 Z" fill={shade} {...L} stroke-width="2.5" />
  <path d="M124 178 q14 2 24 10 M122 188 q12 2 20 8" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" opacity=".6" />
</g>
<g class="tuft">
  <path d="M80 76 C 74 62 86 58 88 68 C 90 56 104 60 96 76 Z" fill={fur} {...L} />
</g>
<circle cx="86" cy="112" r="40" fill={fur} {...L} />
<path d="M116 92 C 128 108 126 132 112 144 C 104 150 94 152 86 152 C 108 140 120 120 116 92 Z" fill={shade} opacity=".6" />
<ellipse cx="96" cy="124" rx="16" ry="11" fill={light} opacity=".8" />
<Eyes xs={[70, 100]} y={106} r={5.5} {happy} />
<path d="M38 121 C 42 110 60 110 68 115 C 66 123 50 128 38 121 Z" fill={beak} stroke={beakLine} stroke-width="2.5" stroke-linejoin="round" />
<path d="M40 122 C 50 126 60 125 67 119" fill="none" stroke={beakLine} stroke-width="2" stroke-linecap="round" />
<circle cx="52" cy="115" r="1.6" fill={beakLine} />
