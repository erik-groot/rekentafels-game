<svelte:options namespace="svg" />

<script lang="ts">
  // Binnenkamer: muur, raam en vloer per thema. Scène 1600 × 1000, vloer vanaf y=640.
  import type { Theme } from '../../lib/catalog';
  let { theme }: { theme: Theme } = $props();
  const uid = $props.id();

  const T = {
    sage: { wall: '#B8CCAE', wall2: '#ABC1A0', floor: '#C89B6C', floor2: '#B88A5B', curtain: '#E07A5F', curtainLine: '#9C4D3B' },
    'cream-tiles': { wall: '#F1E4C8', wall2: '#E4D3B0', floor: '#E5D4B5', floor2: '#C9B08A', curtain: '#81B29A', curtainLine: '#4E7563' },
    'dusty-blue': { wall: '#AFC2D4', wall2: '#93A9BE', floor: '#D7C2A6', floor2: '#C7AF90', curtain: '#F2CC8F', curtainLine: '#A88544' },
    mustard: { wall: '#EBCB7E', wall2: '#DDB866', floor: '#D3A877', floor2: '#C29464', curtain: '#3D5A80', curtainLine: '#26394F' },
    attic: { wall: '#E2C49A', wall2: '#D2B183', floor: '#B88A5B', floor2: '#9C7350', curtain: '#B5A0D4', curtainLine: '#7A64A8' },
  } as const;
  const c = $derived(T[theme as keyof typeof T] ?? T.sage);
  const line = '#5B4636';
</script>

<defs>
  <pattern id="{uid}-stripes" width="60" height="60" patternUnits="userSpaceOnUse">
    <rect width="30" height="60" fill={c.wall2} opacity=".55" />
  </pattern>
  <pattern id="{uid}-tiles" width="60" height="60" patternUnits="userSpaceOnUse">
    <rect width="60" height="60" fill="#FBF7EE" />
    <rect x="1.5" y="1.5" width="57" height="57" rx="6" fill="#DCE9E4" />
  </pattern>
  <pattern id="{uid}-tri" width="120" height="104" patternUnits="userSpaceOnUse">
    <path d="M30 70 L60 18 L90 70 Z" fill={c.wall2} opacity=".7" />
  </pattern>
  <pattern id="{uid}-planks" width="320" height="90" patternUnits="userSpaceOnUse">
    <rect width="320" height="90" fill={c.floor} />
    <path d="M0 88 H320 M180 0 V88" stroke={c.floor2} stroke-width="5" />
  </pattern>
  <pattern id="{uid}-checker" width="160" height="160" patternUnits="userSpaceOnUse">
    <rect width="160" height="160" fill={c.floor} />
    <rect width="80" height="80" fill={c.floor2} />
    <rect x="80" y="80" width="80" height="80" fill={c.floor2} />
  </pattern>
  <linearGradient id="{uid}-depth" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3B2A1E" stop-opacity=".28" />
    <stop offset=".35" stop-color="#3B2A1E" stop-opacity="0" />
  </linearGradient>
  <linearGradient id="{uid}-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#A9D3EA" />
    <stop offset="1" stop-color="#E9F3F2" />
  </linearGradient>
  <clipPath id="{uid}-glass"><rect x="640" y="150" width="320" height="290" rx="14" /></clipPath>
  <clipPath id="{uid}-round"><circle cx="800" cy="300" r="120" /></clipPath>
  <pattern id="{uid}-boards" width="110" height="200" patternUnits="userSpaceOnUse">
    <rect width="110" height="200" fill={c.wall} />
    <path d="M108 0 V200" stroke={c.wall2} stroke-width="6" />
    <circle cx="30" cy="60" r="4" fill={c.wall2} />
  </pattern>
</defs>

