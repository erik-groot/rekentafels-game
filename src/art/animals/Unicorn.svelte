<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Eenhoorntje met regenboogmanen. viewBox 0 0 200 240
  const coat = '#FBF8F3', shade = '#E8E1D6', line = '#A99A8C', pink = '#F4A7C0', lav = '#C3B1E1', mint = '#A8DCC8', gold = '#F2C14E', goldD = '#C9952A', hoof = '#D8B4E2';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M138 212 C 170 214 190 196 186 170 C 176 186 160 194 140 196 Z" fill={pink} {...L} />
  <path d="M140 204 C 164 204 180 192 184 178 C 172 194 156 198 140 198 Z" fill={lav} />
</g>
<path d="M52 228 C 42 184 64 148 100 146 C 136 148 158 184 148 228 Z" fill={coat} {...L} />
<path d="M140 170 C 150 190 152 212 146 226 L 136 226 C 140 208 138 190 130 176 Z" fill={shade} />
<rect x="78" y="190" width="16" height="40" rx="8" fill={coat} {...L} />
<rect x="106" y="190" width="16" height="40" rx="8" fill={coat} {...L} />
<rect x="78" y="221" width="16" height="10" rx="4" fill={hoof} stroke={line} stroke-width="2.5" />
<rect x="106" y="221" width="16" height="10" rx="4" fill={hoof} stroke={line} stroke-width="2.5" />
<g class="ear ear-l"><path d="M64 80 L 60 44 L 86 66 Z" fill={coat} {...L} /><path d="M67 74 L 65 54 L 79 66 Z" fill={pink} opacity=".7" /></g>
<g class="ear ear-r"><path d="M136 80 L 140 44 L 114 66 Z" fill={coat} {...L} /><path d="M133 74 L 135 54 L 121 66 Z" fill={pink} opacity=".7" /></g>
<path d="M58 102 C 58 76 76 62 100 62 C 124 62 142 76 142 102 C 142 130 126 148 100 148 C 74 148 58 130 58 102 Z" fill={coat} {...L} />
<path d="M134 84 C 142 100 140 122 130 134 C 122 142 112 147 104 148 C 122 138 134 116 134 84 Z" fill={shade} opacity=".8" />
<!-- manen -->
<path d="M82 64 C 70 58 54 66 52 82 C 62 76 70 78 76 84 C 78 74 82 70 90 68 Z" fill={pink} {...L} />
<path d="M118 62 C 132 54 150 62 150 80 C 142 74 134 76 128 82 C 126 72 122 68 112 66 Z" fill={lav} {...L} />
<path d="M90 66 C 94 58 106 56 112 64 C 106 70 96 72 90 66 Z" fill={mint} {...L} />
<!-- hoorn -->
<path d="M92 62 L 100 18 L 108 62 Z" fill={gold} stroke={goldD} stroke-width="3" stroke-linejoin="round" />
<path d="M95 50 L 105 44 M94 38 L 104 32" stroke={goldD} stroke-width="2.5" stroke-linecap="round" />
<ellipse cx="100" cy="126" rx="20" ry="15" fill="#F6EEF0" />
<Eyes xs={[80, 120]} y={100} r={8} iris="#7A5AA0" {happy} />
<ellipse cx="92" cy="124" rx="2.5" ry="3" fill={line} />
<ellipse cx="108" cy="124" rx="2.5" ry="3" fill={line} />
<path d="M94 134 q6 4 12 0" fill="none" stroke={line} stroke-width="2.2" stroke-linecap="round" />
<ellipse cx="70" cy="118" rx="8" ry="4.5" fill={pink} opacity=".5" />
<ellipse cx="130" cy="118" rx="8" ry="4.5" fill={pink} opacity=".5" />
