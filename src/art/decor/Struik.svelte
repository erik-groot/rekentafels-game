<svelte:options namespace="svg" />

<script lang="ts">
  const roses: [number, number, string][] = [
    [70, 100, '#E07A5F'], [140, 60, '#F4A6B8'], [210, 104, '#E07A5F'], [110, 140, '#F4A6B8'], [180, 150, '#D9566A'], [40, 160, '#F4A6B8'], [244, 160, '#F4A6B8'],
  ];
</script>

<!-- Rozenstruik, 280 × 200 -->
<g stroke="#3F6B42" stroke-width="4">
  <circle cx="70" cy="130" r="64" fill="#5E8F56" />
  <circle cx="210" cy="130" r="64" fill="#5E8F56" />
  <circle cx="140" cy="96" r="80" fill="#6E9F63" />
  <rect x="8" y="140" width="264" height="58" rx="29" fill="#5E8F56" />
</g>
<path d="M60 150 q14 -12 28 0 M170 70 q14 -12 28 0 M110 150 q14 -12 28 0" stroke="#3F6B42" stroke-width="3" fill="none" opacity=".6" />
{#each roses as r, i (i)}
  <g transform="translate({r[0]} {r[1]})">
    <circle r="15" fill={r[2]} stroke="#8E2F3F" stroke-width="3" />
    <path d="M-7 -2 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -5" stroke="#8E2F3F" stroke-width="2.5" fill="none" />
  </g>
{/each}
