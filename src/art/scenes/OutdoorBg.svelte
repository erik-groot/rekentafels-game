<svelte:options namespace="svg" />

<script lang="ts">
  // Buitenverblijf. Scène 1600 × 1000, gras vanaf y≈430.
  import type { Theme } from '../../lib/catalog';
  let { theme }: { theme: Theme } = $props();
  const uid = $props.id();
  const line = '#5B4636';
  const tufts = Array.from({ length: 26 }, (_, i) => ({ x: (i * 397) % 1600, y: 480 + ((i * 173) % 480) }));
</script>

<defs>
  <linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="460">
    <stop offset="0" stop-color="#8EC3E3" />
    <stop offset="1" stop-color="#E8EFE4" />
  </linearGradient>
  <linearGradient id="{uid}-grass" gradientUnits="userSpaceOnUse" x1="0" y1="430" x2="0" y2="1000">
    <stop offset="0" stop-color="#A9C98A" />
    <stop offset="1" stop-color="#8DB46F" />
  </linearGradient>
  <linearGradient id="{uid}-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9BCAD8" />
    <stop offset="1" stop-color="#6FA6BB" />
  </linearGradient>
</defs>

<rect x="-2000" y="-2000" width="5600" height="2500" fill="url(#{uid}-sky)" />
<circle cx="1320" cy="150" r="60" fill="#FBE7A6" />
<path d="M-2000 440 Q200 330 600 400 T1300 380 T3600 420 V600 H-2000 Z" fill="#B7CFA0" />
<rect x="-2000" y="430" width="5600" height="3000" fill="url(#{uid}-grass)" />

{#if theme === 'garden'}
  <!-- hekje -->
  <g stroke={line} stroke-width="3.5" stroke-linejoin="round">
    <rect x="-2000" y="468" width="5600" height="14" fill="#F3EDE2" />
    <rect x="-2000" y="512" width="5600" height="14" fill="#F3EDE2" />
    {#each Array.from({ length: 30 }, (_, i) => i) as i (i)}
      <path d="M{-160 + i * 70} 560 V452 L{-145 + i * 70} 436 L{-130 + i * 70} 452 V560 Z" fill="#FBF7EE" />
    {/each}
  </g>
  <!-- tuinpad -->
  {#each [[800, 980, 90], [760, 880, 76], [820, 800, 64], [780, 730, 52], [810, 672, 42]] as s, i (i)}
    <ellipse cx={s[0]} cy={s[1]} rx={s[2]} ry={s[2] * 0.4} fill="#D9CDB8" stroke="#A99C86" stroke-width="3" />
  {/each}
  {#each [{ x: 140, y: 600, c: '#E07A5F' }, { x: 210, y: 640, c: '#F2CC8F' }, { x: 1430, y: 610, c: '#B5A0D4' }, { x: 1500, y: 650, c: '#E07A5F' }, { x: 90, y: 900, c: '#F2CC8F' }, { x: 1540, y: 920, c: '#E07A5F' }] as f, i (i)}
    <circle cx={f.x} cy={f.y} r="9" fill={f.c} stroke="#8C4F3A" stroke-width="2" />
  {/each}
{:else if theme === 'meadow'}
  <g stroke={line} stroke-width="3.5" stroke-linejoin="round">
    {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
      <rect x={-120 + i * 170} y="440" width="18" height="120" rx="4" fill="#9C7552" />
    {/each}
    <rect x="-2000" y="462" width="5600" height="16" rx="6" fill="#B6865A" />
    <rect x="-2000" y="506" width="5600" height="16" rx="6" fill="#B6865A" />
  </g>
  <g fill="#7FA86E" stroke="#4F7A48" stroke-width="3.5">
    <circle cx="1420" cy="330" r="90" />
    <circle cx="1350" cy="370" r="64" />
  </g>
  <rect x="1404" y="390" width="26" height="90" fill="#6E4B33" />
  {#each [[200, 640], [520, 590], [1100, 640], [1380, 720], [300, 860], [1250, 930]] as f, i (i)}
    <g transform="translate({f[0]} {f[1]})"><circle r="7" fill="#fff" stroke="#A99C86" stroke-width="2" /><circle r="3" fill="#F2CC8F" /></g>
  {/each}
{:else}
  <!-- vijver -->
  <ellipse cx="800" cy="720" rx="520" ry="160" fill="#7E9A6A" />
  <ellipse cx="800" cy="712" rx="490" ry="144" fill="url(#{uid}-water)" stroke="#4F7A8A" stroke-width="4" />
  <path d="M440 690 Q600 670 720 686 M900 740 Q1040 730 1140 748" stroke="#D6ECF2" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7" />
  {#each [[560, 760], [1080, 690], [980, 800]] as p, i (i)}
    <path d="M{p[0]} {p[1]} m-36 0 a36 16 0 1 0 72 0 a36 16 0 1 0 -72 0 z M{p[0]} {p[1]} l30 -10" fill="#7FA86E" stroke="#4F7A48" stroke-width="3" />
  {/each}
  <circle cx="1080" cy="684" r="9" fill="#F4C9D0" stroke="#B37880" stroke-width="2" />
  {#each [[300, 640], [330, 660], [1300, 650], [1330, 630], [1270, 672]] as r, i (i)}
    <path d="M{r[0]} {r[1]} V{r[1] - 120}" stroke="#6E8F55" stroke-width="5" />
    <rect x={r[0] - 7} y={r[1] - 140} width="14" height="40" rx="7" fill="#8C5A3C" />
  {/each}
  {#each [[290, 830], [1320, 840], [420, 600]] as s, i (i)}
    <ellipse cx={s[0]} cy={s[1]} rx="40" ry="22" fill="#B9B2A6" stroke="#7D766C" stroke-width="3" />
  {/each}
{/if}

<g fill="#fff" opacity=".9">
  <path d="M220 170 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
  <path d="M900 110 a24 24 0 0 1 44 -14 a28 28 0 0 1 52 8 a20 20 0 0 1 3 38 h-92 a19 19 0 0 1 -7 -32 z" />
</g>
<g stroke="#6E9A5B" stroke-width="4" stroke-linecap="round" fill="none">
  {#each tufts as t, i (i)}
    <path d="M{t.x} {t.y} l-6 -16 M{t.x + 6} {t.y} l0 -20 M{t.x + 12} {t.y} l6 -16" />
  {/each}
</g>
