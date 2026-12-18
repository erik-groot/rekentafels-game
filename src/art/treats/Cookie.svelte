<svelte:options namespace="svg" />

<script lang="ts">
  // Een koekje, 100 × 100: vorm, deeg en (als het gebakken is) glazuur met spikkels.
  import { ICINGS, type CookieShape, type Icing } from '../../lib/village';

  let { shape, icing = null, baked = true }: { shape: CookieShape; icing?: Icing | null; baked?: boolean } = $props();

  const dough = $derived(baked ? '#D9A066' : '#F3DDB4');
  const edge = $derived(baked ? '#8A5A2E' : '#B99A6A');
  const glaze = $derived(icing ? ICINGS.find((i) => i.id === icing)!.color : null);
  const star = (cx: number, cy: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.48 : r;
      return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
    }).join(' ') + ' Z';
  const DOTS = [
    [40, 44, '#E07A5F'],
    [58, 40, '#7FA6B8'],
    [50, 56, '#81B29A'],
    [62, 54, '#F2C14E'],
  ] as const;
</script>

{#snippet body(fill: string, stroke: string | null, sw: number)}
  <g {fill} stroke={stroke ?? 'none'} stroke-width={sw} stroke-linejoin="round">
    {#if shape === 'botje'}
      <circle cx="22" cy="40" r="13" /><circle cx="22" cy="60" r="13" />
      <circle cx="78" cy="40" r="13" /><circle cx="78" cy="60" r="13" />
      <rect x="22" y="38" width="56" height="24" />
    {:else if shape === 'visje'}
      <ellipse cx="44" cy="50" rx="32" ry="22" />
      <path d="M70 50 L94 30 L94 70 Z" />
    {:else if shape === 'hartje'}
      <path d="M50 86 C20 66 8 50 8 34 C8 20 18 12 30 12 C40 12 46 18 50 26 C54 18 60 12 70 12 C82 12 92 20 92 34 C92 50 80 66 50 86 Z" />
    {:else if shape === 'wortel'}
      <path d="M14 50 Q22 30 44 32 L94 50 L44 68 Q22 70 14 50 Z" />
    {:else}
      <path d={star(50, 52, 44)} />
    {/if}
  </g>
{/snippet}

<!-- eerst een dikke rand, dan het deeg erover: zo lopen de losse vormen in elkaar over -->
{@render body(edge, edge, 7)}
{@render body(dough, null, 0)}
{#if shape === 'wortel'}
  <path d="M14 50 q-8 -14 -6 -22 M14 50 q-12 -6 -14 -12 M14 50 q-10 4 -12 14" fill="none" stroke="#4F7A48" stroke-width="5" stroke-linecap="round" />
{/if}
{#if shape === 'visje'}
  <circle cx="28" cy="44" r="4" fill="#5B4636" />
{/if}
{#if glaze}
  <g transform="translate(50 50) scale(.7) translate(-50 -50)">
    {@render body(glaze, null, 0)}
  </g>
  {#each DOTS as d, i (i)}
    <circle cx={d[0]} cy={d[1]} r="3" fill={d[2]} />
  {/each}
{:else if baked}
  <circle cx="42" cy="46" r="3" fill={edge} opacity=".4" />
  <circle cx="58" cy="54" r="3" fill={edge} opacity=".4" />
{/if}
