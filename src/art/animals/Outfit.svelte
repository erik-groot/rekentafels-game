<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Effect, Outfit, Species } from '../../lib/catalog';

  /** Waar het hoofd zit in de tekening (200 × 240): bovenkant, midden en halve breedte; en de nek. */
  export interface Anchor {
    top: number;
    cx: number;
    half: number;
    neck: number;
    /** hoogte van de ogen en de afstand tussen de ogen (voor een masker) */
    eyes: number;
    gap: number;
  }
  const DEFAULT: Anchor = { top: 64, cx: 100, half: 46, neck: 150, eyes: 100, gap: 40 };
  const ANCHORS: Partial<Record<Species, Partial<Anchor>>> = {
    bunny: { top: 68, half: 40, neck: 146 },
    kitten: { top: 60, neck: 146 },
    puppy: { top: 56, neck: 142 },
    fawn: { top: 74, half: 36, neck: 154 },
    piglet: { top: 66, half: 48, neck: 152, eyes: 100, gap: 44 },
    penguin: { top: 64, half: 50, neck: 156 },
    owl: { top: 62, half: 44, neck: 150 },
    lamb: { top: 58, half: 40, neck: 150 },
    elephant: { top: 64, half: 42, neck: 148 },
    polarbear: { top: 64, half: 48, neck: 150 },
    // gecontroleerd met de accessoireproef in de stijlgids (#stijl)
    hedgehog: { eyes: 124, gap: 34, neck: 170 },
    hamster: { neck: 156 },
    calf: { neck: 158 },
    foal: { neck: 160 },
    panda: { neck: 152 },
  };
  export const anchorOf = (sp: Species): Anchor => ({ ...DEFAULT, ...ANCHORS[sp] });
</script>

