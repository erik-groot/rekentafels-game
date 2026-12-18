<svelte:options namespace="svg" />

<script lang="ts">
  const shelves = [
    { x: 14, y: 30, w: 130 },
    { x: 170, y: 116, w: 120 },
    { x: 60, y: 194, w: 140 },
  ];
</script>

<!-- Klimplankjes, 300 × 260 -->
{#each shelves as s, i (i)}
  <g stroke="#6E4B33" stroke-width="4" stroke-linejoin="round">
    <path d="M{s.x + 20} {s.y + 22} L{s.x + 20} {s.y + 56} L{s.x + 52} {s.y + 22} Z" fill="#8A6440" />
    <path d="M{s.x + s.w - 20} {s.y + 22} L{s.x + s.w - 20} {s.y + 56} L{s.x + s.w - 52} {s.y + 22} Z" fill="#8A6440" />
    <rect x={s.x} y={s.y} width={s.w} height="24" rx="6" fill="#C9995F" />
  </g>
{/each}
<path d="M110 54 V132" stroke="#8C7B68" stroke-width="3" />
<circle cx="110" cy="142" r="12" fill="#E07A5F" stroke="#9C4D3B" stroke-width="3" />
<path d="M100 132 l-6 -8 M120 132 l6 -8" stroke="#9C4D3B" stroke-width="3" stroke-linecap="round" />
<ellipse cx="230" cy="112" rx="52" ry="12" fill="#B5A0D4" stroke="#7A64A8" stroke-width="3" />
<g fill="#C9995F" opacity=".5">
  <ellipse cx="40" cy="228" rx="7" ry="9" /><ellipse cx="54" cy="218" rx="4" ry="5" /><ellipse cx="44" cy="214" rx="4" ry="5" /><ellipse cx="34" cy="216" rx="4" ry="5" />
</g>
