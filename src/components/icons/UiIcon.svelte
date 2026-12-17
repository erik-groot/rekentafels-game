<script lang="ts">
  // Lijn-iconen voor de UI.
  let { name, size = 26 }: { name: 'home' | 'shop' | 'brush' | 'back' | 'pencil' | 'lock' | 'check' | 'paw'; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'home'}
    <path d="M7 22 L24 8 L41 22" /><path d="M12 19 V40 H36 V19" /><path d="M20 40 V29 H28 V40" />
  {:else if name === 'shop'}
    <path d="M8 18 H40 L37 40 H11 Z" /><path d="M17 18 V14 a7 7 0 0 1 14 0 V18" />
  {:else if name === 'brush'}
    <path d="M30 8 L40 18 L22 36 L12 26 Z" /><path d="M12 26 Q4 30 6 42 Q18 44 22 36" />
  {:else if name === 'back'}
    <path d="M28 10 L14 24 L28 38" />
  {:else if name === 'pencil'}
    <path d="M10 38 L12 28 L32 8 L40 16 L20 36 Z" /><path d="M28 12 L36 20" />
  {:else if name === 'lock'}
    <rect x="10" y="21" width="28" height="20" rx="4" /><path d="M16 21 V15 a8 8 0 0 1 16 0 V21" />
  {:else if name === 'check'}
    <path d="M9 25 L20 36 L40 13" />
  {:else}
    <circle cx="24" cy="31" r="8" /><circle cx="12" cy="20" r="4" /><circle cx="20" cy="12" r="4" /><circle cx="28" cy="12" r="4" /><circle cx="36" cy="20" r="4" />
  {/if}
</svg>
