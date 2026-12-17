<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Taart, 240 × 230 -->
<ellipse cx="120" cy="214" rx="116" ry="14" fill="#E9F0F2" stroke="#A7B4B8" stroke-width="4" />
<g stroke="#B37880" stroke-width="4" stroke-linejoin="round">
  <rect x="28" y="124" width="184" height="88" rx="14" fill="#F4C9D0" />
  <rect x="62" y="70" width="116" height="62" rx="12" fill="#F4C9D0" />
</g>
<g fill="#FFFCF6" stroke="#D8B9BE" stroke-width="3" stroke-linejoin="round">
  <path d="M28 138 V132 Q28 124 42 124 H198 Q212 124 212 132 V140 Q200 156 188 140 Q176 160 160 140 Q146 158 132 140 Q118 160 104 140 Q90 158 76 140 Q62 160 50 140 Q40 154 28 138 Z" />
  <path d="M62 84 V78 Q62 70 74 70 H166 Q178 70 178 78 V86 Q168 100 156 86 Q144 102 130 86 Q118 100 106 86 Q94 102 82 86 Q72 100 62 84 Z" />
</g>
<g stroke-width="2.5">
  {#each [[50, 180], [84, 192], [122, 176], [160, 190], [190, 172], [100, 112], [140, 116]] as s, i (i)}
    <rect x={s[0]} y={s[1]} width="12" height="5" rx="2.5" fill={['#81B29A', '#F2CC8F', '#7FA6B8', '#E07A5F', '#B5A0D4'][i % 5]} transform="rotate({i * 37} {s[0] + 6} {s[1] + 2})" />
  {/each}
</g>
{#each [90, 120, 150] as x, i (x)}
  <rect x={x - 6} y="36" width="12" height="38" rx="4" fill={['#7FA6B8', '#F2CC8F', '#81B29A'][i]} stroke="#5B4636" stroke-width="3" />
  <path d="M{x} 34 C {x - 10} 22 {x - 4} 12 {x} 4 C {x + 4} 12 {x + 10} 22 {x} 34 Z" fill="#F7C548" stroke="#C9822A" stroke-width="3" />
{/each}
<circle cx="120" cy="70" r="10" fill="#D9264A" stroke="#8E1A30" stroke-width="3" />
