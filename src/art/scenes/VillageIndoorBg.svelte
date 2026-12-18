<svelte:options namespace="svg" />

<script lang="ts">
  // Binnen in een dorpsgebouw. Scène 1600 × 1000, vloer vanaf y=640.
  // Het midden van de muur is voor het gebouw zelf (toonbank, bord); spullen mogen er overal voor.
  import type { Theme } from '../../lib/catalog';
  let { theme }: { theme: Theme } = $props();
  const uid = $props.id();
  const line = '#5B4636';

  const T: Record<string, { wall: string; wall2: string; floor: string; floor2: string }> = {
    vet: { wall: '#D9ECE6', wall2: '#BFDCD2', floor: '#C9D6D8', floor2: '#B7C6C9' },
    bakery: { wall: '#F6E3C1', wall2: '#EBD0A0', floor: '#D9826A', floor2: '#C9705A' },
    school: { wall: '#D3E5CF', wall2: '#BCD6B6', floor: '#D3A877', floor2: '#C29464' },
    gym: { wall: '#EEE8DA', wall2: '#AFC2D4', floor: '#E2B57E', floor2: '#D7A66C' },
    library: { wall: '#E9D6C0', wall2: '#DDC4A8', floor: '#B98A62', floor2: '#A97A54' },
    salon: { wall: '#F8DDE2', wall2: '#F1C9D1', floor: '#E9E2D8', floor2: '#C8BCAE' },
    icecream: { wall: '#FBEFF1', wall2: '#F4C9D0', floor: '#E5F2EC', floor2: '#B5D6C4' },
    rainbow: { wall: '#FBEFF6', wall2: '#F4DDEB', floor: '#E8DDF4', floor2: '#D7C8EC' },
    stars: { wall: '#2E3A63', wall2: '#3B4A7A', floor: '#6B5B8C', floor2: '#5B4C7A' },
    castle: { wall: '#D8CFC4', wall2: '#C7BCAF', floor: '#B9AFA4', floor2: '#A1968A' },
  };
  const RAINBOW = ['#F4A6B8', '#F7C59F', '#FBE7A6', '#B9E2C8', '#9CC9E6', '#B5A0D4'];
  const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 397) % 1700 - 50, y: 30 + ((i * 211) % 560), r: 2 + (i % 4) * 1.6 }));
  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;
  const c = $derived(T[theme] ?? T.vet);
  const books = Array.from({ length: 14 }, (_, i) => ({ w: 16 + ((i * 7) % 12), h: 52 + ((i * 11) % 22), c: ['#E07A5F', '#81B29A', '#F2CC8F', '#7FA6B8', '#B5A0D4', '#3D5A80'][i % 6] }));
  const bookRow = (x0: number) => {
    let x = x0;
    return books.map((b) => {
      const r = { ...b, x };
      x += b.w + 2;
      return r;
    });
  };
</script>

