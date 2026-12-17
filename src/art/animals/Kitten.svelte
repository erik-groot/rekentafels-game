<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Rood gestreept katje. viewBox 0 0 200 240, voetjes op y≈232
  const fur = '#EBA468', shade = '#D4894C', light = '#FBE9D6', line = '#9C5628', pink = '#E59C98';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M136 222 C 178 226 190 184 172 158 C 166 150 156 152 160 162" fill="none" stroke={line} stroke-width="18" stroke-linecap="round" />
  <path d="M136 222 C 178 226 190 184 172 158 C 166 150 156 152 160 162" fill="none" stroke={fur} stroke-width="12" stroke-linecap="round" />
  <path d="M176 196 l8 -2 M179 176 l8 2 M170 160 l6 -4" stroke={shade} stroke-width="4" stroke-linecap="round" />
</g>
<ellipse cx="70" cy="206" rx="26" ry="25" fill={fur} {...L} />
<ellipse cx="130" cy="206" rx="26" ry="25" fill={fur} {...L} />
<path d="M66 226 C 58 186 70 146 100 140 C 130 146 142 186 134 226 Z" fill={fur} {...L} />
<path d="M124 160 C 134 182 136 206 132 224 L 122 224 C 126 200 124 180 116 164 Z" fill={shade} />
<path d="M84 150 C 92 166 108 166 116 150 C 120 176 112 198 100 202 C 88 198 80 176 84 150 Z" fill={light} />
<path d="M66 170 q8 4 13 -1 M64 186 q8 4 14 -1 M136 170 q-8 4 -13 -1 M136 186 q-8 4 -14 -1" fill="none" stroke={shade} stroke-width="4" stroke-linecap="round" />
<ellipse cx="58" cy="228" rx="15" ry="6" fill={light} {...L} />
<ellipse cx="142" cy="228" rx="15" ry="6" fill={light} {...L} />
<rect x="82" y="180" width="16" height="48" rx="8" fill={fur} {...L} />
<rect x="102" y="180" width="16" height="48" rx="8" fill={fur} {...L} />
<ellipse cx="90" cy="228" rx="10" ry="5.5" fill={light} {...L} />
<ellipse cx="110" cy="228" rx="10" ry="5.5" fill={light} {...L} />

<g class="ear ear-l">
  <path d="M58 88 L61 36 Q63 31 68 34 L96 64 Z" fill={fur} {...L} />
  <path d="M65 78 L66 45 L86 65 Z" fill={pink} />
</g>
<g class="ear ear-r">
  <path d="M142 88 L139 36 Q137 31 132 34 L104 64 Z" fill={fur} {...L} />
  <path d="M135 78 L134 45 L114 65 Z" fill={pink} />
</g>
<path d="M52 104 C 48 72 70 56 100 56 C 130 56 152 72 148 104 C 154 110 150 116 144 116 C 138 134 120 142 100 142 C 80 142 62 134 56 116 C 50 116 46 110 52 104 Z" fill={fur} {...L} />
<path d="M140 80 C 148 92 150 106 144 116 C 138 132 122 140 104 142 C 124 132 136 114 140 80 Z" fill={shade} opacity=".7" />
<g stroke={shade} stroke-width="4" stroke-linecap="round">
  <path d="M100 60 v11 M90 62 l2 9 M110 62 l-2 9" />
  <path d="M55 98 h9 M56 108 l8 -2 M145 98 h-9 M144 108 l-8 -2" />
</g>
<ellipse cx="92" cy="119" rx="10" ry="8" fill={light} />
<ellipse cx="108" cy="119" rx="10" ry="8" fill={light} />
<Eyes xs={[81, 119]} y={98} r={7} iris="#9DB866" slit {happy} />
<path d="M96 110 h8 l-4 5 z" fill={pink} stroke={pink} stroke-width="2" stroke-linejoin="round" />
<path d="M100 115 v3 M100 118 q-4 4 -8 1 M100 118 q4 4 8 1" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<g stroke={line} stroke-width="1.4" stroke-linecap="round" opacity=".55">
  <path d="M80 118 L56 114 M80 123 L58 128 M120 118 L144 114 M120 123 L142 128" />
</g>
