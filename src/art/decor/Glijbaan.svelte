<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Glijbaan, 460 × 380 -->
<g stroke-linejoin="round" stroke-width="4">
  <rect x="180" y="90" width="14" height="288" rx="4" fill="#9AA9AD" stroke="#5F6E72" />
  <path d="M40 378 L110 70 M100 378 L170 70" stroke="#3D5A80" stroke-width="12" stroke-linecap="round" />
  <path d="M40 378 L110 70 M100 378 L170 70" stroke="#5E7FA6" stroke-width="6" stroke-linecap="round" />
  {#each [0, 1, 2, 3, 4, 5] as i (i)}
    <path d="M{50 + i * 11 + 3} {340 - i * 48} H{110 + i * 11 - 3}" stroke="#3D5A80" stroke-width="7" stroke-linecap="round" />
  {/each}
  <rect x="100" y="62" width="110" height="22" rx="6" fill="#F2CC8F" stroke="#A88544" />
  <path d="M190 64 C 300 70 330 320 452 344 L452 372 C 316 352 286 108 190 98 Z" fill="#E07A5F" stroke="#9C4D3B" />
  <path d="M200 74 C 296 84 318 300 440 330" stroke="#F4A88E" stroke-width="7" fill="none" stroke-linecap="round" />
  <path d="M108 62 V20 Q155 4 202 20 V62" fill="none" stroke="#3D5A80" stroke-width="8" stroke-linecap="round" />
</g>
