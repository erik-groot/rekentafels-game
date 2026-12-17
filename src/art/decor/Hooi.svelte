<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Hooibaal, 270 × 170 -->
<rect x="6" y="22" width="258" height="144" rx="22" fill="#E3C06B" stroke="#A47E31" stroke-width="4" />
<rect x="6" y="122" width="258" height="44" rx="20" fill="#D0AA52" />
<rect x="6" y="22" width="258" height="144" rx="22" fill="none" stroke="#A47E31" stroke-width="4" />
<g stroke="#B89040" stroke-width="3" stroke-linecap="round">
  {#each Array.from({ length: 14 }, (_, i) => i) as i (i)}
    <path d="M{22 + i * 17} {40 + (i % 3) * 14} l{i % 2 ? 8 : -6} 22" />
  {/each}
</g>
<path d="M80 22 V166 M190 22 V166" stroke="#9C6A3A" stroke-width="7" />
<g stroke="#E3C06B" stroke-width="4" stroke-linecap="round">
  <path d="M30 20 l-8 -14 M60 20 l4 -16 M150 20 l-4 -14 M220 22 l10 -12" />
</g>
