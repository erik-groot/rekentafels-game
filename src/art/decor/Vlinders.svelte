<svelte:options namespace="svg" />

<script lang="ts">
  const flies = [
    { x: 70, y: 70, s: 1, r: -15, c: '#E07A5F', c2: '#F2A58E' },
    { x: 192, y: 62, s: 0.8, r: 14, c: '#B5A0D4', c2: '#D3C4EA' },
    { x: 140, y: 140, s: 0.85, r: -4, c: '#F2CC8F', c2: '#F8E2B8' },
  ];
</script>

<!-- Vlinders, 260 × 190 -->
{#each flies as f, i (i)}
  <g transform="translate({f.x} {f.y}) rotate({f.r}) scale({f.s})" stroke="#5B4636" stroke-width="3.5" stroke-linejoin="round">
    <path d="M0 -4 C -20 -50 -64 -40 -52 -8 C -46 6 -20 6 0 0 Z" fill={f.c} />
    <path d="M0 -4 C 20 -50 64 -40 52 -8 C 46 6 20 6 0 0 Z" fill={f.c} />
    <path d="M0 2 C -14 20 -44 40 -38 14 C -34 6 -16 4 0 2 Z" fill={f.c2} />
    <path d="M0 2 C 14 20 44 40 38 14 C 34 6 16 4 0 2 Z" fill={f.c2} />
    <circle cx="-30" cy="-20" r="6" fill="#FFFCF6" stroke="none" />
    <circle cx="30" cy="-20" r="6" fill="#FFFCF6" stroke="none" />
    <ellipse rx="6" ry="24" fill="#5B4636" />
    <path d="M-3 -22 q-8 -14 -16 -16 M3 -22 q8 -14 16 -16" fill="none" stroke-linecap="round" />
  </g>
{/each}
