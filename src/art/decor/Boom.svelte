<svelte:options namespace="svg" />

<script lang="ts">
  const apples: [number, number][] = [[120, 170], [200, 90], [270, 160], [80, 230], [160, 230], [240, 250], [310, 220], [140, 70]];
</script>

<!-- Appelboom, 380 × 520 -->
<path d="M160 520 Q170 420 166 330 L150 300 L176 310 L190 260 L204 312 L236 290 L214 334 Q210 420 222 520 Z" fill="#7A5A44" stroke="#4E3A2C" stroke-width="5" stroke-linejoin="round" />
<g stroke="#3F6B42" stroke-width="5">
  <circle cx="96" cy="200" r="88" fill="#5E8F56" />
  <circle cx="284" cy="200" r="88" fill="#5E8F56" />
  <circle cx="190" cy="120" r="112" fill="#6E9F63" />
  <circle cx="190" cy="240" r="90" fill="#6E9F63" />
</g>
<path d="M120 110 q20 -20 50 -14 M230 80 q20 -10 40 4" stroke="#8DC07F" stroke-width="8" fill="none" stroke-linecap="round" />
{#each apples as a, i (i)}
  <circle cx={a[0]} cy={a[1]} r="16" fill="#D9566A" stroke="#8E2F3F" stroke-width="3" />
  <path d="M{a[0]} {a[1] - 14} v-8" stroke="#6E4B33" stroke-width="3" stroke-linecap="round" />
  <circle cx={a[0] - 5} cy={a[1] - 5} r="4" fill="#fff" opacity=".6" />
{/each}
<g stroke="#8E2F3F" stroke-width="3">
  <circle cx="120" cy="506" r="14" fill="#D9566A" />
  <circle cx="262" cy="510" r="11" fill="#D9566A" />
</g>
