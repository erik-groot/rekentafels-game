<svelte:options namespace="svg" />

<script lang="ts">
  const leaves: [number, number, number][] = [
    [26, 400, -40], [56, 350, 30], [28, 300, -30], [54, 230, 40], [70, 160, -20], [100, 100, 30], [150, 50, -10], [250, 50, 10], [300, 100, -30],
    [330, 160, 20], [346, 230, -40], [372, 300, 30], [344, 350, -30], [374, 400, 40],
  ];
  const roses: [number, number, string][] = [
    [40, 330, '#F4A6B8'], [60, 200, '#E07A5F'], [120, 76, '#F4A6B8'], [200, 34, '#E07A5F'], [280, 76, '#F4A6B8'], [340, 200, '#E07A5F'], [360, 330, '#F4A6B8'], [40, 420, '#E07A5F'], [360, 420, '#F4A6B8'],
  ];
</script>

<!-- Rozenboog, 400 × 460 -->
<g fill="none" stroke-linecap="round">
  <path d="M40 460 V170 A160 160 0 0 1 360 170 V460" stroke="#FBF5EA" stroke-width="22" />
  <path d="M40 460 V170 A160 160 0 0 1 360 170 V460" stroke="#C9B08A" stroke-width="22" stroke-opacity=".25" />
  <path d="M40 460 V170 A160 160 0 0 1 360 170 V460" stroke="#8C7B68" stroke-width="3" transform="translate(-11 0)" />
</g>
<path d="M40 440 C 20 380 64 330 40 270 C 18 210 70 150 110 80 C 160 20 240 20 290 80 C 330 150 382 210 360 270 C 336 330 380 380 360 440" fill="none" stroke="#4E7F48" stroke-width="7" stroke-linecap="round" />
{#each leaves as l, i (i)}
  <ellipse cx={l[0]} cy={l[1]} rx="15" ry="8" fill="#6E9F63" stroke="#3F6B42" stroke-width="2.5" transform="rotate({l[2]} {l[0]} {l[1]})" />
{/each}
{#each roses as r, i (i)}
  <g transform="translate({r[0]} {r[1]})">
    <circle r="15" fill={r[2]} stroke="#8E2F3F" stroke-width="3" />
    <path d="M-7 -2 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -5" stroke="#8E2F3F" stroke-width="2.5" fill="none" />
  </g>
{/each}
