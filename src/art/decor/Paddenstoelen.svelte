<svelte:options namespace="svg" />

<script lang="ts">
  const shrooms = [
    { x: 64, s: 112 },
    { x: 150, s: 80 },
    { x: 212, s: 96 },
  ];
</script>

<!-- Paddenstoelen, 260 × 150 -->
{#each shrooms as m, i (i)}
  <g stroke="#8C4F3A" stroke-width="3.5" stroke-linejoin="round">
    <path d="M{m.x - m.s * 0.22} {150} L{m.x - m.s * 0.18} {150 - m.s * 0.6} H{m.x + m.s * 0.18} L{m.x + m.s * 0.22} {150} Z" fill="#FBF5EA" />
    <path d="M{m.x - m.s * 0.55} {150 - m.s * 0.58} Q{m.x - m.s * 0.55} {150 - m.s * 1.25} {m.x} {150 - m.s * 1.25} Q{m.x + m.s * 0.55} {150 - m.s * 1.25} {m.x + m.s * 0.55} {150 - m.s * 0.58} Z" fill="#D9566A" />
  </g>
  <g fill="#FFFCF6">
    <circle cx={m.x - m.s * 0.25} cy={150 - m.s * 0.85} r={m.s * 0.08} />
    <circle cx={m.x + m.s * 0.15} cy={150 - m.s * 1.05} r={m.s * 0.07} />
    <circle cx={m.x + m.s * 0.32} cy={150 - m.s * 0.75} r={m.s * 0.06} />
  </g>
{/each}
<path d="M10 148 Q40 136 60 148 M190 148 Q220 132 250 148" stroke="#6E9A5B" stroke-width="5" fill="none" stroke-linecap="round" />
