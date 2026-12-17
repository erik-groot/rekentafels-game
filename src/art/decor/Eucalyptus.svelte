<svelte:options namespace="svg" />

<script lang="ts">
  const leaves = [
    [92, 128, -30], [132, 92, -10], [176, 96, 20], [214, 136, 36], [70, 180, -50], [232, 190, 50],
    [112, 150, -20], [190, 150, 24], [150, 120, 0], [128, 200, -36], [176, 206, 34], [90, 236, -60], [214, 240, 60],
  ] as const;
</script>

<!-- Eucalyptusboompje, 300 × 440 -->
<ellipse cx="150" cy="430" rx="80" ry="9" fill="#3F3229" opacity=".15" />
<g stroke="#8C7B68" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M138 428 C 142 360 140 300 130 236 L 146 232 C 152 280 156 330 158 380 C 170 330 190 290 216 258 L 226 266 C 196 300 176 350 168 428 Z" fill="#E7DFD2" />
</g>
<path d="M146 330 c 6 10 4 24 -2 32 M152 396 c -6 8 -6 18 0 24" stroke="#B8A890" stroke-width="5" stroke-linecap="round" fill="none" />
<ellipse cx="150" cy="406" rx="8" ry="14" fill="#C9B79C" opacity=".7" />
<g stroke="#5D7A6A" stroke-width="3" stroke-linejoin="round">
  <path d="M150 30 C 230 30 286 90 280 170 C 276 230 230 272 150 272 C 70 272 24 230 20 170 C 14 90 70 30 150 30 Z" fill="#A9C2B2" />
</g>
<path d="M150 272 C 230 272 276 230 280 170 C 262 220 220 250 150 256 Z" fill="#8FAE9C" />
{#each leaves as [x, y, r] (x * 1000 + y)}
  <ellipse cx={x} cy={y} rx="11" ry="26" fill="#C9DACB" stroke="#5D7A6A" stroke-width="2.5" transform="rotate({r} {x} {y})" />
{/each}
<path d="M90 70 C 110 56 136 50 160 52" stroke="#E6EFE6" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7" />
