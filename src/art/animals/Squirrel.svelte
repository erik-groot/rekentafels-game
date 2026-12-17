<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Rood eekhoorntje met pluimstaart en een eikel. viewBox 0 0 200 240
  const fur = '#C8673A', shade = '#A9512B', light = '#F6E2CC', line = '#7A3A1C', pink = '#E6B5A0';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
</script>

<g class="tail">
  <path
    d="M112 222 C 168 226 198 186 188 136 C 180 98 194 62 170 38 C 150 18 118 26 120 50 C 122 68 146 66 150 84 C 156 108 140 134 136 162 C 134 186 120 200 104 212 Z"
    fill={fur}
    {...L}
  />
  <path d="M170 46 C 184 70 174 100 178 132 C 182 168 166 200 136 214 C 160 196 170 168 166 134 C 162 104 172 76 160 52 Z" fill={shade} opacity=".75" />
  <path d="M132 48 C 140 40 156 40 162 50" fill="none" stroke={light} stroke-width="5" stroke-linecap="round" opacity=".6" />
</g>

<path d="M54 228 C 44 182 62 140 96 138 C 130 140 146 182 136 228 Z" fill={fur} {...L} />
<path d="M128 168 C 138 190 140 212 134 226 L 122 226 C 128 206 126 186 118 170 Z" fill={shade} />
<ellipse cx="95" cy="192" rx="24" ry="30" fill={light} />
<ellipse cx="64" cy="228" rx="25" ry="7" fill={fur} {...L} />
<ellipse cx="126" cy="228" rx="25" ry="7" fill={fur} {...L} />

<!-- eikel met pootjes -->
<ellipse cx="95" cy="178" rx="13" ry="15" fill="#C99A5B" stroke="#7A5530" stroke-width="2.5" />
<path d="M80 170 C 80 158 110 158 110 170 C 104 174 86 174 80 170 Z" fill="#8A5A33" stroke="#5E3B1E" stroke-width="2.5" stroke-linejoin="round" />
<path d="M95 159 v-6" stroke="#5E3B1E" stroke-width="3" stroke-linecap="round" />
<ellipse cx="79" cy="182" rx="9" ry="12" fill={fur} {...L} transform="rotate(-20 79 182)" />
<ellipse cx="111" cy="182" rx="9" ry="12" fill={fur} {...L} transform="rotate(20 111 182)" />

<g class="ear ear-l">
  <path d="M62 76 C 58 58 60 42 70 30 C 80 42 86 58 82 72 Z" fill={fur} {...L} />
  <path d="M67 68 C 66 56 67 48 71 40 C 76 50 78 58 77 66 Z" fill={pink} />
  <path d="M64 36 C 60 26 63 16 70 10 C 72 18 80 22 76 34 Z" fill={shade} {...L} />
</g>
<g class="ear ear-r">
  <path d="M130 76 C 134 58 132 42 122 30 C 112 42 106 58 110 72 Z" fill={fur} {...L} />
  <path d="M125 68 C 126 56 125 48 121 40 C 116 50 114 58 115 66 Z" fill={pink} />
  <path d="M128 36 C 132 26 129 16 122 10 C 120 18 112 22 116 34 Z" fill={shade} {...L} />
</g>

<path d="M56 102 C 56 74 74 60 96 60 C 118 60 136 74 136 102 C 136 128 118 142 96 142 C 74 142 56 128 56 102 Z" fill={fur} {...L} />
<path d="M128 82 C 136 96 136 116 128 128 C 120 138 110 142 100 142 C 118 134 128 114 128 82 Z" fill={shade} opacity=".7" />
<path d="M62 116 C 70 108 84 108 96 116 C 108 108 122 108 130 116 C 126 132 112 141 96 141 C 80 141 66 132 62 116 Z" fill={light} />
<Eyes xs={[79, 113]} y={98} r={7} iris="#4A2A18" {happy} />
<path d="M91 114 q5 -3 10 0 q-5 6 -10 0 z" fill="#5A2E1C" stroke="#5A2E1C" stroke-width="1.5" stroke-linejoin="round" />
<path d="M96 119 v4 M96 123 q-4 3 -7 0 M96 123 q4 3 7 0" fill="none" stroke={line} stroke-width="2" stroke-linecap="round" />
<ellipse cx="68" cy="116" rx="7" ry="4" fill={pink} opacity=".45" />
<ellipse cx="124" cy="116" rx="7" ry="4" fill={pink} opacity=".45" />
