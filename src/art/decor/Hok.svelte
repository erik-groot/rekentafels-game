<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Konijnenhok, 440 × 360 -->
<g stroke="#5E3F2A" stroke-width="4" stroke-linejoin="round">
  <rect x="40" y="250" width="22" height="106" rx="5" fill="#6E4B33" />
  <rect x="378" y="250" width="22" height="106" rx="5" fill="#6E4B33" />
  <rect x="30" y="110" width="380" height="160" rx="10" fill="#C9995F" />
  <rect x="54" y="132" width="180" height="116" rx="6" fill="#5B4A3E" />
  <rect x="254" y="132" width="132" height="116" rx="6" fill="#B6865A" />
  <path d="M6 120 L220 18 L434 120 Z" fill="#B5604B" />
  <path d="M362 270 L430 352 H400 L340 270 Z" fill="#B6865A" />
</g>
<g stroke="#D8D0C4" stroke-width="2.5">
  {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}<path d="M{70 + i * 22} 134 V246" />{/each}
  {#each Array.from({ length: 5 }, (_, i) => i) as i (i)}<path d="M56 {152 + i * 22} H232" />{/each}
</g>
<rect x="54" y="132" width="180" height="116" rx="6" fill="none" stroke="#5E3F2A" stroke-width="4" />
<g stroke="#9C6F45" stroke-width="4">
  <path d="M34 160 H54 M34 200 H54 M386 160 H406 M386 200 H406 M258 170 H382 M258 210 H382" />
</g>
<circle cx="370" cy="190" r="7" fill="#E9B949" stroke="#5E3F2A" stroke-width="3" />
<path d="M40 112 L220 30 L400 112" fill="none" stroke="#9C4D3B" stroke-width="10" stroke-linecap="round" opacity=".5" />
<path d="M30 270 H410" stroke="#5E3F2A" stroke-width="4" />