<!-- muur -->
<rect x="-2000" y="-2000" width="5600" height="2660" fill={c.wall} />
{#if theme === 'sage'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-stripes)" />
{:else if theme === 'cream-tiles'}
  <rect x="-2000" y="420" width="5600" height="240" fill="url(#{uid}-tiles)" />
  <rect x="-2000" y="410" width="5600" height="14" fill="#C9B08A" />
{:else if theme === 'dusty-blue'}
  <rect x="-2000" y="400" width="5600" height="260" fill={c.wall2} />
  <rect x="-2000" y="392" width="5600" height="16" fill="#F3EEE6" stroke={line} stroke-width="3" />
  {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
    <rect x={-60 + i * 150} y="436" width="110" height="170" rx="8" fill="none" stroke="#7F95AA" stroke-width="4" />
  {/each}
{:else if theme === 'attic'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-boards)" />
{:else}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-tri)" />
{/if}

{#if theme === 'attic'}
  <!-- rond zolderraam en schuine balken -->
  <circle cx="800" cy="300" r="146" fill="#C9995F" stroke={line} stroke-width="5" />
  <g clip-path="url(#{uid}-round)">
    <rect x="660" y="160" width="280" height="280" fill="url(#{uid}-sky)" />
    <circle cx="860" cy="240" r="30" fill="#FBE7A6" />
    <path d="M680 260 a22 22 0 0 1 40 -12 a26 26 0 0 1 48 8 a18 18 0 0 1 2 34 h-84 a16 16 0 0 1 -6 -30 z" fill="#fff" opacity=".9" />
    <path d="M660 400 Q760 350 940 380 V440 H660 Z" fill="#B5604B" />
  </g>
  <path d="M800 180 V420 M680 300 H920" stroke="#C9995F" stroke-width="14" />
  <circle cx="800" cy="300" r="120" fill="none" stroke={line} stroke-width="4" />
  <g stroke={line} stroke-width="5" stroke-linejoin="round">
    <path d="M-2000 560 L-2000 -2000 L560 -2000 L380 -60 L-60 560 Z" fill="#9C6B47" />
    <path d="M3600 560 L3600 -2000 L1040 -2000 L1220 -60 L1660 560 Z" fill="#9C6B47" />
    <path d="M-60 560 L380 -60" stroke="#7A5236" stroke-width="22" />
    <path d="M1660 560 L1220 -60" stroke="#7A5236" stroke-width="22" />
  </g>
  <path d="M60 300 L240 60 M1540 300 L1360 60" stroke="#B88A5B" stroke-width="8" stroke-linecap="round" opacity=".6" />
  <!-- slinger lichtjes -->
  <path d="M380 40 Q800 150 1220 40" fill="none" stroke={line} stroke-width="3" />
  {#each [470, 590, 710, 830, 950, 1070] as x, i (x)}
    <circle cx={x} cy={64 + Math.sin((i / 5) * Math.PI) * 40} r="11" fill={['#F2C14E', '#F4A6B8', '#9CC9E6'][i % 3]} stroke={line} stroke-width="3" />
  {/each}
{:else}
<!-- raam -->
<rect x="620" y="130" width="360" height="330" rx="24" fill="#F6F0E6" stroke={line} stroke-width="5" />
<g clip-path="url(#{uid}-glass)">
  <rect x="640" y="150" width="320" height="290" fill="url(#{uid}-sky)" />
  <path d="M640 380 Q720 330 800 360 T960 340 V440 H640 Z" fill="#9CC08A" />
  <circle cx="720" cy="350" r="40" fill="#7FA86E" />
  <rect x="716" y="370" width="8" height="40" fill="#6E4B33" />
  <path d="M820 220 a22 22 0 0 1 40 -12 a26 26 0 0 1 48 8 a18 18 0 0 1 2 34 h-84 a16 16 0 0 1 -6 -30 z" fill="#fff" opacity=".9" />
</g>
<path d="M800 150 V440 M640 295 H960" stroke="#F6F0E6" stroke-width="12" />
<rect x="640" y="150" width="320" height="290" rx="14" fill="none" stroke={line} stroke-width="4" />
<rect x="596" y="456" width="408" height="26" rx="10" fill="#F6F0E6" stroke={line} stroke-width="4" />
<path d="M594 110 Q566 300 600 486 Q634 470 652 486 Q642 300 668 110 Z" fill={c.curtain} stroke={c.curtainLine} stroke-width="4" stroke-linejoin="round" />
<path d="M1006 110 Q1034 300 1000 486 Q966 470 948 486 Q958 300 932 110 Z" fill={c.curtain} stroke={c.curtainLine} stroke-width="4" stroke-linejoin="round" />
<path d="M612 130 Q600 300 616 460 M988 130 Q1000 300 984 460" stroke="#fff" stroke-width="6" opacity=".25" fill="none" />
<rect x="570" y="98" width="460" height="18" rx="9" fill="#6E4B33" />
{/if}

<!-- vloer -->
{#if theme === 'cream-tiles'}
  <rect x="-2000" y="656" width="5600" height="3000" fill="url(#{uid}-checker)" />
{:else if theme === 'dusty-blue'}
  <rect x="-2000" y="656" width="5600" height="3000" fill={c.floor} />
  <rect x="-2000" y="656" width="5600" height="3000" fill="url(#{uid}-planks)" opacity=".25" />
{:else}
  <rect x="-2000" y="656" width="5600" height="3000" fill="url(#{uid}-planks)" />
{/if}
{#if theme === 'attic'}
  <ellipse cx="800" cy="860" rx="420" ry="90" fill="#B5A0D4" stroke="#7A64A8" stroke-width="4" />
  <ellipse cx="800" cy="860" rx="330" ry="64" fill="none" stroke="#FBEFF6" stroke-width="6" stroke-dasharray="18 14" />
{:else if theme === 'mustard'}
  <ellipse cx="800" cy="860" rx="460" ry="100" fill="#81B29A" stroke="#4E7563" stroke-width="4" />
  <ellipse cx="800" cy="860" rx="380" ry="76" fill="#E07A5F" />
  <ellipse cx="800" cy="860" rx="290" ry="54" fill="#F2CC8F" />
{:else if theme === 'sage'}
  <rect x="380" y="800" width="840" height="150" rx="20" fill="#E9DCC5" stroke="#B5A285" stroke-width="4" />
  <rect x="410" y="822" width="780" height="106" rx="12" fill="none" stroke="#C9B08A" stroke-width="5" stroke-dasharray="20 14" />
{/if}
<rect x="-2000" y="656" width="5600" height="420" fill="url(#{uid}-depth)" />
<!-- licht door het raam -->
<path d="M640 660 L960 660 L1180 1000 L520 1000 Z" fill="#FFF7DE" opacity=".22" />
<rect x="-2000" y="630" width="5600" height="30" fill="#F6F0E6" stroke={line} stroke-width="4" />
