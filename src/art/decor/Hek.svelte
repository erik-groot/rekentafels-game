<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Hekje, 400 × 170 -->
<rect x="0" y="66" width="400" height="18" rx="5" fill="#E9DCC5" stroke="#8C7B68" stroke-width="4" />
<rect x="0" y="122" width="400" height="18" rx="5" fill="#E9DCC5" stroke="#8C7B68" stroke-width="4" />
{#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
  <path d="M{12 + i * 48} 170 V34 L{32 + i * 48} 10 L{52 + i * 48} 34 V170 Z" fill="#FFFCF6" stroke="#8C7B68" stroke-width="4" stroke-linejoin="round" />
{/each}
<path d="M110 66 q-8 -24 10 -30 M290 122 q10 -22 -6 -34" stroke="#6E9A5B" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="120" cy="34" r="9" fill="#E07A5F" /><circle cx="284" cy="88" r="9" fill="#F2CC8F" />
