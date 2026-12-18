<svelte:options namespace="svg" />

<script lang="ts">
  // Accessoires van de kapper: op het hoofd, op de neus en om de nek.
  // Ze staan op de ankerpunten van het dier (zie anchorOf in Outfit.svelte).
  import type { Species } from '../../lib/catalog';
  import type { AccessoryId, Slot } from '../../lib/village';
  import { anchorOf } from './Outfit.svelte';

  let { base, wear }: { base: Species; wear: Partial<Record<Slot, AccessoryId>> } = $props();
  const a = $derived(anchorOf(base));
  const line = '#5B4636';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const BOW: Record<string, [string, string]> = {
    'strik-roze': ['#F4A6B8', '#B9657A'],
    'strik-blauw': ['#9CC9E6', '#4F7FA8'],
    'strik-geel': ['#F9E07F', '#B79A2A'],
  };
</script>

<!-- om de nek -->
{#if wear.neck === 'sjaal'}
  <g>
    <path d="M{a.cx - a.half * 0.8} {a.neck - 10} Q{a.cx} {a.neck + 8} {a.cx + a.half * 0.8} {a.neck - 10} L{a.cx + a.half * 0.82} {a.neck + 6} Q{a.cx} {a.neck + 26} {a.cx - a.half * 0.82} {a.neck + 6} Z" fill="#E07A5F" {...L} />
    <path d="M{a.cx + a.half * 0.3} {a.neck + 8} l6 44 l18 -4 l-6 -42 Z" fill="#E07A5F" {...L} />
    <path d="M{a.cx + a.half * 0.36} {a.neck + 30} h18 M{a.cx + a.half * 0.4} {a.neck + 42} h18" stroke="#FBE7A6" stroke-width="4" />
    <path d="M{a.cx - a.half * 0.6} {a.neck - 2} Q{a.cx} {a.neck + 14} {a.cx + a.half * 0.6} {a.neck - 2}" fill="none" stroke="#FBE7A6" stroke-width="4" />
  </g>
{:else if wear.neck === 'bandana'}
  <g>
    <path d="M{a.cx - a.half * 0.85} {a.neck - 8} Q{a.cx} {a.neck + 4} {a.cx + a.half * 0.85} {a.neck - 8} L{a.cx} {a.neck + 34} Z" fill="#3D7DCA" {...L} />
    {#each [-0.45, 0, 0.45, -0.2, 0.22] as t, i (i)}
      <circle cx={a.cx + t * a.half} cy={a.neck + (i < 3 ? 2 : 14)} r="3" fill="#FFFCF6" />
    {/each}
  </g>
{:else if wear.neck === 'vlinderdas'}
  <g transform="translate({a.cx} {a.neck})">
    <path d="M0 0 L -22 -12 Q -26 0 -22 12 Z" fill="#C9485A" {...L} />
    <path d="M0 0 L 22 -12 Q 26 0 22 12 Z" fill="#C9485A" {...L} />
    <rect x="-6" y="-6" width="12" height="12" rx="4" fill="#C9485A" {...L} />
    <circle cx="-14" cy="-2" r="2.4" fill="#FFFCF6" /><circle cx="14" cy="2" r="2.4" fill="#FFFCF6" />
  </g>
{:else if wear.neck === 'belletje'}
  <g>
    <path d="M{a.cx - a.half * 0.75} {a.neck - 8} Q{a.cx} {a.neck + 6} {a.cx + a.half * 0.75} {a.neck - 8}" fill="none" stroke="#C9485A" stroke-width="7" stroke-linecap="round" />
    <path d="M{a.cx - a.half * 0.75} {a.neck - 8} Q{a.cx} {a.neck + 6} {a.cx + a.half * 0.75} {a.neck - 8}" fill="none" stroke={line} stroke-width="1.5" opacity=".4" />
    <circle cx={a.cx} cy={a.neck + 8} r="9" fill="#F2C14E" {...L} />
    <path d="M{a.cx - 9} {a.neck + 8} h18" stroke="#A0782A" stroke-width="2" />
    <circle cx={a.cx} cy={a.neck + 12} r="2" fill={line} />
  </g>
{:else if wear.neck === 'stethoscoop'}
  <g fill="none" stroke-linecap="round">
    <path d="M{a.cx - a.half * 0.7} {a.neck - 10} Q{a.cx - a.half * 0.8} {a.neck + 30} {a.cx - 6} {a.neck + 40} M{a.cx + a.half * 0.7} {a.neck - 10} Q{a.cx + a.half * 0.8} {a.neck + 20} {a.cx + a.half * 0.5} {a.neck + 34}" stroke="#4F6D7A" stroke-width="5" />
    <circle cx={a.cx + a.half * 0.5} cy={a.neck + 40} r="8" fill="#C9D3DA" stroke="#4F6D7A" stroke-width="3" />
  </g>
{/if}

<!-- op de neus -->
{#if wear.face === 'brilletje' || wear.face === 'zonnebril'}
  {@const sun = wear.face === 'zonnebril'}
  {@const r = Math.max(11, a.gap * 0.36)}
  <g>
    <path d="M{a.cx - a.gap / 2 + r * 0.9} {a.eyes - 2} Q{a.cx} {a.eyes - 8} {a.cx + a.gap / 2 - r * 0.9} {a.eyes - 2}" fill="none" stroke={sun ? '#33404F' : '#9C4D3B'} stroke-width="3.5" />
    {#each [-1, 1] as side (side)}
      {@const ex = a.cx + (side * a.gap) / 2}
      {#if sun}
        <path d="M{ex - r - 2} {a.eyes - r * 0.7} H{ex + r + 2} Q{ex + r} {a.eyes + r} {ex} {a.eyes + r} Q{ex - r} {a.eyes + r} {ex - r - 2} {a.eyes - r * 0.7} Z" fill="#33404F" stroke="#1F2833" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M{ex - r * 0.5} {a.eyes - r * 0.3} l{r * 0.5} {r * 0.5}" stroke="#fff" stroke-width="2.5" opacity=".7" stroke-linecap="round" />
      {:else}
        <circle cx={ex} cy={a.eyes} r={r} fill="#E9F4FB" fill-opacity=".25" stroke="#9C4D3B" stroke-width="3.5" />
      {/if}
      <path d="M{ex + side * (r + 1)} {a.eyes - 3} l{side * 10} -4" stroke={sun ? '#33404F' : '#9C4D3B'} stroke-width="3" stroke-linecap="round" />
    {/each}
  </g>
{/if}

<!-- op het hoofd -->
{#if wear.head && BOW[wear.head]}
  {@const c = BOW[wear.head]}
  <g transform="translate({a.cx + a.half * 0.62} {a.top + 10}) rotate(-18)">
    <path d="M0 0 L -24 -14 Q -30 0 -24 14 Z" fill={c[0]} stroke={c[1]} stroke-width="3" stroke-linejoin="round" />
    <path d="M0 0 L 24 -14 Q 30 0 24 14 Z" fill={c[0]} stroke={c[1]} stroke-width="3" stroke-linejoin="round" />
    <circle r="7" fill={c[0]} stroke={c[1]} stroke-width="3" />
    <circle cx="-14" cy="-4" r="2.5" fill="#fff" opacity=".7" />
  </g>
{:else if wear.head === 'bloem'}
  <g transform="translate({a.cx - a.half * 0.6} {a.top + 10})">
    {#each [0, 72, 144, 216, 288] as r (r)}
      <ellipse cx="0" cy="-10" rx="8" ry="11" fill="#F9C6D2" stroke="#C9607A" stroke-width="2.2" transform="rotate({r})" />
    {/each}
    <circle r="7" fill="#F2C14E" stroke="#A0782A" stroke-width="2.2" />
    <path d="M10 10 q10 2 16 12" stroke="#7FA86E" stroke-width="4" fill="none" stroke-linecap="round" />
  </g>
{:else if wear.head === 'haarband'}
  <g>
    <path d="M{a.cx - a.half - 2} {a.top + 30} Q{a.cx} {a.top - 16} {a.cx + a.half + 2} {a.top + 30}" fill="none" stroke="#B5A0D4" stroke-width="9" stroke-linecap="round" />
    <path d="M{a.cx - a.half - 2} {a.top + 30} Q{a.cx} {a.top - 16} {a.cx + a.half + 2} {a.top + 30}" fill="none" stroke="#7A64A8" stroke-width="2" stroke-dasharray="4 8" />
    <circle cx={a.cx + a.half * 0.55} cy={a.top + 3} r="7" fill="#F4A6B8" {...L} />
  </g>
{:else if wear.head === 'zweetband'}
  <g>
    <path d="M{a.cx - a.half} {a.top + 22} Q{a.cx} {a.top + 4} {a.cx + a.half} {a.top + 22} L{a.cx + a.half - 2} {a.top + 36} Q{a.cx} {a.top + 18} {a.cx - a.half + 2} {a.top + 36} Z" fill="#E07A5F" {...L} />
    <path d="M{a.cx - a.half * 0.8} {a.top + 26} Q{a.cx} {a.top + 10} {a.cx + a.half * 0.8} {a.top + 26}" fill="none" stroke="#FFFCF6" stroke-width="3" />
  </g>
{:else if wear.head === 'petje'}
  <g transform="translate({a.cx} {a.top + 10}) rotate(-8)">
    <path d="M-36 0 Q -34 -40 0 -42 Q 34 -40 36 0 Z" fill="#3D7DCA" {...L} />
    <path d="M10 -2 Q 40 -8 62 4 Q 40 10 10 6 Z" fill="#2F5F9E" {...L} />
    <path d="M-36 0 H 36" stroke={line} stroke-width="3" />
    <circle cx="0" cy="-42" r="5" fill="#F2C14E" {...L} />
    <path d="M-20 -30 Q -14 -36 -6 -38" stroke="#fff" stroke-width="3" opacity=".5" fill="none" />
  </g>
{:else if wear.head === 'strohoed'}
  <g transform="translate({a.cx} {a.top + 10}) rotate(-6)">
    <ellipse cx="0" cy="0" rx="58" ry="13" fill="#E9C77B" {...L} />
    <path d="M-30 -2 Q -30 -40 0 -40 Q 30 -40 30 -2 Z" fill="#F2D693" {...L} />
    <path d="M-30 -10 Q 0 -2 30 -10" fill="none" stroke="#E07A5F" stroke-width="7" />
    <path d="M-48 2 Q 0 14 48 2" fill="none" stroke="#C9A050" stroke-width="2" stroke-dasharray="5 6" />
  </g>
{:else if wear.head === 'koksmuts'}
  <g transform="translate({a.cx} {a.top + 10})">
    <rect x="-28" y="-18" width="56" height="20" rx="4" fill="#FFFCF6" {...L} />
    <path d="M-28 -16 C -48 -24 -46 -58 -24 -58 C -22 -78 22 -78 24 -58 C 46 -58 48 -24 28 -16 Z" fill="#FFFCF6" {...L} />
    <path d="M-10 -20 V -48 M10 -20 V -48" stroke="#D9D0C4" stroke-width="3" />
  </g>
{/if}
