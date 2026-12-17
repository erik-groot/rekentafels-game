<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Voerbak, 260 × 130 -->
<g stroke="#7E5532" stroke-width="2.5" stroke-linecap="round">
  {#each [[50, 30, -20], [80, 22, 10], [110, 28, -8], [140, 20, 16], [170, 26, -14], [200, 30, 8]] as c, i (i)}
    <g transform="rotate({c[2]} {c[0]} {c[1] + 30})">
      <path d="M{c[0] - 7} {c[1] + 36} L{c[0]} {c[1]} L{c[0] + 7} {c[1] + 36} Z" fill="#E8903E" stroke="#A85E24" />
      <path d="M{c[0]} {c[1]} l-6 -14 M{c[0]} {c[1]} l0 -16 M{c[0]} {c[1]} l6 -14" stroke="#6E9F63" stroke-width="4" />
    </g>
  {/each}
</g>
<path d="M10 56 H250 L232 122 Q230 128 222 128 H38 Q30 128 28 122 Z" fill="#B6865A" stroke="#7E5532" stroke-width="4" stroke-linejoin="round" />
<path d="M22 90 H238" stroke="#9C6F45" stroke-width="4" />
<rect x="4" y="48" width="252" height="16" rx="6" fill="#C9995F" stroke="#7E5532" stroke-width="4" />
