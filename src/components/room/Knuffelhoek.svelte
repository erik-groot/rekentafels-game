<svelte:options namespace="svg" />

<script lang="ts">
  // Achtergrond van het eerste verblijf: muur, raam, slingers, plankje en vloer.
  // Coördinaten in een scène van 1600 × 1000; de vloer begint op y=660.
  const S = { stroke: 'var(--ink)', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const flags = ['var(--pink)', 'var(--mint)', 'var(--butter)', 'var(--sky)', 'var(--lavender)', 'var(--peach)'];
  // punten langs de slinger (kwadratische bezier van (60,40) via (800,190) naar (1540,40))
  const flagPts = Array.from({ length: 15 }, (_, i) => {
    const t = (i + 0.5) / 15;
    const x = (1 - t) ** 2 * 60 + 2 * (1 - t) * t * 800 + t ** 2 * 1540;
    const y = (1 - t) ** 2 * 40 + 2 * (1 - t) * t * 190 + t ** 2 * 40;
    return { x, y };
  });
</script>

<defs>
  <pattern id="wallpaper" width="90" height="90" patternUnits="userSpaceOnUse">
    <path d="M22 30 c-6 -5 -10 -8 -10 -12 c0 -3 2 -5 5 -5 c2 0 4 1 5 3 c1 -2 3 -3 5 -3 c3 0 5 2 5 5 c0 4 -4 7 -10 12 z" fill="#FFD3DC" />
    <circle cx="67" cy="67" r="5" fill="#FFD3DC" />
  </pattern>
  <linearGradient id="sky-glass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#A9DAFF" />
    <stop offset="1" stop-color="#E4F4FF" />
  </linearGradient>
  <radialGradient id="lamp-glow">
    <stop offset="0" stop-color="#FFF4C2" stop-opacity=".9" />
    <stop offset="1" stop-color="#FFF4C2" stop-opacity="0" />
  </radialGradient>
  <clipPath id="glass-clip">
    <rect x="590" y="170" width="420" height="300" rx="26" />
  </clipPath>
</defs>

<!-- muur -->
<rect x="-2000" y="-2000" width="5600" height="2680" fill="#FFE6EB" />
<rect x="-2000" y="-2000" width="5600" height="2680" fill="url(#wallpaper)" />

<!-- lamp -->
<circle cx="1330" cy="230" r="190" fill="url(#lamp-glow)" />
<path d="M1330 -2000 V 150" stroke="var(--ink)" stroke-width="4" />
<path d="M1262 226 Q1262 148 1330 148 Q1398 148 1398 226 Z" fill="var(--butter)" {...S} />
<path d="M1300 226 a30 22 0 0 0 60 0" fill="#FFF4C2" {...S} />
<path d="M1280 200 Q1286 168 1312 160" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7" />

<!-- raam -->
<rect x="566" y="146" width="468" height="348" rx="40" fill="var(--paper)" {...S} />
<g clip-path="url(#glass-clip)">
  <rect x="590" y="170" width="420" height="300" fill="url(#sky-glass)" />
  <circle cx="930" cy="240" r="44" fill="#FFE58A" />
  <path d="M560 470 Q700 370 840 440 Q940 390 1040 450 V480 H560 Z" fill="#B9E8C8" />
  <g class="cloud-drift">
    <path d="M640 260 a28 28 0 0 1 50 -18 a34 34 0 0 1 62 10 a24 24 0 0 1 4 48 h-110 a22 22 0 0 1 -6 -40 z" fill="#fff" />
    <path d="M820 330 a20 20 0 0 1 36 -12 a26 26 0 0 1 46 8 a18 18 0 0 1 2 34 h-80 a16 16 0 0 1 -4 -30 z" fill="#fff" opacity=".9" />
  </g>
</g>
<rect x="590" y="170" width="420" height="300" rx="26" fill="none" {...S} />
<path d="M800 170 V470 M590 320 H1010" stroke="var(--paper)" stroke-width="14" />
<path d="M800 170 V470 M590 320 H1010" stroke="var(--ink)" stroke-width="4" opacity=".25" />
<rect x="540" y="484" width="520" height="34" rx="14" fill="var(--paper)" {...S} />
<!-- gordijntjes -->
<path d="M548 126 Q520 330 556 520 Q590 500 610 520 Q600 330 632 126 Z" fill="var(--butter)" {...S} />
<path d="M1052 126 Q1080 330 1044 520 Q1010 500 990 520 Q1000 330 968 126 Z" fill="var(--butter)" {...S} />
<rect x="520" y="110" width="560" height="26" rx="13" fill="var(--peach-deep)" {...S} />

<!-- slinger -->
<path d="M60 40 Q800 190 1540 40" fill="none" stroke="var(--ink)" stroke-width="4" />
{#each flagPts as p, i (i)}
  <path d="M{p.x - 30} {p.y - 4} L{p.x + 30} {p.y - 4} L{p.x} {p.y + 56} Z" fill={flags[i % flags.length]} {...S} stroke-width="4" />
{/each}

<!-- plankje met rekenblokjes -->
<rect x="180" y="356" width="300" height="24" rx="10" fill="#E9B27A" {...S} />
<path d="M220 380 l20 34 M440 380 l-20 34" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" />
{#each [{ x: 206, c: 'var(--sky)', t: '2' }, { x: 278, c: 'var(--pink)', t: '×' }, { x: 350, c: 'var(--mint)', t: '3' }] as b, i (i)}
  <g transform="rotate({i === 1 ? -6 : i === 2 ? 4 : 0} {b.x + 34} 322)">
    <rect x={b.x} y="288" width="68" height="68" rx="12" fill={b.c} {...S} />
    <text x={b.x + 34} y="337" text-anchor="middle" style="font-family: var(--font); font-weight: 700; font-size: 46px" fill="var(--ink)">{b.t}</text>
  </g>
{/each}

<!-- lijstje met hartje -->
<g transform="rotate(4 1160 400)">
  <rect x="1100" y="330" width="130" height="150" rx="18" fill="var(--lavender)" {...S} />
  <rect x="1118" y="348" width="94" height="114" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="3.5" />
  <path d="M1165 430 c-18 -12 -26 -20 -26 -30 c0 -8 6 -13 13 -13 c6 0 10 3 13 8 c3 -5 7 -8 13 -8 c7 0 13 5 13 13 c0 10 -8 18 -26 30 z" fill="var(--pink)" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" />
</g>

<!-- plint + vloer -->
<rect x="-2000" y="660" width="5600" height="3000" fill="#F6CFA6" />
{#each [740, 836, 950] as y, i (y)}
  <path d="M-2000 {y} H3600" stroke="#E7B585" stroke-width="5" />
  {#each Array.from({ length: 8 }, (_, k) => k) as k (k)}
    <path d="M{-300 + k * 320 + (i % 2) * 160} {y - (i === 0 ? 80 : i === 1 ? 96 : 114) + 8} V{y - 8}" stroke="#E7B585" stroke-width="5" stroke-linecap="round" />
  {/each}
{/each}
<rect x="-2000" y="640" width="5600" height="30" fill="var(--paper)" {...S} />

<!-- kleed -->
<ellipse cx="800" cy="880" rx="440" ry="92" fill="var(--sky)" {...S} />
<ellipse cx="800" cy="880" rx="384" ry="70" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round" />

<style>
  .cloud-drift {
    animation: drift 18s ease-in-out infinite alternate;
  }
  @keyframes drift {
    from {
      transform: translateX(-40px);
    }
    to {
      transform: translateX(60px);
    }
  }
</style>
