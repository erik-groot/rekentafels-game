<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Trampoline, 420 × 170 -->
<g stroke="#4A5860" stroke-width="4" stroke-linejoin="round">
  {#each [50, 150, 270, 370] as x (x)}
    <path d="M{x - 18} 166 Q{x} 120 {x} 70 Q{x} 120 {x + 18} 166" fill="none" stroke-width="10" stroke-linecap="round" />
  {/each}
  <ellipse cx="210" cy="66" rx="204" ry="46" fill="#3D5A80" stroke="#26394F" />
  <ellipse cx="210" cy="64" rx="166" ry="32" fill="#2E3A47" stroke="#1E2830" />
</g>
<g stroke="#F2CC8F" stroke-width="8" fill="none">
  <path d="M30 76 Q40 96 80 104" /><path d="M340 104 Q380 96 390 76" /><path d="M170 112 Q210 114 250 112" />
</g>
<path d="M120 56 Q210 40 300 56" stroke="#4E6070" stroke-width="5" fill="none" stroke-linecap="round" />
