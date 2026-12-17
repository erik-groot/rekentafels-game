<svelte:options namespace="svg" />

<script lang="ts">
  const colors = ['#E07A5F', '#F2CC8F', '#81B29A', '#7FA6B8', '#B5A0D4'];
  const balls = Array.from({ length: 26 }, (_, i) => {
    const row = i < 11 ? 0 : i < 20 ? 1 : 2;
    const k = row === 0 ? i : row === 1 ? i - 11 : i - 20;
    const n = row === 0 ? 11 : row === 1 ? 9 : 6;
    const span = row === 0 ? 340 : row === 1 ? 280 : 180;
    return { x: 200 - span / 2 + (k * span) / (n - 1), y: 86 - row * 22 + ((k * 7) % 5), c: colors[(i * 3) % 5] };
  });
</script>

<!-- Ballenbak, 400 × 200 -->
<path d="M14 92 Q14 62 60 62 H340 Q386 62 386 92" fill="#C9605A" stroke="#8E3F38" stroke-width="4" />
{#each balls as b, i (i)}
  <circle cx={b.x} cy={b.y} r="22" fill={b.c} stroke="#5B4636" stroke-width="3" />
  <circle cx={b.x - 7} cy={b.y - 7} r="5" fill="#fff" opacity=".5" />
{/each}
<rect x="10" y="88" width="380" height="108" rx="34" fill="#E07A5F" stroke="#9C4D3B" stroke-width="4" />
<path d="M44 112 H356" stroke="#F4A88E" stroke-width="8" stroke-linecap="round" />
<g fill="#F2CC8F" stroke="#9A7424" stroke-width="3">
  <circle cx="100" cy="152" r="14" /><circle cx="200" cy="152" r="14" /><circle cx="300" cy="152" r="14" />
</g>
