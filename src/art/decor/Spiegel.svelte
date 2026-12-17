<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Grote spiegel, 200 × 260 -->
<ellipse cx="100" cy="130" rx="94" ry="124" fill="#E9B949" stroke="#9A7424" stroke-width="4" />
<ellipse cx="100" cy="130" rx="76" ry="104" fill="#DCEBF0" stroke="#9A7424" stroke-width="4" />
<path d="M60 80 L110 40 M58 120 L130 62" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8" />
{#each Array.from({ length: 10 }, (_, i) => i) as i (i)}
  {@const a = (i / 10) * Math.PI * 2}
  <circle cx={100 + Math.cos(a) * 86} cy={130 + Math.sin(a) * 114} r="5" fill="#FBE7A6" stroke="#9A7424" stroke-width="2" />
{/each}
