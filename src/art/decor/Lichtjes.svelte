<svelte:options namespace="svg" />

<script lang="ts">
  const colors = ['#F2C14E', '#E07A5F', '#81B29A', '#7FA6B8', '#B5A0D4'];
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const t = 0.08 + i * (0.84 / 8);
    return { x: 10 + 360 * t, y: (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 120 + t * t * 16, c: colors[i % colors.length] };
  });
</script>

<!-- Lichtjesslinger, 380 × 110 -->
<path d="M10 16 Q190 120 370 16" stroke="#4E7563" stroke-width="4" fill="none" />
{#each bulbs as b, i (i)}
  <circle cx={b.x} cy={b.y + 18} r="20" fill={b.c} opacity=".28" />
  <rect x={b.x - 6} y={b.y - 2} width="12" height="10" rx="2" fill="#4E7563" />
  <ellipse cx={b.x} cy={b.y + 18} rx="9" ry="13" fill={b.c} stroke="#5B4636" stroke-width="2.5" />
  <ellipse cx={b.x - 3} cy={b.y + 13} rx="2.5" ry="4" fill="#fff" opacity=".7" />
{/each}
<circle cx="10" cy="16" r="7" fill="#B6865A" stroke="#6E4B33" stroke-width="3" />
<circle cx="370" cy="16" r="7" fill="#B6865A" stroke="#6E4B33" stroke-width="3" />
