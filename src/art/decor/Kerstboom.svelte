<svelte:options namespace="svg" />

<script lang="ts">
  const star = (x: number, y: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z';
  const balls: [number, number, string][] = [
    [120, 160, '#E07A5F'], [186, 150, '#7FA6B8'], [100, 240, '#F2CC8F'], [200, 236, '#C9485A'],
    [150, 262, '#B5A0D4'], [70, 340, '#7FA6B8'], [130, 346, '#E07A5F'], [210, 330, '#F2CC8F'], [246, 370, '#B5A0D4'], [170, 380, '#C9485A'],
  ];
</script>

<!-- Kerstboom, 300 × 480 -->
<rect x="134" y="380" width="32" height="40" fill="#7A5A44" stroke="#4E3A2C" stroke-width="4" />
<g stroke="#3F6B42" stroke-width="4" stroke-linejoin="round">
  <path d="M150 210 L280 390 Q150 410 20 390 Z" fill="#5E8F56" />
  <path d="M150 130 L250 290 Q150 306 50 290 Z" fill="#6E9F63" />
  <path d="M150 50 L218 196 Q150 208 82 196 Z" fill="#7DAE6F" />
</g>
<path d="M66 280 Q150 320 238 268 M48 378 Q150 408 262 362 M96 190 Q150 214 204 184" stroke="#F2CC8F" stroke-width="6" fill="none" stroke-linecap="round" />
{#each balls as b, i (i)}
  <circle cx={b[0]} cy={b[1]} r="11" fill={b[2]} stroke="#5B4636" stroke-width="3" />
  <circle cx={b[0] - 3} cy={b[1] - 4} r="3" fill="#fff" opacity=".7" />
{/each}
<path d={star(150, 44, 34)} fill="#F2C14E" stroke="#A88544" stroke-width="4" stroke-linejoin="round" />
<path d="M100 416 H200 L190 474 Q188 480 180 480 H120 Q112 480 110 474 Z" fill="#C9485A" stroke="#8E2F3F" stroke-width="4" stroke-linejoin="round" />
<path d="M104 436 H196" stroke="#F2CC8F" stroke-width="6" />
