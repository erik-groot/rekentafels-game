<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Suikereekhoorn: grijs met donkere streep, grote ogen en een lange staart. viewBox 0 0 200 240
  const fur = '#B9B4B0', shade = '#9E9894', light = '#F7F3EE', dark = '#4A4340', line = '#5A524E', pink = '#E9B8B0';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path d="M128 222 C 178 230 198 196 184 164 C 176 148 160 150 158 164" fill="none" stroke={line} stroke-width="23" stroke-linecap="round" />
  <path d="M128 222 C 178 230 198 196 184 164 C 176 148 160 150 158 164" fill="none" stroke={fur} stroke-width="17" stroke-linecap="round" />
  <path d="M184 164 C 176 148 160 150 158 164" fill="none" stroke={dark} stroke-width="17" stroke-linecap="round" />
</g>

<!-- lijfje met zweefvlies aan de zijkanten -->
<path d="M46 226 C 34 196 44 164 66 150 L 100 144 L 134 150 C 156 164 166 196 154 226 Z" fill={fur} {...L} />
<path d="M52 186 C 58 196 60 210 58 222 M148 186 C 142 196 140 210 142 222" fill="none" stroke={shade} stroke-width="3" stroke-linecap="round" />
<path d="M140 160 C 152 178 156 204 150 224 L 140 224 C 144 204 142 182 132 166 Z" fill={shade} opacity=".8" />
<ellipse cx="100" cy="194" rx="27" ry="31" fill={light} />
<ellipse cx="68" cy="228" rx="20" ry="6" fill={pink} {...L} />
<ellipse cx="132" cy="228" rx="20" ry="6" fill={pink} {...L} />
<ellipse cx="84" cy="178" rx="8" ry="11" fill={fur} {...L} />
<ellipse cx="116" cy="178" rx="8" ry="11" fill={fur} {...L} />

<g class="ear ear-l">
  <ellipse cx="58" cy="62" rx="19" ry="25" fill={pink} {...L} transform="rotate(-24 58 62)" />
  <ellipse cx="59" cy="65" rx="10" ry="15" fill="#F4D2CC" transform="rotate(-24 59 65)" />
</g>
<g class="ear ear-r">
  <ellipse cx="142" cy="62" rx="19" ry="25" fill={pink} {...L} transform="rotate(24 142 62)" />
  <ellipse cx="141" cy="65" rx="10" ry="15" fill="#F4D2CC" transform="rotate(24 141 65)" />
</g>

<path d="M50 104 C 50 74 72 60 100 60 C 128 60 150 74 150 104 C 150 132 128 148 100 148 C 72 148 50 132 50 104 Z" fill={fur} {...L} />
<path d="M142 84 C 150 98 150 118 142 132 C 134 142 120 148 108 148 C 128 140 142 118 142 84 Z" fill={shade} opacity=".7" />
<path d="M58 118 C 68 110 86 112 100 120 C 114 112 132 110 142 118 C 138 136 120 147 100 147 C 80 147 62 136 58 118 Z" fill={light} />
<!-- streep over het kopje en strepen van oog naar oor -->
<path d="M94 61 C 95 80 97 98 100 112 C 103 98 105 80 106 61 Z" fill={dark} />
<path d="M70 92 C 64 82 60 74 58 66 C 68 70 80 80 86 90 Z" fill={dark} opacity=".85" />
<path d="M130 92 C 136 82 140 74 142 66 C 132 70 120 80 114 90 Z" fill={dark} opacity=".85" />
<Eyes xs={[78, 122]} y={100} r={10} {happy} />
<path d="M95 116 q5 -3 10 0 q-5 6 -10 0 z" fill="#D98A8C" stroke="#D98A8C" stroke-width="1.5" stroke-linejoin="round" />
<path d="M100 121 v3 M100 124 q-4 3 -7 0 M100 124 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="66" cy="122" rx="7" ry="4" fill={pink} opacity=".5" />
<ellipse cx="134" cy="122" rx="7" ry="4" fill={pink} opacity=".5" />
