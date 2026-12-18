<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Windmolentje, 220 × 420 -->
<path d="M70 416 L86 150 H134 L150 416 Z" fill="#FBF5EA" stroke="#8C7B68" stroke-width="4" stroke-linejoin="round" />
<path d="M78 300 H142 M82 230 H138" stroke="#E9DCC5" stroke-width="6" />
<path d="M96 416 V370 A14 14 0 0 1 124 370 V416 Z" fill="#7FA6B8" stroke="#4F7A8A" stroke-width="3.5" />
<rect x="100" y="250" width="20" height="24" rx="4" fill="#CFE3E8" stroke="#8C7B68" stroke-width="3" />
<path d="M72 156 Q110 110 148 156 Z" fill="#B5604B" stroke="#8C4F3A" stroke-width="4" stroke-linejoin="round" />
<g transform="translate(110 132) scale(0.88)">
  {#each [0, 90, 180, 270] as a (a)}
    <g transform="rotate({a + 20})">
      <rect x="-5" y="-108" width="10" height="104" fill="#8A6440" stroke="#5E3F2A" stroke-width="2.5" />
      <rect x="5" y="-106" width="34" height="82" fill="#FFFCF6" stroke="#8C7B68" stroke-width="3" />
      <path d="M5 -80 H39 M5 -52 H39 M22 -106 V-24" stroke="#C8BCAE" stroke-width="2" />
    </g>
  {/each}
  <circle r="11" fill="#E07A5F" stroke="#9C4D3B" stroke-width="3" />
</g>
