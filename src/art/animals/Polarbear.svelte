<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // IJsbeertje. viewBox 0 0 200 240
  const fur = '#F4F1EA', shade = '#DCD6C9', line = '#9A9284', nose = '#3A3533', pink = '#EDB3AE';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<path d="M48 228 C 38 184 62 146 100 144 C 138 146 162 184 152 228 Z" fill={fur} {...L} />
<path d="M142 170 C 152 190 154 212 148 226 L 138 226 C 142 208 140 190 132 176 Z" fill={shade} />
<ellipse cx="68" cy="226" rx="24" ry="10" fill={fur} {...L} />
<ellipse cx="132" cy="226" rx="24" ry="10" fill={fur} {...L} />
<path d="M60 226 v-4 M68 225 v-5 M76 226 v-4 M124 226 v-4 M132 225 v-5 M140 226 v-4" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="80" cy="182" rx="12" ry="18" fill={fur} {...L} transform="rotate(-14 80 182)" />
<ellipse cx="120" cy="182" rx="12" ry="18" fill={fur} {...L} transform="rotate(14 120 182)" />
<g class="ear ear-l"><circle cx="62" cy="72" r="16" fill={fur} {...L} /><circle cx="62" cy="74" r="8" fill={shade} /></g>
<g class="ear ear-r"><circle cx="138" cy="72" r="16" fill={fur} {...L} /><circle cx="138" cy="74" r="8" fill={shade} /></g>
<path d="M50 106 C 50 78 72 62 100 62 C 128 62 150 78 150 106 C 150 134 128 150 100 150 C 72 150 50 134 50 106 Z" fill={fur} {...L} />
<path d="M142 86 C 150 102 150 122 142 134 C 134 144 120 150 108 150 C 128 140 142 120 142 86 Z" fill={shade} opacity=".8" />
<ellipse cx="100" cy="124" rx="22" ry="17" fill="#FBF9F4" stroke={line} stroke-width="2" />
<Eyes xs={[80, 120]} y={100} r={6.5} iris="#3A2E26" {happy} />
<ellipse cx="100" cy="116" rx="9" ry="6.5" fill={nose} />
<ellipse cx="97" cy="114" rx="3" ry="1.6" fill="#fff" opacity=".5" />
<path d="M100 122 v5 M100 127 q-5 4 -9 0 M100 127 q5 4 9 0" fill="none" stroke={nose} stroke-width="2" stroke-linecap="round" />
<ellipse cx="66" cy="122" rx="7" ry="4" fill={pink} opacity=".55" />
<ellipse cx="134" cy="122" rx="7" ry="4" fill={pink} opacity=".55" />
