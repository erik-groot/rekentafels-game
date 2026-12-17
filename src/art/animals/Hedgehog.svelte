<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Egeltje: stekelig jasje en een zacht snuitje. viewBox 0 0 200 240
  const spine = '#8A6A52', spineD = '#6E523E', face = '#EBD3B5', shade = '#D3B592', line = '#5A4130', pink = '#E6B0A6';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  // stekelrand rond een ovaal
  const spikes = Array.from({ length: 31 }, (_, i) => {
    const t = Math.PI * (0.8 + (i / 30) * 1.4);
    const r = i % 2 ? 1 : 1.13;
    return `${(100 + Math.cos(t) * 80 * r).toFixed(1)},${(160 + Math.sin(t) * 82 * r).toFixed(1)}`;
  });
  const back = `M56 230 L${spikes.join(' L')} L144 230 Z`;
</script>

<path d={back} fill={spine} {...L} />
<path d="M40 120 l10 -8 M60 92 l8 -10 M140 92 l-8 -10 M160 120 l-10 -8 M100 74 v-12 M80 80 l-4 -12 M120 80 l4 -12" stroke={spineD} stroke-width="4" stroke-linecap="round" />
<ellipse cx="100" cy="196" rx="52" ry="34" fill={face} {...L} />
<ellipse cx="68" cy="229" rx="18" ry="6" fill={shade} {...L} />
<ellipse cx="132" cy="229" rx="18" ry="6" fill={shade} {...L} />
<ellipse cx="80" cy="190" rx="8" ry="11" fill={shade} {...L} />
<ellipse cx="120" cy="190" rx="8" ry="11" fill={shade} {...L} />
<g class="ear ear-l"><circle cx="66" cy="104" r="12" fill={face} {...L} /><circle cx="66" cy="106" r="6" fill={pink} /></g>
<g class="ear ear-r"><circle cx="134" cy="104" r="12" fill={face} {...L} /><circle cx="134" cy="106" r="6" fill={pink} /></g>
<path d="M62 132 C 62 108 80 98 100 98 C 120 98 138 108 138 132 C 138 150 122 166 100 166 C 78 166 62 150 62 132 Z" fill={face} {...L} />
<path d="M130 118 C 136 130 134 146 126 154 C 120 160 110 165 104 166 C 120 156 130 140 130 118 Z" fill={shade} opacity=".6" />
<Eyes xs={[84, 116]} y={126} r={6} iris="#3A2A20" {happy} />
<ellipse cx="100" cy="144" rx="7" ry="5" fill="#3A2A20" />
<ellipse cx="98" cy="142.5" rx="2" ry="1.2" fill="#fff" opacity=".6" />
<path d="M100 149 v3 M100 152 q-4 3 -7 0 M100 152 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="74" cy="142" rx="6" ry="3.5" fill={pink} opacity=".5" />
<ellipse cx="126" cy="142" rx="6" ry="3.5" fill={pink} opacity=".5" />
