<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Kruiwagen, 360 × 200 -->
<g stroke-linejoin="round" stroke-width="4">
  <path d="M236 128 L250 196" stroke="#6E4B33" stroke-width="10" stroke-linecap="round" />
  <path d="M230 100 L350 130" stroke="#6E4B33" stroke-width="12" stroke-linecap="round" />
  {#each [[110, 54, 30], [170, 48, 34], [226, 58, 26]] as p, i (i)}
    <ellipse cx={p[0]} cy={p[1]} rx={p[2]} ry={p[2] * 0.8} fill="#E98A3A" stroke="#A85A1A" />
    <path d="M{p[0]} {p[1] - p[2] * 0.8} q4 -12 12 -14" stroke="#5E8A4E" stroke-width="5" fill="none" stroke-linecap="round" />
  {/each}
  <path d="M40 64 H286 L252 144 H96 Z" fill="#81B29A" stroke="#4E7563" />
  <circle cx="84" cy="150" r="44" fill="#5B4636" stroke="#3B2A1E" />
  <circle cx="84" cy="150" r="14" fill="#D8D0C4" stroke="#3B2A1E" />
</g>
<path d="M60 76 H270" stroke="#B5D6C4" stroke-width="6" stroke-linecap="round" />
