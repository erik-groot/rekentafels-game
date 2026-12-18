<svelte:options namespace="svg" />

<script lang="ts">
  const bars = Array.from({ length: 7 }, (_, i) => {
    const x = 50 + i * 20;
    return { x, top: 140 - 100 * Math.sqrt(Math.max(0, 1 - ((x - 110) / 80) ** 2)) };
  });
</script>

<!-- Vogelkooi, 220 × 420 -->
<ellipse cx="110" cy="408" rx="74" ry="11" fill="#5C4A3D" />
<rect x="102" y="262" width="16" height="146" rx="5" fill="#A9774F" stroke="#6E4B33" stroke-width="3.5" />
<circle cx="110" cy="28" r="12" fill="none" stroke="#C9A24A" stroke-width="5" />
<path d="M30 252 V140 Q30 40 110 40 Q190 40 190 140 V252 Z" fill="#FFFCF6" fill-opacity=".35" stroke="#C9A24A" stroke-width="5" stroke-linejoin="round" />
<g stroke="#C9A24A" stroke-width="3">
  {#each bars as b (b.x)}<path d="M{b.x} {b.top} V250" />{/each}
</g>
<path d="M58 190 H162" stroke="#8A6440" stroke-width="7" stroke-linecap="round" />
<!-- vogeltje -->
<g stroke="#A88544" stroke-width="3" stroke-linejoin="round">
  <path d="M86 176 L60 196 L84 186 Z" fill="#E9B949" />
  <ellipse cx="104" cy="170" rx="26" ry="20" fill="#F2CC8F" />
  <circle cx="124" cy="148" r="15" fill="#F2CC8F" />
  <path d="M92 166 Q104 182 118 168" fill="#E9B949" />
</g>
<path d="M137 146 l12 4 -12 4 z" fill="#E07A5F" />
<circle cx="128" cy="145" r="3" fill="#3B2A1E" />
<path d="M100 190 v6 M110 190 v6" stroke="#E07A5F" stroke-width="3" stroke-linecap="round" />
<rect x="22" y="244" width="176" height="22" rx="7" fill="#E9B949" stroke="#A88544" stroke-width="4" />
