<svelte:options namespace="svg" />

<script lang="ts">
  const star = (x: number, y: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z';
  const blocks = [
    { x: 4, y: 168, c: '#E07A5F', t: '3', r: 0 },
    { x: 75, y: 168, c: '#81B29A', t: '×', r: 0 },
    { x: 146, y: 168, c: '#7FA6B8', t: '4', r: 0 },
    { x: 38, y: 98, c: '#F2CC8F', t: '=', r: -3 },
    { x: 110, y: 98, c: '#B5A0D4', t: '12', r: 2 },
    { x: 76, y: 26, c: '#E07A5F', t: '★', r: 6 },
  ];
</script>

<!-- Blokkentoren, 220 × 240 -->
{#each blocks as b, i (i)}
  <g transform="rotate({b.r} {b.x + 35} {b.y + 35})">
    <rect x={b.x} y={b.y} width="70" height="70" rx="8" fill={b.c} stroke="#5B4636" stroke-width="4" />
    <rect x={b.x + 8} y={b.y + 8} width="54" height="54" rx="6" fill="#FFFCF6" opacity=".35" />
    {#if b.t === '★'}
      <path d={star(b.x + 35, b.y + 37, 22)} fill="#FFFCF6" stroke="#5B4636" stroke-width="3" stroke-linejoin="round" />
    {:else}
      <text x={b.x + 35} y={b.y + 49} text-anchor="middle" font-size={b.t.length > 1 ? 30 : 38} fill="#3F3229" font-family="Fredoka Variable, Fredoka, sans-serif" font-weight="700">{b.t}</text>
    {/if}
  </g>
{/each}
