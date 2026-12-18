<svelte:options namespace="svg" />

<script lang="ts">
  const blacks = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 17, 18].map((i) => 26 + 17.4 * (i + 1) - 5);
</script>

<!-- Piano, 400 × 330 -->
<g stroke="#3B2A1E" stroke-width="4" stroke-linejoin="round">
  <rect x="44" y="296" width="22" height="32" rx="4" fill="#4E3A2C" />
  <rect x="334" y="296" width="22" height="32" rx="4" fill="#4E3A2C" />
  <rect x="24" y="30" width="352" height="270" rx="14" fill="#6E4B33" />
  <rect x="44" y="50" width="312" height="90" rx="8" fill="#7E5A42" />
  <rect x="14" y="150" width="372" height="40" rx="8" fill="#5B4636" />
  <rect x="44" y="200" width="312" height="84" rx="8" fill="#7E5A42" />
</g>
<rect x="26" y="152" width="348" height="26" fill="#FFFCF6" />
<g stroke="#C8BCAE" stroke-width="2">
  {#each Array.from({ length: 20 }, (_, i) => i) as i (i)}<path d="M{26 + i * 17.4} 152 V178" />{/each}
</g>
{#each blacks as x (x)}<rect x={x} y="152" width="10" height="15" fill="#3B2A1E" />{/each}
<!-- bladmuziek -->
<g stroke="#8C7B68" stroke-width="2.5">
  <rect x="140" y="64" width="56" height="70" fill="#FFFCF6" transform="rotate(-3 168 99)" />
  <rect x="200" y="64" width="56" height="70" fill="#FFFCF6" transform="rotate(3 228 99)" />
</g>
<g stroke="#5B4636" stroke-width="2" fill="#5B4636">
  <path d="M150 86 H186 M150 98 H186 M150 110 H186 M212 86 H246 M212 98 H246 M212 110 H246" />
  <circle cx="160" cy="98" r="4" /><circle cx="176" cy="86" r="4" /><circle cx="222" cy="110" r="4" /><circle cx="236" cy="92" r="4" />
</g>
<path d="M60 0 L48 30 H72 Z" fill="#81B29A" stroke="#4E7563" stroke-width="3" stroke-linejoin="round" />
<rect x="320" y="6" width="34" height="24" rx="4" fill="#E07A5F" stroke="#9C4D3B" stroke-width="3" />
