<svelte:options namespace="svg" />

<script lang="ts">
  const vines = [[42, 198, -30], [48, 224, 30], [40, 250, -20], [38, 268, 20], [138, 196, 30], [142, 222, -30], [146, 246, 20], [96, 208, 30], [92, 232, -30]];
</script>

<!-- Hangplant, 180 × 280 -->
<circle cx="90" cy="11" r="8" fill="none" stroke="#6E4B33" stroke-width="4" />
<path d="M90 18 L42 128 M90 18 L90 128 M90 18 L138 128" stroke="#D9BF84" stroke-width="4" />
<path d="M66 72 L114 72" stroke="#D9BF84" stroke-width="4" />
<g stroke="#3F6B42" stroke-width="3" stroke-linejoin="round">
  <ellipse cx="66" cy="112" rx="26" ry="12" fill="#6E9F63" transform="rotate(-30 66 112)" />
  <ellipse cx="114" cy="110" rx="26" ry="12" fill="#5E8F56" transform="rotate(30 114 110)" />
  <ellipse cx="90" cy="104" rx="12" ry="24" fill="#7DAE6F" />
</g>
<path d="M50 180 C 30 210 50 240 36 270 M130 180 C 150 200 136 230 148 250 M96 190 C 100 214 88 230 96 246" stroke="#4E7F48" stroke-width="4" fill="none" stroke-linecap="round" />
<g fill="#6E9F63" stroke="#3F6B42" stroke-width="2">
  {#each vines as v, i (i)}<ellipse cx={v[0]} cy={v[1]} rx="10" ry="6" transform="rotate({v[2]} {v[0]} {v[1]})" />{/each}
</g>
<path d="M34 124 H146 L134 186 Q132 196 122 196 H58 Q48 196 46 186 Z" fill="#E07A5F" stroke="#9C4D3B" stroke-width="4" stroke-linejoin="round" />
<path d="M40 146 H140" stroke="#F2CC8F" stroke-width="6" />
