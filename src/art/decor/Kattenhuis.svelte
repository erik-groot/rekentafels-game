<svelte:options namespace="svg" />

<script lang="ts"></script>

<!-- Kattenhuisje, 300 × 300 -->
<g stroke="#6E4B33" stroke-width="4" stroke-linejoin="round">
  <rect x="210" y="82" width="40" height="194" fill="#E2C690" />
  <rect x="20" y="140" width="164" height="134" rx="14" fill="#D8B48A" />
  <rect x="10" y="270" width="280" height="26" rx="8" fill="#C9995F" />
  <rect x="166" y="64" width="128" height="22" rx="8" fill="#C9995F" />
  <rect x="12" y="128" width="180" height="24" rx="12" fill="#B5A0D4" />
</g>
<circle cx="102" cy="214" r="38" fill="#5B4636" stroke="#6E4B33" stroke-width="4" />
<path d="M78 196 a30 30 0 0 1 40 -10" stroke="#3B2A1E" stroke-width="6" fill="none" stroke-linecap="round" />
<g stroke="#C9A86A" stroke-width="3">
  {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}<path d="M212 {96 + i * 15} L248 {104 + i * 15}" />{/each}
</g>
<ellipse cx="230" cy="62" rx="52" ry="12" fill="#B5A0D4" stroke="#7A64A8" stroke-width="3" />
<path d="M282 86 V150" stroke="#8C7B68" stroke-width="3" />
<circle cx="282" cy="160" r="12" fill="#E07A5F" stroke="#9C4D3B" stroke-width="3" />
<path d="M276 152 l-4 -6 M288 152 l4 -6" stroke="#F2CC8F" stroke-width="3" stroke-linecap="round" />
