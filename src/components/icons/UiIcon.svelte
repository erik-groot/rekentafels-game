<script lang="ts">
  // Lijn-iconen voor de UI.
  type Name = 'home' | 'shop' | 'brush' | 'back' | 'pencil' | 'lock' | 'check' | 'paw' | 'book' | 'gear' | 'medal' | 'play' | 'move' | 'download' | 'upload' | 'village' | 'flip' | 'box' | 'basket' | 'stamp' | 'speak' | 'heart';
  let { name, size = 26 }: { name: Name; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0">
  {#if name === 'flip'}
    <path d="M24 5 V43" stroke-dasharray="3 6" /><path d="M17 14 L5 34 H17 Z" /><path d="M31 14 L43 34 H31 Z" />
  {:else if name === 'box'}
    <path d="M7 17 L24 9 L41 17 V35 L24 43 L7 35 Z" /><path d="M7 17 L24 25 L41 17 M24 25 V43" />
  {:else if name === 'village'}
    <path d="M4 40 V24 L13 16 L22 24 V40" /><path d="M22 40 V18 L33 8 L44 18 V40" /><path d="M2 40 H46" /><path d="M30 40 V31 H36 V40" />
  {:else if name === 'home'}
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
  {:else if name === 'book'}
    <path d="M24 12 Q16 7 7 9 V38 Q16 36 24 41 Q32 36 41 38 V9 Q32 7 24 12 Z" /><path d="M24 12 V41" />
  {:else if name === 'gear'}
    <circle cx="24" cy="24" r="6" /><path d="M24 6 V12 M24 36 V42 M6 24 H12 M36 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37" /><circle cx="24" cy="24" r="13" />
  {:else if name === 'medal'}
    <path d="M16 6 L22 20 M32 6 L26 20" /><circle cx="24" cy="30" r="11" /><path d="M24 25 V35 M21 27 L24 25" />
  {:else if name === 'play'}
    <path d="M15 9 L39 24 L15 39 Z" />
  {:else if name === 'move'}
    <path d="M8 24 H40 M32 16 L40 24 L32 32 M16 16 L8 24 L16 32" />
  {:else if name === 'download'}
    <path d="M24 8 V30 M14 21 L24 31 L34 21" /><path d="M9 38 H39" />
  {:else if name === 'basket'}
    <path d="M14 20 Q24 4 34 20" /><path d="M5 20 H43 L38 41 H10 Z" /><path d="M17 26 L18 35 M24 26 V35 M31 26 L30 35" />
  {:else if name === 'stamp'}
    <rect x="6" y="8" width="36" height="32" rx="5" /><circle cx="24" cy="24" r="8" /><path d="M13 15 H16 M32 15 H35 M13 33 H16 M32 33 H35" />
  {:else if name === 'speak'}
    <path d="M8 10 H40 V32 H22 L13 40 V32 H8 Z" />
  {:else if name === 'heart'}
    <path d="M24 40 C10 31 5 23 5 16 C5 10 10 6 15 6 C19 6 22 8 24 12 C26 8 29 6 33 6 C38 6 43 10 43 16 C43 23 38 31 24 40 Z" />
  {:else if name === 'upload'}
    <path d="M24 31 V9 M14 18 L24 8 L34 18" /><path d="M9 38 H39" />
  {:else}
    <circle cx="24" cy="31" r="8" /><circle cx="12" cy="20" r="4" /><circle cx="20" cy="12" r="4" /><circle cx="28" cy="12" r="4" /><circle cx="36" cy="20" r="4" />
  {/if}
</svg>
