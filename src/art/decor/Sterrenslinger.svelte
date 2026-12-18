<svelte:options namespace="svg" />

<script lang="ts">
  // Sterrenslinger (cadeau Diplomaplein), 400 × 130: lichtgevende sterren aan een touwtje.
  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} L${x + r * 0.32} ${y - r * 0.32} L${x + r} ${y} L${x + r * 0.32} ${y + r * 0.32} L${x} ${y + r} L${x - r * 0.32} ${y + r * 0.32} L${x - r} ${y} L${x - r * 0.32} ${y - r * 0.32} Z`;
  const STARS = [
    { x: 40, y: 40, r: 22, c: '#F2C14E' },
    { x: 110, y: 74, r: 26, c: '#F4A6B8' },
    { x: 200, y: 88, r: 30, c: '#FBE7A6' },
    { x: 290, y: 74, r: 26, c: '#9CC9E6' },
    { x: 360, y: 40, r: 22, c: '#B5A0D4' },
  ];
</script>

<path d="M4 10 Q200 110 396 10" fill="none" stroke="#5B4636" stroke-width="4" stroke-linecap="round" />
{#each STARS as s, i (i)}
  <circle cx={s.x} cy={s.y + 6} r={s.r * 1.5} fill="#FFF3C4" opacity=".35" />
  <path d={star(s.x, s.y + 6, s.r)} fill={s.c} stroke="#5B4636" stroke-width="3.5" stroke-linejoin="round" />
  <circle cx={s.x - s.r * 0.2} cy={s.y} r={s.r * 0.15} fill="#fff" opacity=".8" />
{/each}
