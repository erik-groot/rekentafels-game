<script lang="ts">
  // Het hele dierenhuis met alle buitenverblijven. Scène 3490 × 1140 (vanaf y = -140, voor de zolder
  // in het hoge dak). Elk dier mag in elke kamer en elk buitenverblijf wonen.
  import { HOUSE_AREAS as AREAS, type AreaDef, type AreaId } from '../../lib/catalog';
  import type { SaveData } from '../../lib/save';
  import AreaScene from './AreaScene.svelte';

  let { save, onarea }: { save: SaveData; onarea: (a: AreaDef) => void } = $props();
  const uid = $props.id();
  const line = '#5B4636';

  const built = (id: AreaId) => save.areas.includes(id);
  const animalsIn = (id: AreaId) => save.animals.filter((a) => a.area === id);

  const trees = [
    { x: 150, y: 560, r: 110, c: '#7FA86E' },
    { x: 330, y: 610, r: 80, c: '#8DB47A' },
    { x: 2080, y: 570, r: 120, c: '#7FA86E' },
    { x: 1900, y: 630, r: 70, c: '#8DB47A' },
    { x: 2330, y: 560, r: 100, c: '#5F8F57' },
    { x: 2500, y: 620, r: 74, c: '#6E9C62' },
    { x: 2850, y: 580, r: 96, c: '#A9C2B2' },
    { x: 2990, y: 630, r: 66, c: '#9DB8A6' },
    { x: 3230, y: 570, r: 104, c: '#7FA86E' },
    { x: 3420, y: 630, r: 72, c: '#8DB47A' },
  ];
  const big = (id: AreaId) => save.upgraded.includes(id);
</script>

