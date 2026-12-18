<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Klimrek, 420 × 380 -->
<g stroke-linecap="round" stroke-linejoin="round">
  <path d="M40 376 L70 60 M150 376 L120 60 M270 376 L300 60 M380 376 L350 60" stroke="#E07A5F" stroke-width="16" />
  <path d="M60 60 H360" stroke="#3D5A80" stroke-width="16" />
  <g stroke="#F2C14E" stroke-width="10">
    {#each [110, 170, 230, 290] as y (y)}
      <path d="M{70 - (y - 60) * 0.1 + 4} {y} H{120 + (y - 60) * 0.1 - 4}" />
      <path d="M{300 - (y - 60) * 0.1 + 4} {y} H{350 + (y - 60) * 0.1 - 4}" />
    {/each}
  </g>
  <g stroke="#81B29A" stroke-width="7">
    {#each [150, 180, 210, 240, 270] as x (x)}<path d="M{x} 60 V74" />{/each}
  </g>
</g>
<path d="M190 60 V180" stroke="#C9A86A" stroke-width="5" />
<circle cx="190" cy="186" r="14" fill="none" stroke="#B5604B" stroke-width="7" />
<path d="M230 60 V150" stroke="#C9A86A" stroke-width="5" />
<circle cx="230" cy="156" r="14" fill="none" stroke="#B5604B" stroke-width="7" />
<path d="M210 60 V8" stroke="#6E4B33" stroke-width="5" />
<path d="M212 8 L250 18 L212 30 Z" fill="#E07A5F" stroke="#9C4D3B" stroke-width="3" stroke-linejoin="round" />
