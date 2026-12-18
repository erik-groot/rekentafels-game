<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Wolkenbed met regenboogdeken, 420 × 230 (alleen te verdienen) -->
<g stroke="#8FA6BF" stroke-width="4" stroke-linejoin="round">
  <path d="M40 140 a50 50 0 0 1 60 -70 a70 70 0 0 1 130 -24 a60 60 0 0 1 110 30 a46 46 0 0 1 40 64 Z" fill="#FFFFFF" />
  <rect x="20" y="130" width="380" height="70" rx="34" fill="#F4F7FB" />
</g>
{#each ['#F4A6B8', '#F7C59F', '#FBE7A6', '#B9E2C8', '#9CC9E6', '#B5A0D4'] as c, i (i)}
  <rect x={120 + i * 44} y="112" width="46" height="74" rx={i === 0 || i === 5 ? 18 : 4} fill={c} />
{/each}
<rect x="120" y="112" width="266" height="74" rx="18" fill="none" stroke="#8FA6BF" stroke-width="4" />
<ellipse cx="82" cy="126" rx="46" ry="26" fill="#FBEFF6" stroke="#8FA6BF" stroke-width="4" />
<path d="M60 118 q20 -10 44 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" />
<g fill="#B9C7D6">
  <rect x="50" y="196" width="22" height="26" rx="8" />
  <rect x="348" y="196" width="22" height="26" rx="8" />
</g>
<path d="M300 40 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" fill="#FBE7A6" stroke="#C9A227" stroke-width="2" />
<path d="M70 70 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 z" fill="#F4A6B8" />
