<svelte:options namespace="svg" />

<script lang="ts">
  const colors = ['#E07A5F', '#81B29A', '#F2CC8F', '#7FA6B8', '#B5A0D4', '#C9705A', '#3D5A80'];
  const shelves = [110, 210, 310, 410];
  const books = shelves.flatMap((y, s) => {
    const out: { x: number; y: number; w: number; h: number; c: string; tilt: number }[] = [];
    let x = 34 + ((s * 23) % 30);
    let i = 0;
    while (x < 270) {
      const w = 18 + ((i * 7 + s * 5) % 14);
      const h = 58 + ((i * 13 + s * 11) % 30);
      out.push({ x, y, w, h, c: colors[(i + s * 3) % colors.length], tilt: i === 4 && s % 2 === 0 ? -14 : 0 });
      x += w + 3 + (i === 4 ? 16 : 0);
      i++;
    }
    return out;
  });
</script>

<!-- Boekenkast, 320 × 440 -->
<rect x="10" y="10" width="300" height="428" rx="10" fill="#8C6A4E" stroke="#4E3A2C" stroke-width="4" />
<rect x="26" y="26" width="268" height="398" rx="4" fill="#6E5040" />
{#each books as b, i (i)}
  <rect x={b.x} y={b.y - b.h} width={b.w} height={b.h} rx="3" fill={b.c} stroke="#3F3229" stroke-width="3" transform="rotate({b.tilt} {b.x + b.w} {b.y})" />
  <path d="M{b.x + 4} {b.y - b.h + 12} H{b.x + b.w - 4}" stroke="#FFFCF6" stroke-width="3" opacity=".6" transform="rotate({b.tilt} {b.x + b.w} {b.y})" />
{/each}
{#each [110, 210, 310] as y (y)}<rect x="18" y={y} width="284" height="14" rx="4" fill="#A9825E" stroke="#4E3A2C" stroke-width="3" />{/each}
<rect x="18" y="410" width="284" height="28" rx="4" fill="#A9825E" stroke="#4E3A2C" stroke-width="3" />
