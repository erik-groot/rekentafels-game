<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Klok, 150 × 150 -->
<circle cx="75" cy="75" r="70" fill="#A9774F" stroke="#6E4B33" stroke-width="4" />
<circle cx="75" cy="75" r="56" fill="#FBF5EA" stroke="#6E4B33" stroke-width="3" />
<g stroke="#6E4B33" stroke-width="5" stroke-linecap="round">
  {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
    <path d="M75 25 v{i % 3 === 0 ? 10 : 5}" transform="rotate({i * 30} 75 75)" />
  {/each}
  <path d="M75 75 L52 60" />
  <path d="M75 75 L96 44" stroke-width="4" />
</g>
<circle cx="75" cy="75" r="6" fill="#E07A5F" />
