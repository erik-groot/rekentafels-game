<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- IJsjeslamp (cadeau Snoepstraat), 200 × 420: een staande lamp met een ijsje als kap -->
<ellipse cx="100" cy="404" rx="70" ry="14" fill="#E07A5F" stroke="#9C4D3B" stroke-width="4" />
<rect x="92" y="170" width="16" height="236" rx="8" fill="#F4F1EA" stroke="#5B4636" stroke-width="4" />
<g stroke="#5B4636" stroke-width="4" stroke-linejoin="round">
  <path d="M52 112 L100 236 L148 112 Z" fill="#E2B57E" />
  <path d="M64 140 L136 140 M74 168 L126 168 M84 196 L116 196 M70 116 L118 230 M130 116 L82 230" stroke="#A0703A" stroke-width="3" fill="none" />
  <circle cx="100" cy="74" r="50" fill="#FBEFD0" />
  <circle cx="64" cy="104" r="26" fill="#F4A6B8" />
  <circle cx="136" cy="104" r="26" fill="#B5E0C8" />
</g>
<circle cx="100" cy="74" r="66" fill="#FFF3C4" opacity=".35" />
<circle cx="84" cy="56" r="12" fill="#fff" opacity=".8" />
<circle cx="100" cy="20" r="11" fill="#E0475A" stroke="#5B4636" stroke-width="3" />
<path d="M100 10 q8 -12 18 -10" fill="none" stroke="#4F7A48" stroke-width="4" stroke-linecap="round" />
{#each [[78, 40, '#E07A5F'], [118, 52, '#7FA6B8'], [96, 92, '#81B29A'], [122, 84, '#F2C14E']] as s, i (i)}
  <rect x={+s[0]} y={+s[1]} width="12" height="5" rx="2.5" fill={String(s[2])} transform="rotate({i * 40} {+s[0] + 6} {+s[1] + 2})" />
{/each}