<defs>
  <pattern id="{uid}-tiles" width="60" height="60" patternUnits="userSpaceOnUse">
    <rect width="60" height="60" fill="#FBF7EE" />
    <rect x="1.5" y="1.5" width="57" height="57" rx="6" fill={c.wall2} />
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
  <pattern id="{uid}-stripes" width="120" height="60" patternUnits="userSpaceOnUse">
    <rect width="60" height="60" fill={c.wall2} />
  </pattern>
  <pattern id="{uid}-dots" width="80" height="80" patternUnits="userSpaceOnUse">
    <path d="M40 30 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 z" fill="#FFFCF6" opacity=".8" />
  </pattern>
  <pattern id="{uid}-stones" width="140" height="70" patternUnits="userSpaceOnUse">
    <rect width="140" height="70" fill={c.wall} />
    <path d="M0 68 H140 M70 0 V34 M0 34 H140 M0 34 V68 M140 34 V68" stroke={c.wall2} stroke-width="5" />
  </pattern>
  <pattern id="{uid}-hearts" width="120" height="120" patternUnits="userSpaceOnUse">
    <path d="M30 40 c-8 -8 -20 0 -10 12 l10 9 10 -9 c10 -12 -2 -20 -10 -12 z" fill="#F4C9D0" opacity=".7" />
    <path d="M90 92 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 z" fill="#FBE7A6" opacity=".9" />
  </pattern>
  <radialGradient id="{uid}-night">
    <stop offset="0" stop-color="#3D4F7A" />
    <stop offset="1" stop-color="#1C2440" />
  </radialGradient>
  <pattern id="{uid}-bricks" width="80" height="40" patternUnits="userSpaceOnUse">
    <rect width="80" height="40" fill="#C9705A" />
    <path d="M0 38 H80 M40 0 V20 M0 20 H80 M0 20 V38 M80 20 V38" stroke="#A9553F" stroke-width="4" />
  </pattern>
  <linearGradient id="{uid}-depth" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3B2A1E" stop-opacity=".24" />
    <stop offset=".35" stop-color="#3B2A1E" stop-opacity="0" />
  </linearGradient>
  <linearGradient id="{uid}-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#A9D3EA" />
    <stop offset="1" stop-color="#E9F3F2" />
  </linearGradient>
  <radialGradient id="{uid}-glow">
    <stop offset="0" stop-color="#FBE7A6" />
    <stop offset=".6" stop-color="#F29A5E" />
    <stop offset="1" stop-color="#5B2E1E" />
  </radialGradient>
</defs>

<!-- muur -->
<rect x="-2000" y="-2000" width="5600" height="2660" fill={c.wall} />