<script lang="ts">
  // Kostuums, accessoires en glinsters voor de bijzondere diplomadieren.
  // layer="back" komt achter het dier (cape, vleugels), layer="front" ervoor (hoedjes, helm).
  let {
    base,
    outfit = [],
    effect,
    tint = '#C9607A',
    layer,
  }: { base: Species; outfit?: Outfit[]; effect?: Effect; tint?: string; layer: 'back' | 'front' } = $props();

  const a = $derived(anchorOf(base));
  const has = (o: Outfit) => outfit.includes(o);
  const line = '#5B4636';
  const L = { stroke: line, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`;
  const SPARKLES = [
    { x: 22, y: 70, r: 11, d: 0 },
    { x: 182, y: 96, r: 9, d: 0.7 },
    { x: 172, y: 30, r: 7, d: 1.3 },
    { x: 30, y: 168, r: 8, d: 1.9 },
    { x: 176, y: 186, r: 10, d: 0.4 },
    { x: 46, y: 24, r: 6, d: 1.1 },
  ];
  const FLAKES = [
    { x: 24, y: 40, d: 0 },
    { x: 178, y: 60, d: 1.2 },
    { x: 40, y: 140, d: 2.1 },
    { x: 168, y: 150, d: 0.6 },
    { x: 104, y: -6, d: 1.6 },
  ];
  const sparkleColor = $derived(effect === 'gold' ? '#FFF3B0' : effect === 'rainbow' ? '#FFFFFF' : '#FFE27A');
</script>

{#if layer === 'back'}
  {#if effect === 'rainbow'}
    <g opacity=".9">
      {#each ['#F4A6B8', '#F7C59F', '#FBE7A6', '#B9E2C8', '#9CC9E6', '#B5A0D4'] as col, i (i)}
        <path d="M{8 + i * 9} 214 A {92 - i * 9} {92 - i * 9} 0 0 1 {192 - i * 9} 214" fill="none" stroke={col} stroke-width="10" />
      {/each}
      <path d="M-6 214 a 22 18 0 0 1 40 -4 a 16 14 0 0 1 14 18 h-52 z M156 214 a 22 18 0 0 1 40 -4 a 16 14 0 0 1 14 18 h-52 z" fill="#fff" stroke="#C9D8E4" stroke-width="2.5" />
    </g>
  {/if}
  {#if has('wings')}
    <g class="wing-flutter">
      <path d="M78 150 C 40 100 6 110 10 140 C 14 166 50 172 80 164 Z" fill="#E9F4FB" opacity=".92" {...L} />
      <path d="M80 168 C 50 176 22 196 34 212 C 46 226 72 206 84 180 Z" fill="#F6E4F3" opacity=".92" {...L} />
      <path d="M122 150 C 160 100 194 110 190 140 C 186 166 150 172 120 164 Z" fill="#E9F4FB" opacity=".92" {...L} />
      <path d="M120 168 C 150 176 178 196 166 212 C 154 226 128 206 116 180 Z" fill="#F6E4F3" opacity=".92" {...L} />
      <path d="M30 136 C 46 132 60 138 74 152 M170 136 C 154 132 140 138 126 152" fill="none" stroke="#B7D3E6" stroke-width="3" stroke-linecap="round" />
    </g>
  {/if}
  {#if has('cape')}
    <g class="cape">
      <path
        d="M{a.cx - 36} {a.neck - 6} C {a.cx - 60} {a.neck + 30} {a.cx - 74} {a.neck + 60} {a.cx - 76} 226 Q {a.cx} 238 {a.cx + 76} 226 C {a.cx + 74} {a.neck + 60} {a.cx + 60} {a.neck + 30} {a.cx + 36} {a.neck - 6} Z"
        fill={tint}
        {...L}
      />
      <path d="M{a.cx - 60} {a.neck + 40} C {a.cx - 66} {a.neck + 56} {a.cx - 70} 200 {a.cx - 70} 222" fill="none" stroke="#fff" stroke-width="5" opacity=".25" stroke-linecap="round" />
    </g>
  {/if}
{:else}
  {#if has('bow')}
    <g transform="translate({a.cx} {a.neck - 4})">
      <path d="M0 0 L -26 -14 Q -32 0 -26 14 Z" fill={tint} {...L} />
      <path d="M0 0 L 26 -14 Q 32 0 26 14 Z" fill={tint} {...L} />
      <circle r="7" fill={tint} {...L} />
      <circle cx="-3" cy="-3" r="2.5" fill="#fff" opacity=".6" />
    </g>
  {/if}
  {#if has('cape')}
    <!-- sluiting van de cape -->
    <circle cx={a.cx - 30} cy={a.neck - 4} r="7" fill="#F2C14E" {...L} />
    <circle cx={a.cx + 30} cy={a.neck - 4} r="7" fill="#F2C14E" {...L} />
  {/if}
  {#if has('mask')}
    <path
      fill-rule="evenodd"
      d="M{a.cx - a.gap / 2 - 20} {a.eyes - 12} Q{a.cx} {a.eyes - 20} {a.cx + a.gap / 2 + 20} {a.eyes - 12} L{a.cx + a.gap / 2 + 24} {a.eyes + 6} Q{a.cx + a.gap / 2} {a.eyes + 16} {a.cx + 6} {a.eyes + 6} Q{a.cx} {a.eyes + 2} {a.cx - 6} {a.eyes + 6} Q{a.cx - a.gap / 2} {a.eyes + 16} {a.cx - a.gap / 2 - 24} {a.eyes + 6} Z
         M{a.cx - a.gap / 2 - 10} {a.eyes} a10 9 0 1 0 20 0 a10 9 0 1 0 -20 0 Z M{a.cx + a.gap / 2 - 10} {a.eyes} a10 9 0 1 0 20 0 a10 9 0 1 0 -20 0 Z"
      fill={tint}
      stroke="#1F3D66"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <path d="M{a.cx - a.gap / 2 - 22} {a.eyes - 6} q-14 -2 -20 6 M{a.cx - a.gap / 2 - 22} {a.eyes} q-12 4 -16 14" fill="none" stroke={tint} stroke-width="5" stroke-linecap="round" />
  {/if}
  {#if has('flowers')}
    <g>
      {#each [-1, -0.6, -0.2, 0.2, 0.6, 1] as t, i (i)}
        {@const fx = a.cx + t * (a.half + 4)}
        {@const fy = a.top + 14 - Math.cos(t * 1.2) * 14}
        {@const col = ['#F4A6B8', '#FBE7A6', '#B5A0D4', '#F4A6B8', '#9CD3C5', '#FBE7A6'][i]}
        <path d="M{fx - 16} {fy + 4} q 8 -8 16 -4" fill="none" stroke="#7FA86E" stroke-width="5" stroke-linecap="round" />
        {#each [0, 72, 144, 216, 288] as r (r)}
          <ellipse cx={fx} cy={fy - 6} rx="5" ry="7" fill={col} stroke={line} stroke-width="1.6" transform="rotate({r} {fx} {fy})" />
        {/each}
        <circle cx={fx} cy={fy} r="4" fill="#F2C14E" stroke={line} stroke-width="1.6" />
      {/each}
    </g>
  {/if}
  {#if has('crown') || has('ice-crown')}
    {@const ice = has('ice-crown')}
    {@const fill = ice ? '#DDF1FB' : '#F2C14E'}
    {@const edge = ice ? '#5E8FB0' : '#A0782A'}
    <g transform="translate({a.cx} {a.top + 6})">
      <path d="M-30 0 L -34 -34 L -16 -16 L 0 -42 L 16 -16 L 34 -34 L 30 0 Z" fill={fill} stroke={edge} stroke-width="3.5" stroke-linejoin="round" />
      <rect x="-31" y="-6" width="62" height="10" rx="4" fill={fill} stroke={edge} stroke-width="3.5" />
      <circle cx="0" cy="-1" r="4.5" fill={ice ? '#9CC9E6' : '#E07A5F'} />
      <circle cx="-18" cy="-1" r="3.2" fill={ice ? '#B5A0D4' : '#81B29A'} />
      <circle cx="18" cy="-1" r="3.2" fill={ice ? '#B5A0D4' : '#81B29A'} />
      <circle cx="0" cy="-42" r="4" fill={ice ? '#fff' : '#FBE7A6'} stroke={edge} stroke-width="2" />
      <path d="M-24 -10 L -26 -24" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round" />
    </g>
  {/if}
  {#if has('pirate')}
    <g transform="translate({a.cx} {a.top + 8}) rotate(-6)">
      <path d="M-62 -2 Q -40 -20 -30 -34 Q 0 -58 30 -34 Q 40 -20 62 -2 Q 0 -18 -62 -2 Z" fill="#33404F" stroke="#1F2833" stroke-width="3.5" stroke-linejoin="round" />
      <path d="M-56 -4 Q 0 -20 56 -4" fill="none" stroke="#F2C14E" stroke-width="4" stroke-linecap="round" />
      <!-- vrolijk doodshoofdje -->
      <circle cx="0" cy="-34" r="9" fill="#FFFCF6" />
      <rect x="-5" y="-28" width="10" height="6" rx="2" fill="#FFFCF6" />
      <circle cx="-3.5" cy="-35" r="2" fill="#33404F" />
      <circle cx="3.5" cy="-35" r="2" fill="#33404F" />
      <path d="M-11 -20 L 11 -12 M 11 -20 L -11 -12" stroke="#FFFCF6" stroke-width="3.5" stroke-linecap="round" />
    </g>
  {/if}
  {#if has('wizard') || has('party')}
    {@const wiz = has('wizard')}
    <g transform="translate({a.cx + 6} {a.top + 8}) rotate({wiz ? 10 : -12})">
      {#if wiz}
        <ellipse cx="0" cy="0" rx="46" ry="10" fill="#5B4A9E" stroke="#352A66" stroke-width="3.5" />
        <path d="M-30 -2 Q -16 -50 6 -92 Q 10 -98 14 -92 Q 20 -50 30 -2 Z" fill="#6E5BB8" stroke="#352A66" stroke-width="3.5" stroke-linejoin="round" />
        <path d={star(-6, -36, 7)} fill="#FBE7A6" />
        <path d={star(10, -62, 5)} fill="#FBE7A6" />
        <circle cx="4" cy="-16" r="3" fill="#FBE7A6" />
        <path d="M-28 -6 Q 0 4 28 -6" fill="none" stroke="#F2C14E" stroke-width="5" />
      {:else}
        <path d="M-24 0 L 0 -66 L 24 0 Z" fill="#FBE7A6" stroke={line} stroke-width="3.5" stroke-linejoin="round" />
        <path d="M-17 -18 L 17 -18 L 20 -10 L -20 -10 Z M -9 -42 L 9 -42 L 12 -34 L -12 -34 Z" fill={tint} />
        <circle cx="-8" cy="-4" r="3" fill="#81B29A" /><circle cx="10" cy="-26" r="3" fill="#7FA6B8" />
        <circle cx="0" cy="-68" r="9" fill="#F4A6B8" stroke={line} stroke-width="3" />
      {/if}
    </g>
  {/if}
  {#if has('helmet')}
    <g>
      <circle cx={a.cx} cy={a.top + 46} r={a.half + 22} fill="#DDF1FB" opacity=".28" stroke="#8FB3C9" stroke-width="5" />
      <path d="M{a.cx - a.half - 4} {a.top + 30} A {a.half + 14} {a.half + 14} 0 0 1 {a.cx - 10} {a.top - 14}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8" />
      <circle cx={a.cx + a.half + 18} cy={a.top + 20} r="6" fill="#E07A5F" stroke="#5D6B78" stroke-width="2.5" />
      <path d="M{a.cx + a.half + 18} {a.top + 14} V{a.top - 6}" stroke="#5D6B78" stroke-width="3" />
      <circle cx={a.cx + a.half + 18} cy={a.top - 8} r="4" fill="#F2C14E" />
    </g>
  {/if}
  {#if effect === 'sparkle' || effect === 'rainbow' || effect === 'gold'}
    {#each SPARKLES as s, i (i)}
      <path class="twinkle" style="--d:{s.d}s" d={star(s.x, s.y, s.r)} fill={effect === 'rainbow' ? ['#F4A6B8', '#FBE7A6', '#9CD3C5', '#B5A0D4', '#9CC9E6', '#F2C14E'][i] : sparkleColor} stroke={effect === 'rainbow' ? '#fff' : '#C9A227'} stroke-width="1.5" />
    {/each}
  {/if}
  {#if effect === 'snow'}
    {#each FLAKES as f, i (i)}
      <g class="flake" style="--d:{f.d}s" transform="translate({f.x} {f.y})">
        <path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke="#fff" stroke-width="3" stroke-linecap="round" />
        <path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke="#9CC9E6" stroke-width="1.2" stroke-linecap="round" />
      </g>
    {/each}
  {/if}
{/if}

<style>
  .twinkle {
    transform-box: fill-box;
    transform-origin: center;
    animation: twinkle 1.8s ease-in-out infinite;
    animation-delay: var(--d);
  }
  .flake {
    animation: drift 3.2s ease-in-out infinite;
    animation-delay: var(--d);
  }
  .wing-flutter :global(path) {
    transform-box: view-box;
  }
  @keyframes twinkle {
    0%,
    100% {
      transform: scale(1) rotate(0);
      opacity: 1;
    }
    50% {
      transform: scale(0.4) rotate(45deg);
      opacity: 0.5;
    }
  }
  @keyframes drift {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 4px 10px;
    }
  }
</style>
