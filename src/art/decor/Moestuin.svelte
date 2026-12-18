<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Moestuintje (cadeau Dorpsrand), 420 × 170: een houten bak met groente en aardbeien -->
<rect x="6" y="96" width="408" height="70" rx="8" fill="#B07C48" stroke="#6E4B33" stroke-width="5" />
<path d="M6 120 H414 M6 144 H414" stroke="#8C5F38" stroke-width="4" />
<rect x="16" y="86" width="388" height="20" rx="8" fill="#6E4B33" />
<!-- wortels -->
{#each [50, 92, 134] as x (x)}
  <path d="M{x} 96 l-10 -4 l10 -26 l10 26 z" fill="#E98A3A" stroke="#A55A1E" stroke-width="3" stroke-linejoin="round" />
  <path d="M{x} 70 q-14 -24 -6 -46 M{x} 70 q2 -30 12 -44 M{x} 70 q12 -22 24 -28" stroke="#4F7A48" stroke-width="6" stroke-linecap="round" fill="none" />
{/each}
<!-- sla -->
{#each [200, 250] as x (x)}
  <circle cx={x} cy="78" r="26" fill="#9CC08A" stroke="#4F7A48" stroke-width="4" />
  <path d="M{x - 16} 78 q16 -24 32 0 M{x - 8} 86 q8 -14 16 0" stroke="#4F7A48" stroke-width="3" fill="none" />
{/each}
<!-- aardbeien -->
{#each [[318, 74], [352, 86], [384, 70]] as p, i (i)}
  <path d="M{p[0] - 12} {p[1] - 6} q12 30 24 0 q-12 -8 -24 0 z" fill="#E0475A" stroke="#8C2234" stroke-width="3" stroke-linejoin="round" />
  <path d="M{p[0] - 8} {p[1] - 8} l8 -6 l8 6" stroke="#4F7A48" stroke-width="4" fill="none" stroke-linecap="round" />
  <circle cx={p[0] - 3} cy={p[1] + 2} r="1.8" fill="#FBE7A6" /><circle cx={p[0] + 4} cy={p[1] + 6} r="1.8" fill="#FBE7A6" />
{/each}
<path d="M300 84 q20 -40 60 -44 q30 -2 40 20" stroke="#5F8F57" stroke-width="5" fill="none" stroke-linecap="round" />
