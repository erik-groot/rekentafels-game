<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  const fur = '#FFFFFF';
  const inner = '#FFC2CF';
  const S = { stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round' } as const;
</script>

<!-- Konijntje. viewBox 0 0 200 220, voetjes op y≈215 -->
<circle cx="150" cy="186" r="14" fill={fur} {...S} />
<ellipse cx="100" cy="180" rx="48" ry="34" fill={fur} {...S} />
<ellipse cx="100" cy="190" rx="26" ry="19" fill="#FFF1EA" />
<ellipse cx="74" cy="208" rx="18" ry="9" fill={fur} {...S} />
<ellipse cx="126" cy="208" rx="18" ry="9" fill={fur} {...S} />

<g class="ear ear-l">
  <ellipse cx="74" cy="54" rx="18" ry="44" fill={fur} {...S} transform="rotate(-10 74 54)" />
  <ellipse cx="74" cy="58" rx="8" ry="30" fill={inner} transform="rotate(-10 74 58)" />
</g>
<g class="ear ear-r">
  <ellipse cx="128" cy="54" rx="18" ry="44" fill={fur} {...S} transform="rotate(16 128 54)" />
  <ellipse cx="128" cy="58" rx="8" ry="30" fill={inner} transform="rotate(16 128 58)" />
</g>

<ellipse cx="100" cy="124" rx="64" ry="54" fill={fur} {...S} />
<ellipse cx="62" cy="144" rx="11" ry="6.5" fill="var(--pink)" opacity=".85" />
<ellipse cx="138" cy="144" rx="11" ry="6.5" fill="var(--pink)" opacity=".85" />
<Eyes lx={78} rx={122} y={124} {happy} />
<path d="M94.5 137.5 Q100 133 105.5 137.5 Q100 144 94.5 137.5 Z" fill="var(--pink-deep)" stroke="var(--pink-deep)" stroke-width="2" stroke-linejoin="round" />
<path d="M100 142 Q100 148 94 149 M100 142 Q100 148 106 149" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
