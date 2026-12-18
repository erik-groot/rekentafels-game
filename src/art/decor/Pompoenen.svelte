<svelte:options namespace="svg" />

<script lang="ts">
  const pumpkins = [
    { x: 74, w: 130, h: 104, c: '#F29A5E', c2: '#F6B07A' },
    { x: 196, w: 100, h: 80, c: '#F2C14E', c2: '#F6D47E' },
    { x: 142, w: 70, h: 54, c: '#E07A5F', c2: '#EC9A80' },
  ];
</script>

<!-- Pompoenen, 280 × 150 -->
{#each pumpkins as p, i (i)}
  <path d="M{p.x} {150 - p.h} q2 -16 12 -22" stroke="#6E9A5B" stroke-width="7" fill="none" stroke-linecap="round" />
  <g stroke="#B8562F" stroke-width="3.5">
    <ellipse cx={p.x - p.w * 0.25} cy={150 - p.h / 2} rx={p.w * 0.3} ry={p.h / 2} fill={p.c} />
    <ellipse cx={p.x + p.w * 0.25} cy={150 - p.h / 2} rx={p.w * 0.3} ry={p.h / 2} fill={p.c} />
    <ellipse cx={p.x} cy={150 - p.h / 2} rx={p.w * 0.28} ry={p.h / 2} fill={p.c2} />
  </g>
{/each}
<path d="M120 116 q20 -14 36 -4 q-10 14 -36 4 z" fill="#81B29A" stroke="#4E7563" stroke-width="3" />
