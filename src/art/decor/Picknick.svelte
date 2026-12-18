<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Picknicktafel, 420 × 220 -->
<g stroke="#6E4B33" stroke-width="4" stroke-linejoin="round">
  <path d="M90 216 L150 110 M330 216 L270 110 M110 216 L170 120 M310 216 L250 120" stroke="#8A6440" stroke-width="12" stroke-linecap="round" />
  <rect x="10" y="164" width="400" height="20" rx="6" fill="#B6865A" />
  <rect x="60" y="96" width="300" height="24" rx="6" fill="#C9995F" />
</g>
<!-- geruit kleedje -->
<path d="M80 96 H340 L350 140 H70 Z" fill="#FFFCF6" stroke="#C9485A" stroke-width="3" stroke-linejoin="round" />
<g fill="#D9566A" opacity=".75">
  {#each Array.from({ length: 7 }, (_, i) => i) as i (i)}<path d="M{82 + i * 38} 96 h18 l2 44 h-18 z" />{/each}
</g>
<path d="M74 118 H346" stroke="#D9566A" stroke-width="10" opacity=".55" />
<!-- mand -->
<path d="M234 18 Q270 -6 306 18" fill="none" stroke="#8A6440" stroke-width="6" />
<path d="M222 40 H318 L308 96 H232 Z" fill="#D8B48A" stroke="#8A6440" stroke-width="4" stroke-linejoin="round" />
<path d="M228 60 H314 M230 78 H310" stroke="#B6865A" stroke-width="4" />
<rect x="216" y="30" width="108" height="16" rx="6" fill="#C9995F" stroke="#8A6440" stroke-width="4" />
<circle cx="150" cy="84" r="14" fill="#D9566A" stroke="#8E2F3F" stroke-width="3" />
<circle cx="176" cy="88" r="12" fill="#81B29A" stroke="#4E7563" stroke-width="3" />
