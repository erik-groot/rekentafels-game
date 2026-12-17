<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Bloembak, 300 × 180 -->
<g stroke="#4E7563" stroke-width="4" stroke-linecap="round">
  <path d="M60 110 V50 M110 110 V30 M160 110 V44 M210 110 V26 M250 110 V56" />
  <path d="M60 86 q-16 -4 -20 -18 q16 2 20 18 M160 80 q16 -4 22 -18 q-16 0 -22 18 M210 80 q-16 -6 -18 -20 q14 4 18 20" fill="#6E9F63" stroke-width="2.5" />
</g>
{#each [{ x: 60, y: 46, c: '#E07A5F' }, { x: 110, y: 26, c: '#F2CC8F' }, { x: 160, y: 40, c: '#B5A0D4' }, { x: 210, y: 22, c: '#E07A5F' }, { x: 250, y: 52, c: '#F2CC8F' }] as f, i (i)}
  <g transform="translate({f.x} {f.y})">
    {#each [0, 72, 144, 216, 288] as a (a)}<ellipse cx="0" cy="-12" rx="8" ry="12" fill={f.c} stroke="#8C4F3A" stroke-width="2" transform="rotate({a})" />{/each}
    <circle r="7" fill="#F6E7B0" stroke="#8C4F3A" stroke-width="2" />
  </g>
{/each}
<path d="M12 104 H288 L272 172 Q270 178 262 178 H38 Q30 178 28 172 Z" fill="#81B29A" stroke="#4E7563" stroke-width="4" stroke-linejoin="round" />
<path d="M22 136 H278" stroke="#6A9E84" stroke-width="5" />
<rect x="4" y="96" width="292" height="18" rx="7" fill="#93C2AA" stroke="#4E7563" stroke-width="4" />