{#if theme === 'vet'}
  <rect x="-2000" y="420" width="5600" height="220" fill="url(#{uid}-tiles)" />
  <rect x="-2000" y="408" width="5600" height="14" fill="#81B29A" />
  <!-- bord met pootje en hartje -->
  <rect x="610" y="110" width="380" height="270" rx="26" fill="#FFFCF6" stroke={line} stroke-width="5" />
  <path d="M800 330 C 700 270 690 200 740 180 C 770 168 795 186 800 206 C 805 186 830 168 860 180 C 910 200 900 270 800 330 Z" fill="#F4C9D0" stroke="#B37880" stroke-width="5" stroke-linejoin="round" />
  <g fill="#E07A5F">
    <ellipse cx="800" cy="262" rx="30" ry="24" />
    <circle cx="768" cy="226" r="12" /><circle cx="792" cy="214" r="12" /><circle cx="816" cy="216" r="12" /><circle cx="834" cy="234" r="11" />
  </g>
  <rect x="660" y="128" width="280" height="26" rx="13" fill="#81B29A" />
  <!-- groeimeter -->
  <rect x="1060" y="100" width="40" height="300" rx="8" fill="#FFFCF6" stroke={line} stroke-width="4" />
  {#each Array.from({ length: 9 }, (_, i) => i) as i (i)}<path d="M1060 {130 + i * 30} h{i % 2 ? 14 : 24}" stroke={line} stroke-width="3" />{/each}
{:else if theme === 'bakery'}
  <rect x="-2000" y="440" width="5600" height="200" fill={c.wall2} />
  <rect x="-2000" y="432" width="5600" height="14" fill="#B6865A" />
  <!-- bakoven -->
  <path d="M590 640 V300 C 590 150 1010 150 1010 300 V640 Z" fill="url(#{uid}-bricks)" stroke="#7A3A2A" stroke-width="6" />
  <path d="M680 600 V380 C 680 280 920 280 920 380 V600 Z" fill="url(#{uid}-glow)" stroke="#5B2E1E" stroke-width="6" />
  <g fill="#F7C548" stroke="#E07A5F" stroke-width="4" stroke-linejoin="round">
    <path d="M720 600 C 712 560 740 540 744 510 C 760 540 770 560 768 600 Z" />
    <path d="M790 600 C 780 540 816 520 812 470 C 840 520 846 560 836 600 Z" />
    <path d="M858 600 C 852 566 870 552 872 530 C 888 556 890 580 884 600 Z" />
  </g>
  <rect x="660" y="596" width="280" height="44" rx="8" fill="#8C6A4E" stroke="#5E3F2A" stroke-width="5" />
  <ellipse cx="800" cy="594" rx="70" ry="22" fill="#D79A4E" stroke="#8A5A2E" stroke-width="4" />
  <rect x="736" y="170" width="128" height="40" rx="12" fill="#FFFCF6" stroke={line} stroke-width="4" />
  <text x="800" y="200" text-anchor="middle" style="font: 700 26px var(--font)" fill="#B5604B">Vers!</text>
{:else if theme === 'school'}
  <rect x="-2000" y="470" width="5600" height="170" fill={c.wall2} />
  <rect x="-2000" y="462" width="5600" height="12" fill="#C9995F" />
  <!-- letterslinger -->
  {#each ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as l, i (l)}
    <g transform="translate({560 + i * 80} 40)">
      <rect width="64" height="64" rx="10" fill={['#E07A5F', '#F2CC8F', '#81B29A', '#7FA6B8', '#B5A0D4'][i % 5]} stroke={line} stroke-width="3" />
      <text x="32" y="48" text-anchor="middle" style="font: 700 40px var(--font)" fill="#3F3229">{l}</text>
    </g>
  {/each}
  <!-- schoolbord -->
  <rect x="540" y="130" width="520" height="300" rx="14" fill="#C9995F" stroke="#6E4B33" stroke-width="5" />
  <rect x="560" y="150" width="480" height="260" rx="6" fill="#2F4F43" />
  <g style="font: 700 54px var(--font)" fill="#F4F1EA" opacity=".92">
    <text x="600" y="230">7 × 8 = 56</text>
    <text x="600" y="310">3 × 4 = 12</text>
  </g>
  <path d="M600 350 Q700 330 800 352 T980 340" stroke="#F2CC8F" stroke-width="5" fill="none" opacity=".8" />
  <path d="M930 190 l14 28 30 4 -22 21 6 30 -28 -15 -28 15 6 -30 -22 -21 30 -4 z" fill="none" stroke="#F2CC8F" stroke-width="4" />
  <rect x="560" y="424" width="480" height="16" rx="5" fill="#B6865A" stroke="#6E4B33" stroke-width="3" />
  <rect x="640" y="416" width="40" height="10" rx="4" fill="#FFFCF6" />
  <rect x="700" y="416" width="30" height="10" rx="4" fill="#F4C9D0" />
{:else if theme === 'gym'}
  <rect x="-2000" y="470" width="5600" height="170" fill={c.wall2} />
  {#each Array.from({ length: 14 }, (_, i) => i) as i (i)}<path d="M{-40 + i * 130} 470 V640" stroke="#93A9BE" stroke-width="5" />{/each}
  <!-- hoge ramen -->
  {#each [120, 460, 1000, 1340] as x (x)}
    <rect x={x} y="40" width="200" height="80" rx="10" fill="url(#{uid}-sky)" stroke={line} stroke-width="4" />
    <path d="M{x + 100} 40 V120" stroke={line} stroke-width="4" />
  {/each}
  <!-- basketbalbord -->
  <rect x="790" y="120" width="20" height="60" fill="#9AA9AD" stroke={line} stroke-width="3" />
  <rect x="660" y="170" width="280" height="180" rx="10" fill="#FFFCF6" stroke={line} stroke-width="5" />
  <rect x="740" y="240" width="120" height="90" fill="none" stroke="#E07A5F" stroke-width="6" />
  <path d="M740 352 L758 430 M800 352 V436 M860 352 L842 430 M748 380 H852 M754 408 H846" stroke="#F4F1EA" stroke-width="4" />
  <path d="M740 352 L758 430 M800 352 V436 M860 352 L842 430" stroke="#B7AEA2" stroke-width="2" />
  <ellipse cx="800" cy="350" rx="66" ry="12" fill="none" stroke="#E98A3A" stroke-width="8" />
{:else if theme === 'library'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-stripes)" opacity=".5" />
  <rect x="-2000" y="480" width="5600" height="160" fill="#8C6A4E" />
  <rect x="-2000" y="470" width="5600" height="14" fill="#6E5040" />
  <!-- boograam met boekenkasten ernaast -->
  <path d="M660 600 V250 C 660 110 940 110 940 250 V600 Z" fill="url(#{uid}-sky)" stroke={line} stroke-width="6" />
  <path d="M800 140 V600 M660 380 H940" stroke="#F6F0E6" stroke-width="12" />
  <path d="M660 600 V250 C 660 110 940 110 940 250 V600 Z" fill="none" stroke={line} stroke-width="6" />
  {#each [520, 980] as x0 (x0)}
    <rect x={x0} y="150" width="140" height="460" fill="#8C6A4E" stroke="#4E3A2C" stroke-width="5" />
    {#each [250, 360, 470, 580] as y (y)}
      <g>
        {#each bookRow(x0 + 10).filter((b) => b.x + b.w < x0 + 132) as b, i (i)}
          <rect x={b.x} y={y - b.h} width={b.w} height={b.h} rx="2" fill={b.c} stroke="#3F3229" stroke-width="2" />
        {/each}
        <rect x={x0} y={y} width="140" height="12" fill="#A9825E" stroke="#4E3A2C" stroke-width="3" />
      </g>
    {/each}
  {/each}
{:else if theme === 'salon'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-dots)" />
  <rect x="-2000" y="470" width="5600" height="170" fill={c.wall2} />
  <rect x="-2000" y="460" width="5600" height="14" fill="#C9607A" />
  <!-- spiegel met lampjes -->
  <rect x="620" y="110" width="360" height="330" rx="40" fill="#E9B949" stroke="#9A7424" stroke-width="5" />
  <rect x="650" y="140" width="300" height="270" rx="26" fill="#DCEBF0" />
  <path d="M690 220 L770 160 M690 290 L840 180" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8" />
  {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
    <circle cx={650 + i * 43} cy="124" r="10" fill="#FFF7DE" stroke="#9A7424" stroke-width="3" />
    <circle cx={650 + i * 43} cy="426" r="10" fill="#FFF7DE" stroke="#9A7424" stroke-width="3" />
  {/each}
  <!-- plank met flesjes -->
  <rect x="620" y="500" width="360" height="16" rx="5" fill="#FFFCF6" stroke={line} stroke-width="3" />
  {#each [[660, '#B5A0D4'], [720, '#81B29A'], [770, '#F2CC8F'], [880, '#7FA6B8'], [930, '#E07A5F']] as b, i (i)}
    <rect x={+b[0] - 14} y="452" width="28" height="48" rx="8" fill={String(b[1])} stroke={line} stroke-width="3" />
    <rect x={+b[0] - 6} y="440" width="12" height="14" rx="3" fill="#FFFCF6" stroke={line} stroke-width="3" />
  {/each}
  <g stroke={line} stroke-width="5" stroke-linecap="round" fill="none">
    <circle cx="826" cy="486" r="10" /><circle cx="846" cy="486" r="10" /><path d="M832 478 L862 440 M840 478 L816 440" />
  </g>
{:else if theme === 'rainbow'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-hearts)" />
  <rect x="-2000" y="500" width="5600" height="140" fill={c.wall2} />
  <rect x="-2000" y="490" width="5600" height="14" fill="#B5A0D4" />
  <!-- grote regenboog met wolken -->
  {#each RAINBOW as col, i (i)}
    <path d="M{500 + i * 34} 560 A {300 - i * 34} {300 - i * 34} 0 0 1 {1100 - i * 34} 560" fill="none" stroke={col} stroke-width="36" />
  {/each}
  <path d="M410 570 a60 50 0 0 1 100 -30 a50 44 0 0 1 90 20 a36 32 0 0 1 10 60 h-190 a30 30 0 0 1 -10 -50 z" fill="#fff" stroke="#C9D8E4" stroke-width="4" />
  <path d="M990 570 a60 50 0 0 1 100 -30 a50 44 0 0 1 90 20 a36 32 0 0 1 10 60 h-190 a30 30 0 0 1 -10 -50 z" fill="#fff" stroke="#C9D8E4" stroke-width="4" />
  <path d={star(800, 170, 30)} fill="#FBE7A6" stroke="#C9A227" stroke-width="3" />
{:else if theme === 'stars'}
  {#each STARS as st, i (i)}
    <circle cx={st.x} cy={st.y} r={st.r} fill="#FBE7A6" opacity={0.5 + (i % 3) * 0.2} />
  {/each}
  <!-- rond raam met de maan en planeten -->
  <circle cx="800" cy="290" r="210" fill="#8C7BB0" stroke="#F2C14E" stroke-width="10" />
  <circle cx="800" cy="290" r="190" fill="url(#{uid}-night)" />
  <path d="M760 190 a110 110 0 1 0 110 150 a90 90 0 1 1 -110 -150 z" fill="#FBE7A6" />
  <circle cx="900" cy="200" r="30" fill="#E07A5F" />
  <ellipse cx="900" cy="200" rx="52" ry="12" fill="none" stroke="#F2CC8F" stroke-width="6" transform="rotate(-18 900 200)" />
  <path d={star(690, 380, 16)} fill="#fff" />
  <path d={star(900, 390, 10)} fill="#fff" />
  <path d={star(700, 170, 8)} fill="#fff" />
  <path d="M800 80 V500 M590 290 H1010" stroke="#F2C14E" stroke-width="6" opacity=".6" />
  <rect x="-2000" y="560" width="5600" height="80" fill={c.wall2} />
  <rect x="-2000" y="552" width="5600" height="12" fill="#F2C14E" />
{:else if theme === 'castle'}
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-stones)" />
  <!-- boograam met glas-in-lood -->
  <path d="M680 560 V260 C 680 130 920 130 920 260 V560 Z" fill="#9CC9E6" stroke="#5B4636" stroke-width="8" />
  {#each [[720, 300, '#E07A5F'], [800, 230, '#F2C14E'], [880, 300, '#81B29A'], [740, 430, '#B5A0D4'], [860, 430, '#F4A6B8']] as g, i (i)}
    <circle cx={+g[0]} cy={+g[1]} r="34" fill={String(g[2])} opacity=".75" />
  {/each}
  <path d="M800 140 V560 M680 360 H920 M690 250 H910 M680 470 H920" stroke="#5B4636" stroke-width="6" />
  <path d="M680 560 V260 C 680 130 920 130 920 260 V560 Z" fill="none" stroke="#8A7F74" stroke-width="14" />
  <!-- vaandels met kroontje -->
  {#each [530, 1070] as bx (bx)}
    <rect x={bx - 70} y="60" width="140" height="14" rx="7" fill="#8C6A4E" />
    <path d="M{bx - 60} 70 H{bx + 60} V330 L{bx} 290 L{bx - 60} 330 Z" fill="#C9485A" stroke="#7A2230" stroke-width="5" stroke-linejoin="round" />
    <path d="M{bx - 28} 190 L{bx - 32} 150 L{bx - 14} 168 L{bx} 140 L{bx + 14} 168 L{bx + 32} 150 L{bx + 28} 190 Z" fill="#F2C14E" stroke="#A0782A" stroke-width="3" stroke-linejoin="round" />
  {/each}
  <rect x="-2000" y="600" width="5600" height="40" fill={c.wall2} />
{:else}
  <!-- ijssalon: streepjesmuur en menubord -->
  <rect x="-2000" y="-2000" width="5600" height="2660" fill="url(#{uid}-stripes)" />
  <rect x="-2000" y="490" width="5600" height="150" fill="#B5D6C4" />
  <rect x="-2000" y="480" width="5600" height="14" fill="#5E8C74" />
  <rect x="560" y="110" width="480" height="300" rx="20" fill="#5B4636" stroke="#3F3229" stroke-width="6" />
  <text x="800" y="170" text-anchor="middle" style="font: 700 44px var(--font)" fill="#FBE7A6">IJsjes</text>
  {#each [['#F4C9D0', '#B37880'], ['#B5D6C4', '#5E8C74'], ['#F2E0BC', '#A88544']] as col, i (i)}
    {@const x = 660 + i * 140}
    <path d="M{x - 26} 270 L{x} 360 L{x + 26} 270 Z" fill="#E2B57E" stroke="#A0703A" stroke-width="4" stroke-linejoin="round" />
    <circle cx={x} cy="254" r="32" fill={col[0]} stroke={col[1]} stroke-width="4" />
    <circle cx={x - 10} cy="244" r="7" fill="#fff" opacity=".6" />
  {/each}
  <g fill="#FFFCF6" style="font: 700 24px var(--font)" text-anchor="middle">
    <text x="660" y="392">1 bol</text><text x="800" y="392">2 bollen</text><text x="940" y="392">3 bollen</text>
  </g>
{/if}

<!-- vloer -->
{#if theme === 'bakery' || theme === 'salon' || theme === 'icecream' || theme === 'castle'}
  <rect x="-2000" y="656" width="5600" height="3000" fill="url(#{uid}-checker)" />
{:else if theme === 'vet'}
  <rect x="-2000" y="656" width="5600" height="3000" fill={c.floor} />
  {#each Array.from({ length: 30 }, (_, i) => i) as i (i)}
    <circle cx={(i * 293) % 1600} cy={700 + ((i * 137) % 300)} r="5" fill={c.floor2} />
  {/each}
{:else}
  <rect x="-2000" y="656" width="5600" height="3000" fill="url(#{uid}-planks)" />
{/if}
{#if theme === 'gym'}
  <g fill="none" stroke-width="8" opacity=".85">
    <path d="M-2000 760 H3600" stroke="#3D5A80" />
    <ellipse cx="800" cy="900" rx="300" ry="80" stroke="#E07A5F" />
    <path d="M800 760 V1000" stroke="#3D5A80" />
  </g>
{:else if theme === 'castle'}
  <path d="M640 660 H960 L1120 1000 H480 Z" fill="#C9485A" stroke="#7A2230" stroke-width="5" />
  <path d="M670 660 H930 L1080 1000 H520 Z" fill="none" stroke="#F2C14E" stroke-width="6" />
{:else if theme === 'rainbow'}
  <ellipse cx="800" cy="880" rx="470" ry="96" fill="#fff" stroke="#C9D8E4" stroke-width="5" />
  {#each RAINBOW as col, i (i)}<ellipse cx="800" cy="880" rx={420 - i * 50} ry={82 - i * 10} fill="none" stroke={col} stroke-width="14" />{/each}
{:else if theme === 'stars'}
  <ellipse cx="800" cy="870" rx="440" ry="90" fill="#3D4F7A" stroke="#F2C14E" stroke-width="5" />
  {#each [[620, 860], [800, 830], [980, 880], [720, 910], [900, 920]] as p, i (i)}<path d={star(p[0], p[1], 14)} fill="#FBE7A6" />{/each}
{:else if theme === 'library'}
  <rect x="360" y="790" width="880" height="170" rx="24" fill="#81B29A" stroke="#4E7563" stroke-width="4" />
  <rect x="390" y="812" width="820" height="126" rx="14" fill="none" stroke="#B5D6C4" stroke-width="6" stroke-dasharray="24 14" />
{:else if theme === 'school'}
  <rect x="420" y="810" width="760" height="140" rx="20" fill="#F2CC8F" stroke="#A88544" stroke-width="4" />
  {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
    <rect x={450 + i * 90} y="842" width="70" height="70" rx="12" fill={['#E07A5F', '#81B29A', '#7FA6B8', '#B5A0D4'][i % 4]} opacity=".85" />
  {/each}
{/if}
<rect x="-2000" y="656" width="5600" height="420" fill="url(#{uid}-depth)" />
<rect x="-2000" y="630" width="5600" height="30" fill="#F6F0E6" stroke={line} stroke-width="4" />
