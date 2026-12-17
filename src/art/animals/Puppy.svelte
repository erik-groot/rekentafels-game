<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Beagle-puppy. viewBox 0 0 200 240
  const fur = '#D9A56E', shade = '#BF8A52', white = '#FFF6EA', brown = '#8A5A3B', line = '#6C4428';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M134 200 C 160 194 168 166 160 144" fill="none" stroke={line} stroke-width="15" stroke-linecap="round" />
  <path d="M134 200 C 160 194 168 166 160 144" fill="none" stroke={fur} stroke-width="9" stroke-linecap="round" />
  <circle cx="160" cy="145" r="6" fill={white} stroke={line} stroke-width="2.5" />
</g>
<ellipse cx="68" cy="207" rx="27" ry="24" fill={fur} {...L} />
<ellipse cx="132" cy="207" rx="27" ry="24" fill={fur} {...L} />
<path d="M62 226 C 54 184 68 142 100 136 C 132 142 146 184 138 226 Z" fill={fur} {...L} />
<path d="M126 156 C 138 180 140 206 136 224 L 124 224 C 128 200 126 178 118 160 Z" fill={shade} />
<path d="M80 144 C 90 168 110 168 120 144 C 126 178 116 206 100 210 C 84 206 74 178 80 144 Z" fill={white} />
<ellipse cx="56" cy="228" rx="16" ry="6" fill={white} {...L} />
<ellipse cx="144" cy="228" rx="16" ry="6" fill={white} {...L} />
<rect x="80" y="178" width="18" height="50" rx="9" fill={white} {...L} />
<rect x="102" y="178" width="18" height="50" rx="9" fill={white} {...L} />
<path d="M66 134 Q100 152 134 134" fill="none" stroke="#B8574A" stroke-width="8" stroke-linecap="round" />
<circle cx="100" cy="148" r="6.5" fill="#E9B949" stroke={line} stroke-width="2.5" />

<path d="M54 96 C 52 66 74 54 100 54 C 126 54 148 66 146 96 C 146 122 128 138 100 138 C 72 138 54 122 54 96 Z" fill={fur} {...L} />
<path d="M93 57 C 96 72 92 88 84 104 L116 104 C 108 88 104 72 107 57 Z" fill={white} />
<ellipse cx="100" cy="116" rx="23" ry="17" fill={white} {...L} />
<g class="ear ear-l flop">
  <path d="M62 66 C 40 72 34 112 42 132 C 50 142 62 136 66 124 C 70 106 72 84 68 68 Z" fill={brown} {...L} />
</g>
<g class="ear ear-r flop">
  <path d="M138 66 C 160 72 166 112 158 132 C 150 142 138 136 134 124 C 130 106 128 84 132 68 Z" fill={brown} {...L} />
</g>
<Eyes xs={[82, 118]} y={92} r={6.5} iris="#7A4A2A" {happy} />
<ellipse cx="100" cy="107" rx="8.5" ry="6" fill="#3A2A22" />
<ellipse cx="97" cy="105" rx="2.5" ry="1.5" fill="#fff" opacity=".6" />
<path d="M100 113 v5 M100 118 q-5 5 -10 1 M100 118 q5 5 10 1" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
{#if happy}<path d="M95 121 q5 9 10 0 z" fill="#E28A8A" stroke={line} stroke-width="1.6" />{/if}
