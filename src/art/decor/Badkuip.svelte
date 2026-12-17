<svelte:options namespace="svg" />

<script lang="ts">
  const bubbles = [[70, 70, 22], [110, 54, 28], [160, 64, 24], [210, 48, 30], [262, 60, 26], [310, 52, 24], [350, 70, 20], [140, 30, 16], [240, 22, 14], [330, 30, 12]];
</script>

<!-- Badkuip met bubbels, 420 × 260 -->
<g stroke-linejoin="round" stroke-width="4">
  <path d="M70 230 l-14 24 h34 l-6 -24 Z M350 230 l14 24 h-34 l6 -24 Z" fill="#E9B949" stroke="#9A7424" />
  {#each bubbles as b, i (i)}<circle cx={b[0]} cy={b[1]} r={b[2]} fill="#F6FBFD" stroke="#A9CFDC" stroke-width="3" />{/each}
  <path d="M20 96 H400 C 400 196 340 236 210 236 C 80 236 20 196 20 96 Z" fill="#FFFCF6" stroke="#8C9AA0" />
  <rect x="8" y="80" width="404" height="26" rx="13" fill="#F4F1EA" stroke="#8C9AA0" />
</g>
<path d="M60 130 C 70 180 120 206 180 212" stroke="#E3EBEE" stroke-width="10" fill="none" stroke-linecap="round" />
<g transform="translate(300 40)" stroke="#B8862A" stroke-width="3" stroke-linejoin="round">
  <path d="M-26 10 C -30 -8 -10 -14 4 -6 C 6 -22 30 -24 30 -6 C 30 8 20 14 6 16 C -10 20 -24 20 -26 10 Z" fill="#F7C548" />
  <path d="M30 -10 l12 2 -10 6 z" fill="#E98A3A" stroke="#B05A1A" />
</g>
<circle cx="320" cy="31" r="3" fill="#3B2A1E" />
