<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Dierenmand, 340 × 150 -->
<ellipse cx="170" cy="50" rx="160" ry="42" fill="#B07C48" stroke="#7A522E" stroke-width="4" />
<ellipse cx="170" cy="56" rx="134" ry="28" fill="#9DB4C6" />
<ellipse cx="160" cy="50" rx="96" ry="14" fill="#B6CAD8" />
<path d="M10 52 Q10 146 170 146 Q330 146 330 52 Q250 92 170 92 Q90 92 10 52 Z" fill="#C9955F" stroke="#7A522E" stroke-width="4" stroke-linejoin="round" />
<g fill="none" stroke="#A97842" stroke-width="4" stroke-linecap="round">
  <path d="M34 92 Q170 128 306 92" />
  <path d="M62 120 Q170 146 278 120" />
  {#each [60, 100, 140, 180, 220, 260] as x (x)}<path d="M{x + 10} 92 q5 16 0 36" />{/each}
</g>
<path d="M10 52 Q90 92 170 92 Q250 92 330 52" fill="none" stroke="#DDB07B" stroke-width="9" stroke-linecap="round" />
<path d="M10 52 Q90 92 170 92 Q250 92 330 52" fill="none" stroke="#7A522E" stroke-width="4" stroke-linecap="round" />
