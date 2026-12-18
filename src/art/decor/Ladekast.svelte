<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Ladekast, 300 × 260 -->
<!-- lampje erop -->
<path d="M150 58 V30" stroke="#5C4A3D" stroke-width="5" />
<ellipse cx="150" cy="62" rx="26" ry="6" fill="#5C4A3D" />
<path d="M116 34 L184 34 L170 0 L130 0 Z" fill="#B5D6C4" stroke="#4E7563" stroke-width="3.5" stroke-linejoin="round" />
<g stroke="#6E4B33" stroke-width="4" stroke-linejoin="round">
  <rect x="34" y="236" width="20" height="22" rx="4" fill="#6E4B33" />
  <rect x="246" y="236" width="20" height="22" rx="4" fill="#6E4B33" />
  <rect x="14" y="64" width="272" height="176" rx="12" fill="#C9995F" />
  <rect x="6" y="60" width="288" height="16" rx="8" fill="#B6865A" />
  {#each [88, 140, 192] as y (y)}
    <rect x="30" y={y} width="240" height="42" rx="8" fill="#D8B48A" />
  {/each}
</g>
{#each [109, 161, 213] as y (y)}
  <rect x="130" y={y - 5} width="40" height="10" rx="5" fill="#6E4B33" />
{/each}
