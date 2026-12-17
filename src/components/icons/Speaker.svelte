<script lang="ts">
  let { size = 30, on = true }: { size?: number; on?: boolean } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 19 H15 L25 10 V38 L15 29 H8 Z" fill="var(--paper)" />
  {#if on}
    <path d="M31 18 Q35 24 31 30" />
    <path d="M36 13 Q43 24 36 35" />
  {:else}
    <path d="M32 18 L42 30 M42 18 L32 30" />
  {/if}
</svg>
