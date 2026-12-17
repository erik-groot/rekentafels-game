<svelte:options namespace="svg" />

<script lang="ts">
  // Buitenverblijf. Scène 1600 × 1000, gras vanaf y≈430.
  import type { Theme } from '../../lib/catalog';
  let { theme }: { theme: Theme } = $props();
  const uid = $props.id();
  const line = '#5B4636';
  const tufts = Array.from({ length: 26 }, (_, i) => ({ x: (i * 397) % 1600, y: 480 + ((i * 173) % 480) }));
  const ground = $derived(
    theme === 'outback'
      ? { top: '#E2B57E', bottom: '#D39A61', hill: '#C98A5C', tuft: '#B39A5A', sky: '#F3E6CF' }
      : theme === 'forest'
        ? { top: '#93B77A', bottom: '#7BA266', hill: '#6F9460', tuft: '#5E8A4E', sky: '#E4EEDF' }
        : { top: '#A9C98A', bottom: '#8DB46F', hill: '#B7CFA0', tuft: '#6E9A5B', sky: '#E8EFE4' },
  );
  const trunks = [
    { x: 90, w: 60, c: '#7A5A44' }, { x: 330, w: 44, c: '#8A6A50' }, { x: 560, w: 70, c: '#6E5040' },
    { x: 1010, w: 50, c: '#8A6A50' }, { x: 1240, w: 76, c: '#6E5040' }, { x: 1470, w: 48, c: '#7A5A44' },
  ];
</script>

<defs>
  <linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="460">
    <stop offset="0" stop-color="#8EC3E3" />
    <stop offset="1" stop-color={ground.sky} />
  </linearGradient>
  <linearGradient id="{uid}-grass" gradientUnits="userSpaceOnUse" x1="0" y1="430" x2="0" y2="1000">
    <stop offset="0" stop-color={ground.top} />
    <stop offset="1" stop-color={ground.bottom} />
  </linearGradient>
  <linearGradient id="{uid}-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9BCAD8" />
    <stop offset="1" stop-color="#6FA6BB" />
  </linearGradient>
</defs>

