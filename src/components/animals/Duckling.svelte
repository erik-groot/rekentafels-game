<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  const fur = '#FFE27A';
  const shade = '#F7C948';
  const beak = '#FFA24C';
  const S = { stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round' } as const;
</script>

<!-- Eendje. viewBox 0 0 200 220 -->
<path d="M78 204 q-14 10 -4 12 h24 q8 -2 -2 -12 z" fill={beak} {...S} />
<path d="M118 204 q-14 10 -4 12 h24 q8 -2 -2 -12 z" fill={beak} {...S} />
<path d="M150 158 L188 138 L176 186 Z" fill={fur} {...S} />
<ellipse cx="106" cy="172" rx="66" ry="40" fill={fur} {...S} />
<g class="wing">
  <path d="M118 158 Q156 152 156 178 Q138 196 114 180 Q108 168 118 158 Z" fill={shade} {...S} stroke-width="3.5" />
</g>

<g class="ear tuft">
  <path d="M86 58 C 78 38, 98 30, 100 46 C 104 34, 120 38, 108 56 Z" fill={fur} {...S} />
</g>
<circle cx="94" cy="106" r="54" fill={fur} {...S} />
<ellipse cx="60" cy="126" rx="10" ry="6" fill="var(--pink-deep)" opacity=".45" />
<ellipse cx="128" cy="126" rx="10" ry="6" fill="var(--pink-deep)" opacity=".45" />
<Eyes lx={74} rx={114} y={104} {happy} />
<path d="M78 124 Q94 110 110 124 Q94 136 78 124 Z" fill={beak} {...S} stroke-width="3.5" />
<path d="M82 124.5 Q94 128 106 124.5" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" />
