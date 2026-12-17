<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Krabpaal, 260 × 460 -->
<g stroke="#7A5250" stroke-width="4" stroke-linejoin="round">
  <rect x="8" y="420" width="244" height="38" rx="12" fill="#C69C99" />
  <rect x="108" y="96" width="44" height="330" fill="#D8C29C" stroke="#8C7350" />
  <rect x="34" y="248" width="192" height="30" rx="12" fill="#C69C99" />
  <path d="M18 96 Q18 40 130 40 Q242 40 242 96 Z" fill="#B88683" />
  <rect x="14" y="86" width="232" height="34" rx="14" fill="#C69C99" />
</g>
<g stroke="#B49C74" stroke-width="3">
  {#each Array.from({ length: 21 }, (_, i) => 128 + i * 14) as y (y)}<path d="M110 {y} h40" />{/each}
</g>
<path d="M60 70 Q130 52 200 70" stroke="#D9B5B2" stroke-width="8" stroke-linecap="round" fill="none" />
<path d="M214 278 V 336" stroke="#8C7350" stroke-width="3" />
<circle cx="214" cy="346" r="14" fill="#E9B949" stroke="#9A7424" stroke-width="3.5" />
<rect x="8" y="440" width="244" height="16" rx="8" fill="#B0827F" />
