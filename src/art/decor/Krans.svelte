<svelte:options namespace="svg" />

<script lang="ts">
  const leaves = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r = i % 2 ? 80 : 58;
    return { x: 100 + r * Math.cos(a), y: 104 + r * Math.sin(a), a: (a * 180) / Math.PI + 90 + (i % 2 ? 25 : -25) };
  });
  const berries = [20, 70, 125, 200, 250, 310].map((d) => {
    const a = (d * Math.PI) / 180;
    return { x: 100 + 70 * Math.cos(a), y: 104 + 70 * Math.sin(a) };
  });
</script>

<!-- Kerstkrans, 200 × 200 -->
<circle cx="100" cy="104" r="68" fill="none" stroke="#4E7563" stroke-width="40" />
{#each leaves as l, i (i)}
  <ellipse cx={l.x} cy={l.y} rx="22" ry="11" fill={i % 2 ? '#6E9F63' : '#5E8F56'} stroke="#3F6B42" stroke-width="2.5" transform="rotate({l.a} {l.x} {l.y})" />
{/each}
{#each berries as b, i (i)}
  <circle cx={b.x} cy={b.y} r="7" fill="#C9485A" stroke="#8E2F3F" stroke-width="2.5" />
{/each}
<g stroke="#8E2F3F" stroke-width="3" stroke-linejoin="round" fill="#D9566A">
  <path d="M100 168 C 70 140 54 170 64 182 C 74 192 90 178 100 168 Z" />
  <path d="M100 168 C 130 140 146 170 136 182 C 126 192 110 178 100 168 Z" />
  <path d="M96 172 L82 198 L92 194 L98 200 Z M104 172 L118 198 L108 194 L102 200 Z" />
  <circle cx="100" cy="168" r="9" />
</g>
