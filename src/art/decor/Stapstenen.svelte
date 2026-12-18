<svelte:options namespace="svg" />

<script lang="ts">
  const stones: [number, number, number][] = [[48, 56, 42], [140, 30, 36], [226, 54, 44], [320, 28, 38], [372, 60, 26]];
</script>

<!-- Stapstenen, 400 × 80 -->
{#each stones as s, i (i)}
  <ellipse cx={s[0]} cy={s[1]} rx={s[2]} ry={s[2] * 0.4} fill="#B9AFA4" stroke="#8A7F74" stroke-width="4" />
  <ellipse cx={s[0] - s[2] * 0.2} cy={s[1] - s[2] * 0.12} rx={s[2] * 0.45} ry={s[2] * 0.14} fill="#D8CFC4" />
{/each}
