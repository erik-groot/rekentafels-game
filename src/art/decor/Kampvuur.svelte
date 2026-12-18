<svelte:options namespace="svg" />

<script lang="ts">
  const stones: [number, number][] = [[34, 182], [76, 188], [124, 190], [172, 189], [218, 184], [234, 168], [28, 166]];
</script>

<!-- Kampvuur, 260 × 200 -->
<g fill="#F29A5E" stroke="#B8562F" stroke-width="4" stroke-linejoin="round">
  <path d="M130 150 C 70 140 80 90 100 60 C 104 90 118 96 120 80 C 120 50 140 20 150 6 C 150 40 180 60 176 100 C 190 90 192 76 190 64 C 210 100 200 146 130 150 Z" />
</g>
<path d="M130 146 C 100 140 100 110 116 90 C 120 110 132 112 134 96 C 140 110 160 120 150 140 Z" fill="#F2C14E" />
<g stroke="#4E3A2C" stroke-width="4" stroke-linejoin="round">
  <rect x="40" y="140" width="180" height="26" rx="13" fill="#8A6440" transform="rotate(14 130 153)" />
  <rect x="40" y="140" width="180" height="26" rx="13" fill="#7A5A44" transform="rotate(-14 130 153)" />
</g>
<g fill="#B9AFA4" stroke="#8A7F74" stroke-width="3.5">
  {#each stones as s, i (i)}<ellipse cx={s[0]} cy={s[1]} rx="24" ry="14" />{/each}
</g>