{#snippet bigSign(x: number, y: number)}
  <g transform="translate({x} {y})">
    <rect width="104" height="36" rx="18" fill="#F2C14E" stroke="#A0782A" stroke-width="3" />
    <text x="52" y="25" text-anchor="middle" class="big">5 plekjes</text>
  </g>
{/snippet}

<svg viewBox="0 -140 3490 1140" preserveAspectRatio="xMidYMid meet" class="world">
  <defs>
    <linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="720">
      <stop offset="0" stop-color="#9FCDE6" />
      <stop offset=".7" stop-color="#E6EFE6" />
      <stop offset="1" stop-color="#F5EBD6" />
    </linearGradient>
    <linearGradient id="{uid}-lawn" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="1000">
      <stop offset="0" stop-color="#A9C98A" />
      <stop offset="1" stop-color="#86AE68" />
    </linearGradient>
    <pattern id="{uid}-shingles" width="60" height="36" patternUnits="userSpaceOnUse">
      <rect width="60" height="36" fill="#B5604B" />
      <path d="M0 34 Q15 22 30 34 Q45 22 60 34" fill="none" stroke="#9C4D3B" stroke-width="3" />
    </pattern>
    <pattern id="{uid}-planks" width="400" height="40" patternUnits="userSpaceOnUse">
      <rect width="400" height="40" fill="#9C7A58" />
      <path d="M0 38 H400 M120 0 V38 M300 0 V38" stroke="#7A5A3E" stroke-width="3" />
    </pattern>
    <pattern id="{uid}-bricks" width="80" height="40" patternUnits="userSpaceOnUse">
      <rect width="80" height="40" fill="#5A4A42" />
      <path d="M0 20 H80 M40 0 V20 M0 20 V40 M80 20 V40" stroke="#4A3C35" stroke-width="3" />
    </pattern>
  </defs>

  <!-- lucht en achtergrond -->
  <rect x="-2000" y="-2000" width="7600" height="2800" fill="url(#{uid}-sky)" />
  <circle cx="2050" cy="80" r="70" fill="#FBE7A6" />
  <g fill="#fff" opacity=".85" class="clouds">
    <path d="M300 180 a40 40 0 0 1 70 -26 a48 48 0 0 1 88 14 a34 34 0 0 1 6 68 h-156 a32 32 0 0 1 -8 -56 z" />
    <path d="M1600 120 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
  </g>
  <path d="M-2000 700 Q200 560 700 650 T1500 620 T2600 640 T3400 650 T5600 660 V900 H-2000 Z" fill="#B7CFA0" />
  {#each trees as t, i (i)}
    <rect x={t.x - 12} y={t.y + t.r * 0.6} width="24" height={t.r * 0.9} fill="#6E4B33" />
    <circle cx={t.x} cy={t.y} r={t.r} fill={t.c} stroke="#4F7A48" stroke-width="4" />
    <circle cx={t.x - t.r * 0.35} cy={t.y - t.r * 0.3} r={t.r * 0.35} fill="#fff" opacity=".12" />
  {/each}
  <rect x="-2000" y="700" width="7600" height="2000" fill="url(#{uid}-lawn)" />

  <!-- buitenverblijven -->
  {#each AREAS.filter((a) => a.kind === 'outdoor') as a (a.id)}
    <g class="spot" role="button" tabindex="-1" onclick={() => onarea(a)} onkeydown={() => {}}>
      {#if built(a.id)}
        <rect x={a.box.x - 6} y={a.box.y - 6} width={a.box.w + 12} height={a.box.h + 12} rx="26" fill="#7E9F62" />
        <AreaScene area={a.id} placed={save.placed[a.id]} animals={animalsIn(a.id)} mini x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} preserve="xMidYMid slice" />
        <rect x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} rx="22" fill="transparent" stroke="#6E9A5B" stroke-width="6" />
        <g transform="translate({a.box.x + 18} {a.box.y - 18})">
          <rect width={a.name.length * 15 + 34} height="40" rx="20" fill="#FFFCF6" stroke={line} stroke-width="3" />
          <text x={(a.name.length * 15 + 34) / 2} y="28" text-anchor="middle" class="label">{a.name}</text>
          {#if big(a.id)}{@render bigSign(a.name.length * 15 + 42, 2)}{/if}
        </g>
      {:else}
        <rect x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} rx="22" fill="#9DBE7E" stroke="#7E9F62" stroke-width="5" stroke-dasharray="18 12" />
        {#each Array.from({ length: 9 }, (_, k) => k) as k (k)}
          <path d="M{a.box.x + 30 + k * 42} {a.box.y + a.box.h - 20} q-6 -30 -2 -50 M{a.box.x + 40 + k * 42} {a.box.y + a.box.h - 20} q8 -26 4 -44" stroke="#6E9A5B" stroke-width="5" fill="none" stroke-linecap="round" />
        {/each}
        <g transform="translate({a.box.x + a.box.w / 2} {a.box.y + 30})">
          <rect x="-8" y="20" width="16" height="70" fill="#8C6A4E" />
          <rect x="-96" y="-26" width="192" height="58" rx="10" fill="#C9995F" stroke="#6E4B33" stroke-width="4" />
          <text y="2" text-anchor="middle" class="sign-small">{a.name}</text>
          <text y="24" text-anchor="middle" class="sign-price">{a.price} muntjes</text>
        </g>
      {/if}
    </g>
  {/each}

  <!-- het huis -->
  <g>
    <rect x="860" y="860" width="880" height="34" rx="6" fill="#A89C90" stroke={line} stroke-width="4" />
    <rect x="870" y="320" width="860" height="550" fill="#F1E2C8" stroke={line} stroke-width="5" />
    <rect x="870" y="580" width="860" height="20" fill="#A9774F" stroke={line} stroke-width="4" />
    <rect x="1290" y="320" width="20" height="550" fill="#E6D3B2" stroke={line} stroke-width="4" />
    <!-- hoog dak met de zolder erin -->
    <rect x="1570" y="10" width="70" height="200" fill="#A15A48" stroke={line} stroke-width="4" />
    <rect x="1560" y="-2" width="90" height="22" rx="4" fill="#8A4A3B" stroke={line} stroke-width="4" />
    <path d="M820 336 L1300 -116 L1780 336 Z" fill="url(#{uid}-shingles)" stroke={line} stroke-width="5" stroke-linejoin="round" />
    <path d="M800 340 L1300 -126 L1800 340" fill="none" stroke="#8A4A3B" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="1084" y="56" width="432" height="268" rx="8" fill="#8A4A3B" stroke={line} stroke-width="5" />
    <!-- bordje -->
    <g transform="translate(1300 930)">
      <rect x="-8" y="-10" width="16" height="70" fill="#8C6A4E" />
      <rect x="-150" y="-50" width="300" height="64" rx="14" fill="#FFFCF6" stroke={line} stroke-width="4" />
      <text y="-8" text-anchor="middle" class="house-name" textLength={save.settings.houseName.length > 14 ? 270 : undefined} lengthAdjust="spacingAndGlyphs">{save.settings.houseName}</text>
    </g>
  </g>

  {#each AREAS.filter((a) => a.kind === 'indoor') as a (a.id)}
    <g class="spot" role="button" tabindex="-1" onclick={() => onarea(a)} onkeydown={() => {}}>
      {#if built(a.id)}
        <AreaScene area={a.id} placed={save.placed[a.id]} animals={animalsIn(a.id)} mini x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} />
        <rect x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} fill="transparent" stroke={line} stroke-width="4" />
        <g transform="translate({a.box.x + 14} {a.box.y + 14})">
          <rect width={a.name.length * 14 + 30} height="36" rx="18" fill="#FFFCF6" opacity=".92" />
          <text x={(a.name.length * 14 + 30) / 2} y="25" text-anchor="middle" class="label small">{a.name}</text>
          {#if big(a.id)}{@render bigSign(a.name.length * 14 + 38, 0)}{/if}
        </g>
      {:else if a.theme === 'attic'}
        <rect x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} fill="url(#{uid}-planks)" stroke={line} stroke-width="4" />
        <circle cx={a.box.x + a.box.w / 2} cy={a.box.y + 70} r="46" fill="#F1E2C8" stroke={line} stroke-width="5" />
        <circle cx={a.box.x + a.box.w / 2} cy={a.box.y + 70} r="32" fill="#FBE7A6" stroke={line} stroke-width="4" />
        <path d="M{a.box.x + a.box.w / 2} {a.box.y + 38} V{a.box.y + 102} M{a.box.x + a.box.w / 2 - 32} {a.box.y + 70} H{a.box.x + a.box.w / 2 + 32}" stroke={line} stroke-width="4" />
      {:else}
        <rect x={a.box.x} y={a.box.y} width={a.box.w} height={a.box.h} fill="url(#{uid}-bricks)" stroke={line} stroke-width="4" />
        <path d="M{a.box.x} {a.box.y + a.box.h - 30} H{a.box.x + a.box.w}" stroke="#4A3C35" stroke-width="6" />
      {/if}
      {#if !built(a.id)}
        <g transform="translate({a.box.x + a.box.w / 2} {a.box.y + a.box.h / 2 + (a.theme === 'attic' ? 50 : 0)})">
          <rect x="-110" y="-46" width="220" height="92" rx="18" fill="#FFFCF6" opacity=".95" />
          <text y="-8" text-anchor="middle" class="sign-small dark">{a.name} bouwen</text>
          <circle cx="-46" cy="20" r="14" fill="#F2C14E" stroke="#A0782A" stroke-width="3" />
          <text x="-24" y="30" class="sign-price dark">{a.price}</text>
        </g>
      {/if}
    </g>
  {/each}
</svg>

<style>
  .world {
    display: block;
    height: 100%;
    /* Liggend: vul de hoogte. Staand: huis in het midden, lucht erboven en gras eronder,
       zodat het naambord niet onder de knoppen valt. */
    width: min(calc(100dvh * 3.061), calc(88vw * 3.061));
  }
  .spot {
    cursor: pointer;
  }
  .label {
    font: 700 24px var(--font);
    fill: #3f3229;
  }
  .label.small {
    font-size: 21px;
  }
  .sign-small {
    font: 700 22px var(--font);
    fill: #fffcf6;
  }
  .sign-price {
    font: 600 19px var(--font);
    fill: #fbe7c4;
  }
  .sign-small.dark {
    fill: #3f3229;
    font-size: 24px;
  }
  .sign-price.dark {
    fill: #3f3229;
    font-size: 28px;
    font-weight: 700;
  }
  .big {
    font: 700 18px var(--font);
    fill: #3f3229;
  }
  .house-name {
    font: 700 34px var(--font);
    fill: #b5604b;
  }
  .clouds {
    animation: drift 30s ease-in-out infinite alternate;
  }
  @keyframes drift {
    to {
      transform: translateX(160px);
    }
  }
</style>
