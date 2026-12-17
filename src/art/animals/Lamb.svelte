<svelte:options namespace="svg" />

<script lang="ts">
  import Eyes from './Eyes.svelte';
  let { happy = false }: { happy?: boolean } = $props();
  // Lammetje met wollen vacht. viewBox 0 0 200 240
  const wool = '#FBF6EC', woolShade = '#E8DECC', line = '#A28E74', face = '#EAD5BE', faceLine = '#87694F', leg = '#6E5A4C', hoof = '#43362D', pink = '#E5B0A2';
  // Wolkjesrand: cirkels met rand, daarna dezelfde cirkels iets kleiner zonder rand erover.
  const body = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: 100 + Math.cos(a) * 52, y: 168 + Math.sin(a) * 30, r: 21 };
  });
  const tuft = [
    { x: 84, y: 70, r: 13 },
    { x: 100, y: 64, r: 14 },
    { x: 116, y: 70, r: 13 },
  ];
</script>

{#each [{ x: 66, d: 0 }, { x: 86, d: 0 }, { x: 110, d: 0 }, { x: 130, d: 0 }] as l (l.x)}
  <rect x={l.x - 6} y="186" width="13" height="44" rx="6" fill={leg} />
  <rect x={l.x - 6.5} y="222" width="14" height="10" rx="3" fill={hoof} />
{/each}
<g>
  {#each body as c, i (i)}<circle cx={c.x} cy={c.y} r={c.r} fill={wool} stroke={line} stroke-width="3" />{/each}
  {#each body as c, i (i)}<circle cx={c.x} cy={c.y} r={c.r - 2.6} fill={wool} />{/each}
  <ellipse cx="100" cy="168" rx="54" ry="32" fill={wool} />
  {#each [[70, 160], [96, 150], [124, 158], [84, 176], [116, 178], [138, 170]] as p, i (i)}
    <path d="M{p[0] - 6} {p[1]} q6 -7 12 0" fill="none" stroke={woolShade} stroke-width="3" stroke-linecap="round" />
  {/each}
</g>
<g class="ear ear-l" style="transform-box: view-box; transform-origin: 78px 98px">
  <ellipse cx="64" cy="100" rx="18" ry="8" fill={face} stroke={faceLine} stroke-width="2.5" transform="rotate(-18 64 100)" />
  <ellipse cx="62" cy="100" rx="10" ry="4" fill={pink} transform="rotate(-18 62 100)" />
</g>
<g class="ear ear-r" style="transform-box: view-box; transform-origin: 122px 98px">
  <ellipse cx="136" cy="100" rx="18" ry="8" fill={face} stroke={faceLine} stroke-width="2.5" transform="rotate(18 136 100)" />
  <ellipse cx="138" cy="100" rx="10" ry="4" fill={pink} transform="rotate(18 138 100)" />
</g>
<path d="M74 96 C 74 74 86 68 100 68 C 114 68 126 74 126 96 C 126 120 116 138 100 138 C 84 138 74 120 74 96 Z" fill={face} stroke={faceLine} stroke-width="2.5" />
<g>
  {#each tuft as c, i (i)}<circle cx={c.x} cy={c.y} r={c.r} fill={wool} stroke={line} stroke-width="3" />{/each}
  {#each tuft as c, i (i)}<circle cx={c.x} cy={c.y} r={c.r - 2.6} fill={wool} />{/each}
</g>
<ellipse cx="100" cy="124" rx="13" ry="9" fill="#F2DDCB" />
<Eyes xs={[88, 112]} y={100} r={5.2} {happy} />
<path d="M95 121 q5 3 10 0" fill="none" stroke={faceLine} stroke-width="2.2" stroke-linecap="round" />
<path d="M100 123 v4 M100 127 q-4 3 -7 0 M100 127 q4 3 7 0" fill="none" stroke={faceLine} stroke-width="1.8" stroke-linecap="round" />
