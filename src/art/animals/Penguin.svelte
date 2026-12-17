<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Pinguïnkuiken. viewBox 0 0 200 240
  const body = '#4A5568', shade = '#3A4456', belly = '#F7F5F0', line = '#283240', orange = '#F2A541', orangeD = '#C97F22', pink = '#F1B2B0';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<ellipse cx="76" cy="229" rx="20" ry="7" fill={orange} stroke={orangeD} stroke-width="3" />
<ellipse cx="124" cy="229" rx="20" ry="7" fill={orange} stroke={orangeD} stroke-width="3" />
<path d="M48 160 C 46 100 70 62 100 62 C 130 62 154 100 152 160 C 150 204 128 228 100 228 C 72 228 50 204 48 160 Z" fill={body} {...L} />
<g class="wing"><path d="M52 132 C 34 150 30 178 40 196 C 50 186 56 168 58 150 Z" fill={shade} {...L} /></g>
<g class="wing"><path d="M148 132 C 166 150 170 178 160 196 C 150 186 144 168 142 150 Z" fill={shade} {...L} /></g>
<path d="M70 150 C 70 132 84 124 100 124 C 116 124 130 132 130 150 C 132 192 120 220 100 220 C 80 220 68 192 70 150 Z" fill={belly} />
<path d="M64 106 C 64 86 80 80 92 90 L 100 98 L 108 90 C 120 80 136 86 136 106 C 136 128 120 138 100 138 C 80 138 64 128 64 106 Z" fill={belly} />
<Eyes xs={[84, 116]} y={106} r={7} iris="#2A2A35" {happy} />
<path d="M90 120 L 110 120 L 100 132 Z" fill={orange} stroke={orangeD} stroke-width="2.5" stroke-linejoin="round" />
<ellipse cx="74" cy="124" rx="7" ry="4" fill={pink} opacity=".6" />
<ellipse cx="126" cy="124" rx="7" ry="4" fill={pink} opacity=".6" />
<path d="M86 66 C 92 56 104 54 110 62" fill="none" stroke="#6B7890" stroke-width="5" stroke-linecap="round" opacity=".7" />
