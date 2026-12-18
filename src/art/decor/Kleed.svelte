<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Rond kleed, 460 × 90 -->
<g stroke="#C9B08A" stroke-width="4" stroke-linecap="round">
  {#each Array.from({ length: 23 }, (_, i) => i) as i (i)}<path d="M{14 + i * 19.5} {45 + 40 * Math.sin((i / 22) * Math.PI)} v8" />{/each}
</g>
<ellipse cx="230" cy="44" rx="222" ry="40" fill="#81B29A" stroke="#4E7563" stroke-width="4" />
<ellipse cx="230" cy="44" rx="178" ry="30" fill="#F2CC8F" />
<ellipse cx="230" cy="44" rx="130" ry="21" fill="#E07A5F" />
<ellipse cx="230" cy="44" rx="78" ry="12" fill="#FBF5EA" />