<rect x="-2000" y="-2000" width="5600" height="2500" fill="url(#{uid}-sky)" />
<circle cx="1320" cy="150" r="60" fill="#FBE7A6" />
{#if theme === 'outback'}
  <!-- rode rots in de verte -->
  <path d="M180 440 C 200 372 230 352 300 346 L 620 340 C 690 344 716 372 736 440 Z" fill="#C4673F" stroke="#8E4426" stroke-width="4" stroke-linejoin="round" />
  <path d="M300 360 C 296 390 302 412 312 436 M480 350 C 474 380 480 410 492 438 M620 350 C 612 384 618 410 630 438" stroke="#A9532F" stroke-width="5" fill="none" stroke-linecap="round" />
  <!-- eucalyptusboom achter de heuvel -->
  <path d="M1370 520 C 1376 440 1366 380 1340 320 L 1362 312 C 1382 350 1392 380 1396 410 C 1410 370 1430 340 1460 316 L 1474 328 C 1440 360 1418 420 1412 520 Z" fill="#EDE6DA" stroke="#8C7B68" stroke-width="4" stroke-linejoin="round" />
  <g stroke="#5D7A6A" stroke-width="4">
    <ellipse cx="1340" cy="270" rx="120" ry="70" fill="#9DB8A6" />
    <ellipse cx="1480" cy="280" rx="100" ry="64" fill="#A9C2B2" />
    <ellipse cx="1410" cy="220" rx="110" ry="66" fill="#B5CBBC" />
  </g>
{:else if theme === 'forest'}
  <!-- bomen op de achtergrond -->
  {#each trunks as t, i (i)}
    <rect x={t.x - t.w / 2} y="-40" width={t.w} height="530" fill={t.c} stroke="#4E3A2C" stroke-width="4" />
    <path d="M{t.x - t.w / 4} 120 v80 M{t.x + t.w / 5} 260 v60" stroke="#4E3A2C" stroke-width="3" opacity=".5" stroke-linecap="round" />
  {/each}
  <g stroke="#3F6A42" stroke-width="4">
    {#each [[60, 40, 170], [300, 10, 150], [540, 50, 180], [800, -10, 160], [1030, 40, 170], [1260, 0, 180], [1500, 40, 160]] as c, i (i)}
      <circle cx={c[0]} cy={c[1]} r={c[2]} fill={i % 2 ? '#5F8F57' : '#6E9C62'} />
    {/each}
  </g>
  {#each [[180, 70], [640, 110], [1120, 80], [1400, 120]] as l, i (i)}
    <circle cx={l[0]} cy={l[1]} r="16" fill="#86B276" opacity=".7" />
  {/each}
{:else if theme === 'playground'}
  <!-- huisjes van het dorp in de verte -->
  {#each [{ x: 40, c: '#F2CC8F', r: '#B5604B' }, { x: 290, c: '#AFC2D4', r: '#3D5A80' }, { x: 1120, c: '#F4C9D0', r: '#C9607A' }, { x: 1380, c: '#CDE7DD', r: '#5E8C74' }] as h, i (i)}
    <g stroke={line} stroke-width="4" stroke-linejoin="round">
      <rect x={h.x} y="300" width="190" height="200" fill={h.c} />
      <path d="M{h.x - 16} 310 L{h.x + 95} 210 L{h.x + 206} 310 Z" fill={h.r} />
      <rect x={h.x + 30} y="340" width="50" height="50" rx="6" fill="#FFF7DE" />
      <rect x={h.x + 110} y="340" width="50" height="50" rx="6" fill="#FFF7DE" />
    </g>
  {/each}
{:else if theme === 'farm'}
  <!-- schuur en silo -->
  <g stroke="#6E2E24" stroke-width="5" stroke-linejoin="round">
    <rect x="590" y="200" width="110" height="300" fill="#D8D0C4" stroke="#7D766C" />
    <path d="M590 200 C 590 140 700 140 700 200 Z" fill="#9AA9AD" stroke="#5F6E72" />
    <path d="M200 520 V280 L260 200 H460 L520 280 V520 Z" fill="#C0503F" />
    <path d="M186 288 L256 188 H464 L534 288" fill="none" stroke="#FFFCF6" stroke-width="14" stroke-linecap="round" />
    <rect x="300" y="340" width="120" height="180" fill="#A9402F" />
    <path d="M300 340 L420 520 M420 340 L300 520" stroke="#FFFCF6" stroke-width="10" />
    <rect x="300" y="340" width="120" height="180" fill="none" stroke="#FFFCF6" stroke-width="10" />
    <rect x="330" y="240" width="60" height="50" rx="6" fill="#FFF7DE" stroke="#FFFCF6" stroke-width="8" />
  </g>
  <path d="M590 250 H700 M590 300 H700 M590 350 H700" stroke="#B7AEA2" stroke-width="4" />
{/if}
<path d="M-2000 440 Q200 330 600 400 T1300 380 T3600 420 V600 H-2000 Z" fill={ground.hill} />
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
{:else if theme === 'forest'}
  <!-- varens en paddenstoelen -->
  {#each [[120, 620, 1], [1480, 640, -1], [80, 930, 1], [1530, 940, -1]] as f, i (i)}
    <g transform="translate({f[0]} {f[1]}) scale({f[2]} 1)" stroke="#3F6A42" stroke-width="3" fill="#6E9C62" stroke-linejoin="round">
      <path d="M0 0 C -10 -50 -50 -80 -90 -90 C -60 -60 -30 -30 0 0 Z" />
      <path d="M0 0 C 0 -60 10 -100 30 -120 C 30 -80 20 -40 0 0 Z" />
      <path d="M0 0 C 20 -40 60 -60 100 -60 C 70 -36 40 -14 0 0 Z" />
    </g>
  {/each}
  {#each [[300, 600], [1340, 610], [210, 880]] as m, i (i)}
    <g stroke="#8A5A40" stroke-width="3" stroke-linejoin="round">
      <rect x={m[0] - 6} y={m[1] - 22} width="12" height="24" rx="5" fill="#F4ECDD" />
      <path d="M{m[0] - 20} {m[1] - 18} C {m[0] - 20} {m[1] - 44} {m[0] + 20} {m[1] - 44} {m[0] + 20} {m[1] - 18} Z" fill="#D9705A" />
    </g>
  {/each}
  {#each [[1000, 520], [560, 540], [1180, 960]] as l, i (i)}
    <ellipse cx={l[0]} cy={l[1]} rx="22" ry="10" fill="#D79A4E" opacity=".8" transform="rotate(-20 {l[0]} {l[1]})" />
  {/each}
{:else if theme === 'outback'}
  <!-- rode steentjes en droge struikjes -->
  {#each [[260, 640, 46], [330, 660, 28], [1180, 900, 40], [600, 560, 24]] as r, i (i)}
    <ellipse cx={r[0]} cy={r[1]} rx={r[2]} ry={r[2] * 0.55} fill="#B8603C" stroke="#7E3B22" stroke-width="3" />
  {/each}
  {#each [[140, 520], [980, 540], [1460, 700], [120, 900]] as b, i (i)}
    <g transform="translate({b[0]} {b[1]})" stroke="#8E7A3E" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M0 0 C -6 -30 -24 -46 -40 -52 M0 0 C 0 -34 4 -54 10 -66 M0 0 C 10 -26 28 -40 46 -44 M0 0 C -14 -18 -34 -22 -50 -18" />
    </g>
  {/each}
{:else if theme === 'playground'}
  <!-- bont hekje en zandvlak -->
  <g stroke={line} stroke-width="3.5" stroke-linejoin="round">
    <rect x="-2000" y="486" width="5600" height="12" fill="#F3EDE2" />
    {#each Array.from({ length: 30 }, (_, i) => i) as i (i)}
      <rect x={-140 + i * 64} y="452" width="30" height="96" rx="12" fill={['#E07A5F', '#F2CC8F', '#81B29A', '#7FA6B8'][i % 4]} />
    {/each}
  </g>
  <ellipse cx="800" cy="820" rx="700" ry="170" fill="#F2D8A0" stroke="#C9A86A" stroke-width="4" />
  <ellipse cx="800" cy="820" rx="640" ry="140" fill="none" stroke="#E8C98A" stroke-width="6" stroke-dasharray="30 20" />
{:else if theme === 'farm'}
  <g stroke={line} stroke-width="3.5" stroke-linejoin="round">
    {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
      <rect x={-120 + i * 170} y="440" width="18" height="120" rx="4" fill="#9C7552" />
    {/each}
    <path d="M-2000 470 H3600 M-2000 514 H3600" stroke="#B6865A" stroke-width="14" />
  </g>
  <path d="M700 1000 C 740 800 820 640 860 560 L 940 560 C 920 660 900 820 940 1000 Z" fill="#C9A27A" opacity=".7" />
  {#each [[120, 640], [200, 610], [1450, 630], [1520, 660]] as f, i (i)}
    <g transform="translate({f[0]} {f[1]})">
      <path d="M0 0 V-90" stroke="#5E8A4E" stroke-width="6" />
      <path d="M0 -40 q-24 -6 -30 -24 q20 0 30 16" fill="#7FA86E" stroke="#4F7A48" stroke-width="3" />
      <circle cy="-100" r="24" fill="#F7C548" stroke="#C9822A" stroke-width="4" />
      <circle cy="-100" r="11" fill="#8A5A2E" />
    </g>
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

{#if theme !== 'forest'}<g fill="#fff" opacity=".9">
  <path d="M220 170 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
  <path d="M900 110 a24 24 0 0 1 44 -14 a28 28 0 0 1 52 8 a20 20 0 0 1 3 38 h-92 a19 19 0 0 1 -7 -32 z" />
</g>{/if}
<g stroke={ground.tuft} stroke-width="4" stroke-linecap="round" fill="none">
  {#each tufts as t, i (i)}
    <path d="M{t.x} {t.y} l-6 -16 M{t.x + 6} {t.y} l0 -20 M{t.x + 12} {t.y} l6 -16" />
  {/each}
</g>
