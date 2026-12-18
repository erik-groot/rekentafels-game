<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Speelgoedtrein, 400 × 150 -->
<path d="M150 110 H170 M260 110 H280" stroke="#5B4636" stroke-width="6" />
<g stroke="#5B4636" stroke-width="4" stroke-linejoin="round">
  <!-- locomotief -->
  <rect x="80" y="22" width="70" height="90" rx="8" fill="#E07A5F" />
  <rect x="92" y="34" width="46" height="34" rx="6" fill="#CFE3E8" />
  <rect x="72" y="12" width="86" height="16" rx="6" fill="#9C4D3B" />
  <rect x="10" y="62" width="74" height="50" rx="10" fill="#3D5A80" />
  <rect x="24" y="32" width="24" height="32" rx="4" fill="#5B4636" />
  <rect x="18" y="26" width="36" height="12" rx="5" fill="#5B4636" />
  <path d="M10 104 L0 118 H20 Z" fill="#F2C14E" />
  <!-- wagons -->
  <rect x="170" y="56" width="90" height="56" rx="8" fill="#F2C14E" />
  <rect x="280" y="56" width="110" height="56" rx="8" fill="#81B29A" />
</g>
<g stroke="#5B4636" stroke-width="3">
  <rect x="182" y="34" width="24" height="24" rx="3" fill="#7FA6B8" />
  <rect x="210" y="28" width="26" height="30" rx="3" fill="#E07A5F" />
  <circle cx="314" cy="44" r="14" fill="#F4A6B8" />
  <circle cx="350" cy="42" r="16" fill="#B5A0D4" />
</g>
<g fill="#5B4636">
  {#each [36, 70, 124, 194, 238, 306, 366] as x (x)}
    <circle cx={x} cy="122" r="16" />
    <circle cx={x} cy="122" r="6" fill="#F2CC8F" />
  {/each}
</g>
<g fill="#FFFCF6" opacity=".85">
  <circle cx="36" cy="16" r="9" /><circle cx="48" cy="6" r="6" />
</g>
