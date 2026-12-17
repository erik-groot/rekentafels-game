<svelte:options namespace="svg" />

<script lang="ts">
  const colors = ['#E07A5F', '#F2CC8F', '#81B29A', '#7FA6B8', '#B5A0D4', '#E07A5F', '#F2CC8F'];
  const flags = colors.map((c, i) => {
    const t = 0.1 + i * (0.8 / 6);
    return { x: 10 + 300 * t, y: 20 + 140 * t * (1 - t), c };
  });
</script>

<!-- Vlaggetjes, 320 × 120 -->
<path d="M10 20 Q160 90 310 20" stroke="#6E4B33" stroke-width="4" fill="none" />
{#each flags as f, i (i)}
  <path d="M{f.x - 20} {f.y} L{f.x + 20} {f.y} L{f.x} {f.y + 52} Z" fill={f.c} stroke="#5B4636" stroke-width="3" stroke-linejoin="round" />
{/each}
<circle cx="10" cy="20" r="8" fill="#B6865A" stroke="#6E4B33" stroke-width="3" />
<circle cx="310" cy="20" r="8" fill="#B6865A" stroke="#6E4B33" stroke-width="3" />
