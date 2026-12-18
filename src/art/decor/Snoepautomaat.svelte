<svelte:options namespace="svg" />

<script lang="ts">
  const cs = ['#E07A5F', '#F2CC8F', '#81B29A', '#7FA6B8', '#B5A0D4', '#F4A6B8'];
  const gums: [number, number, string][] = [];
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 6; col++) {
      const x = 32 + col * 22 + (row % 2) * 11;
      const y = 152 - row * 21;
      if (Math.hypot(x - 80, y - 96) < 58) gums.push([x, y, cs[(row * 7 + col * 3) % cs.length]]);
    }
</script>

<!-- Kauwgomballen, 160 × 330 -->
<rect x="56" y="204" width="48" height="96" rx="6" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" />
<ellipse cx="80" cy="318" rx="62" ry="12" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" />
<rect x="44" y="296" width="72" height="24" rx="6" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" />
<path d="M30 168 H130 L120 214 H40 Z" fill="#E07A5F" stroke="#8E2F3F" stroke-width="4" stroke-linejoin="round" />
<circle cx="80" cy="190" r="12" fill="#C8BCAE" stroke="#5B4636" stroke-width="3" />
<path d="M74 190 H86" stroke="#5B4636" stroke-width="3" />
<circle cx="80" cy="96" r="72" fill="#E7F3F6" stroke="#7FA6B8" stroke-width="5" />
<g stroke="#5B4636" stroke-width="2">
  {#each gums as g, i (i)}<circle cx={g[0]} cy={g[1]} r="12" fill={g[2]} />{/each}
</g>
<path d="M40 66 Q50 40 76 32" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8" />
<rect x="62" y="16" width="36" height="14" rx="6" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" />
<circle cx="80" cy="12" r="9" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" />
