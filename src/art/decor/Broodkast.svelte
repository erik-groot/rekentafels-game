<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Broodkast, 400 × 330 -->
<g stroke-linejoin="round" stroke-width="4">
  <rect x="10" y="10" width="380" height="316" rx="12" fill="#C9995F" stroke="#6E4B33" />
  <rect x="32" y="36" width="336" height="270" rx="6" fill="#8C6A4E" stroke="#6E4B33" />
  {#each [118, 204, 290] as y (y)}<rect x="24" y={y} width="352" height="16" rx="5" fill="#B6865A" stroke="#6E4B33" />{/each}
</g>
<g stroke="#8A5A2E" stroke-width="4" stroke-linejoin="round">
  {#each [90, 200, 310] as x (x)}
    <ellipse cx={x} cy="94" rx="48" ry="26" fill="#D79A4E" />
    <path d="M{x - 24} 82 l12 -10 M{x - 4} 84 l12 -10 M{x + 16} 86 l12 -10" stroke="#F2CC8F" stroke-width="4" stroke-linecap="round" />
  {/each}
  <rect x="44" y="162" width="190" height="34" rx="17" fill="#E2B57E" transform="rotate(-6 139 179)" />
  <rect x="150" y="174" width="200" height="30" rx="15" fill="#D79A4E" />
  {#each [70, 130, 190, 250, 310] as x, i (x)}
    <circle cx={x} cy="268" r="22" fill={i % 2 ? '#E2B57E' : '#C98A4E'} />
  {/each}
</g>
<g stroke="#F8E4BC" stroke-width="3" stroke-linecap="round">
  {#each [80, 120, 160, 200] as x (x)}<path d="M{x} 170 l10 -8" />{/each}
  {#each [190, 230, 270, 310] as x (x)}<path d="M{x} 182 l10 -8" />{/each}
</g>
<g fill="#FFFCF6">{#each [70, 130, 190, 250, 310] as x (x)}<circle cx={x - 6} cy="260" r="3" /><circle cx={x + 6} cy="264" r="3" />{/each}</g>
