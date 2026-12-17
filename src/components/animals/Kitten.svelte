<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  const fur = '#FFC88E';
  const stripe = '#F39B52';
  const light = '#FFF6EC';
  const S = { stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round' } as const;
</script>

<!-- Kitten (rood katje). viewBox 0 0 200 220 -->
<g class="tail">
  <path d="M136 200 C 182 204 186 150 166 136" fill="none" stroke="var(--ink)" stroke-width="22" stroke-linecap="round" />
  <path d="M136 200 C 182 204 186 150 166 136" fill="none" stroke={fur} stroke-width="14" stroke-linecap="round" />
  <path d="M176 164 L 186 162 M 178 184 L 170 178" stroke={stripe} stroke-width="5" stroke-linecap="round" />
</g>
<ellipse cx="100" cy="182" rx="46" ry="32" fill={fur} {...S} />
<ellipse cx="100" cy="190" rx="24" ry="18" fill={light} />
<ellipse cx="78" cy="209" rx="15" ry="9" fill={light} {...S} />
<ellipse cx="122" cy="209" rx="15" ry="9" fill={light} {...S} />

<g class="ear ear-l">
  <path d="M44 102 L56 42 L98 72 Z" fill={fur} {...S} />
  <path d="M58 86 L63 58 L84 73 Z" fill="var(--pink)" />
</g>
<g class="ear ear-r">
  <path d="M156 102 L144 42 L102 72 Z" fill={fur} {...S} />
  <path d="M142 86 L137 58 L116 73 Z" fill="var(--pink)" />
</g>

<ellipse cx="100" cy="126" rx="66" ry="52" fill={fur} {...S} />
<g stroke={stripe} stroke-width="5" stroke-linecap="round">
  <path d="M100 78 V90 M88 80 L90 89 M112 80 L110 89" />
  <path d="M36 120 H46 M37 132 L46 130 M164 120 H154 M163 132 L154 130" />
</g>
<ellipse cx="100" cy="147" rx="23" ry="14" fill={light} />
<ellipse cx="60" cy="145" rx="10" ry="6" fill="var(--pink-deep)" opacity=".45" />
<ellipse cx="140" cy="145" rx="10" ry="6" fill="var(--pink-deep)" opacity=".45" />
<Eyes lx={76} rx={124} y={124} {happy} />
<path d="M95 139 L105 139 L100 145 Z" fill="var(--pink-deep)" stroke="var(--pink-deep)" stroke-width="3" stroke-linejoin="round" />
<path d="M100 145 Q100 151 94 152 M100 145 Q100 151 106 152" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
<g stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" opacity=".55">
  <path d="M68 146 L44 142 M68 152 L45 157 M132 146 L156 142 M132 152 L155 157" />
</g>
