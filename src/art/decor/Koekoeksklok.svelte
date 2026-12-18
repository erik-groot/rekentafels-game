<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Koekoeksklok, 170 × 280 -->
<g stroke="#6E4B33" stroke-width="2.5">
  <path d="M60 188 V232 M110 188 V242" />
</g>
<ellipse cx="60" cy="250" rx="11" ry="20" fill="#7A5A44" stroke="#4E3A2C" stroke-width="3" />
<ellipse cx="110" cy="260" rx="11" ry="20" fill="#7A5A44" stroke="#4E3A2C" stroke-width="3" />
<path d="M85 188 V230" stroke="#C9A24A" stroke-width="4" />
<circle cx="85" cy="238" r="14" fill="#E9B949" stroke="#A88544" stroke-width="3" />
<rect x="18" y="62" width="134" height="128" rx="6" fill="#A9774F" stroke="#6E4B33" stroke-width="4" />
<path d="M85 6 L166 72 L4 72 Z" fill="#B5604B" stroke="#6E4B33" stroke-width="4" stroke-linejoin="round" />
<path d="M85 18 L150 70 M85 18 L20 70" stroke="#D07A63" stroke-width="5" stroke-linecap="round" opacity=".6" />
<rect x="68" y="32" width="34" height="32" rx="6" fill="#5B4636" stroke="#3B2A1E" stroke-width="3" />
<circle cx="85" cy="48" r="10" fill="#F2CC8F" stroke="#A88544" stroke-width="2.5" />
<path d="M93 46 l8 3 -8 3 z" fill="#E07A5F" />
<circle cx="87" cy="45" r="2" fill="#3B2A1E" />
<circle cx="85" cy="126" r="44" fill="#FBF5EA" stroke="#6E4B33" stroke-width="4" />
<g stroke="#6E4B33" stroke-width="4" stroke-linecap="round">
  {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
    <path d="M85 88 v{i % 3 === 0 ? 8 : 4}" transform="rotate({i * 30} 85 126)" />
  {/each}
  <path d="M85 126 L68 112" /><path d="M85 126 L98 98" stroke-width="3" />
</g>
<circle cx="85" cy="126" r="5" fill="#E07A5F" />
<g fill="#81B29A" stroke="#4E7563" stroke-width="2.5">
  <ellipse cx="30" cy="80" rx="12" ry="6" transform="rotate(-30 30 80)" />
  <ellipse cx="140" cy="80" rx="12" ry="6" transform="rotate(30 140 80)" />
</g>
