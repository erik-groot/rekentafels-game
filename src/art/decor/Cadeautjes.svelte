<svelte:options namespace="svg" />

<script lang="ts">
  const gifts = [
    { x: 16, y: 74, w: 100, c: '#E07A5F', r: '#F2CC8F' },
    { x: 150, y: 96, w: 96, c: '#7FA6B8', r: '#F4A6B8' },
    { x: 92, y: 116, w: 76, c: '#81B29A', r: '#FFFCF6' },
  ];
</script>

<!-- Cadeautjes, 260 × 170 -->
{#each gifts as g, i (i)}
  <g stroke="#5B4636" stroke-width="4" stroke-linejoin="round">
    <rect x={g.x} y={g.y} width={g.w} height={170 - g.y} rx="6" fill={g.c} />
    <rect x={g.x - 6} y={g.y} width={g.w + 12} height="22" rx="6" fill={g.c} />
    <rect x={g.x + g.w / 2 - 9} y={g.y} width="18" height={170 - g.y} fill={g.r} />
    <path d="M{g.x + g.w / 2} {g.y} C {g.x + g.w / 2 - 34} {g.y - 34} {g.x + g.w / 2 - 40} {g.y + 4} {g.x + g.w / 2} {g.y} C {g.x + g.w / 2 + 34} {g.y - 34} {g.x + g.w / 2 + 40} {g.y + 4} {g.x + g.w / 2} {g.y} Z" fill={g.r} />
  </g>
{/each}
