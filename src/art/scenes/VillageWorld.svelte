<script lang="ts">
  // Het dorp: gebouwen langs een straat, in buurtjes met een straatnaambordje.
  // Scène 5980 × 1000, stoep op y = 800. Rechts het Diplomaplein met gebouwen die je
  // alleen met diploma's verdient. Hier woont niemand: je komt er iets doen.
  import { STREETS, VILLAGE_AREAS, type AreaDef, type AreaId } from '../../lib/catalog';
  import type { SaveData } from '../../lib/save';
  import AreaScene from './AreaScene.svelte';

  let { save, onarea, onhome }: { save: SaveData; onarea: (a: AreaDef) => void; onhome: () => void } = $props();
  const uid = $props.id();
  const line = '#5B4636';
  const GROUND = 800;

  const built = (id: AreaId) => save.areas.includes(id);
  const animalsIn = (id: AreaId) => save.animals.filter((a) => a.area === id);

  // Vorm van het dak per gebouw.
  const ROOF: Partial<Record<AreaId, 'gable' | 'step' | 'flat' | 'tower' | 'rainbow' | 'dome' | 'castle'>> = {
    regenbooghuis: 'rainbow',
    sterrenwacht: 'dome',
    kasteel: 'castle',
    dierenarts: 'gable',
    bakkerij: 'gable',
    school: 'tower',
    gymzaal: 'flat',
    bibliotheek: 'step',
    kapper: 'gable',
    ijssalon: 'flat',
  };
  const AWNING: Partial<Record<AreaId, [string, string]>> = {
    bakkerij: ['#B5604B', '#FFFCF6'],
    kapper: ['#C9607A', '#FFFCF6'],
    ijssalon: ['#7FA6B8', '#FFFCF6'],
  };

  /** Maten van een gevel: raam met het interieur erin, deur eronder. */
  function shape(a: AreaDef) {
    const { x, w } = a.box;
    const winW = w - 60;
    const winH = winW / 1.6;
    const h = 70 + winH + 150;
    const top = GROUND - h;
    return { x, w, top, h, win: { x: x + 30, y: top + 70, w: winW, h: winH }, door: { x: x + w / 2 - 38, y: GROUND - 116, w: 76, h: 116 } };
  }

  const trees = [
    { x: 40, r: 70 },
    { x: 1120, r: 40 },
    { x: 3490, r: 44 },
    { x: 4520, r: 70 },
    { x: 5940, r: 60 },
  ];
  const lamps = [725, 1635, 2585, 3015, 4005, 5045, 5420];
  /** blauwe straatnaambordjes (het Diplomaplein heeft een eigen bord) */
  const signs = STREETS.filter((st) => st.id !== 'diploma');
  const RAINBOW = ['#F4A6B8', '#F7C59F', '#FBE7A6', '#B9E2C8', '#9CC9E6', '#B5A0D4'];
  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;
</script>

<svg viewBox="0 0 5980 1000" preserveAspectRatio="xMidYMax meet" class="world">
  <defs>
    <linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="760">
      <stop offset="0" stop-color="#9FCDE6" />
      <stop offset=".75" stop-color="#E6EFE6" />
    </linearGradient>
    <pattern id="{uid}-cobbles" width="60" height="30" patternUnits="userSpaceOnUse">
      <rect width="60" height="30" fill="#D8D0C4" />
      <path d="M0 29 H60 M30 0 V15 M0 15 H60 M0 15 V29 M60 15 V29" stroke="#BEB4A6" stroke-width="3" />
    </pattern>
  </defs>

  <rect x="-3000" y="-3000" width="12000" height="3800" fill="url(#{uid}-sky)" />
  <circle cx="3900" cy="150" r="70" fill="#FBE7A6" />
  <g class="clouds" fill="#fff" opacity=".9">
    <path d="M500 150 a34 34 0 0 1 62 -20 a40 40 0 0 1 74 12 a30 30 0 0 1 4 56 h-132 a26 26 0 0 1 -8 -48 z" />
    <path d="M1700 110 a28 28 0 0 1 50 -16 a32 32 0 0 1 60 10 a24 24 0 0 1 3 44 h-106 a21 21 0 0 1 -7 -38 z" />
    <path d="M2800 170 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
    <path d="M4300 120 a28 28 0 0 1 50 -16 a32 32 0 0 1 60 10 a24 24 0 0 1 3 44 h-106 a21 21 0 0 1 -7 -38 z" />
    <path d="M5300 180 a30 30 0 0 1 54 -18 a36 36 0 0 1 66 10 a26 26 0 0 1 4 50 h-118 a24 24 0 0 1 -6 -42 z" />
  </g>
  <path d="M-3000 640 Q400 520 1100 600 T2500 580 T7600 600 V900 H-3000 Z" fill="#B7CFA0" />
  <path d="M-3000 700 Q800 640 1800 690 T7600 680 V900 H-3000 Z" fill="#A9C98A" />

  {#each trees as t (t.x)}
    <rect x={t.x - 9} y={GROUND - t.r * 1.6} width="18" height={t.r * 1.6} fill="#6E4B33" />
    <circle cx={t.x} cy={GROUND - t.r * 1.9} r={t.r} fill="#7FA86E" stroke="#4F7A48" stroke-width="4" />
    <circle cx={t.x - t.r * 0.3} cy={GROUND - t.r * 2.1} r={t.r * 0.35} fill="#9CC08A" />
  {/each}

  <!-- terug naar huis -->
  <g class="spot" role="button" tabindex="-1" onclick={onhome} onkeydown={() => {}}>
    <rect x="86" y="640" width="14" height="160" fill="#8C6A4E" stroke={line} stroke-width="3" />
    <path d="M30 650 H150 L170 676 L150 702 H30 Z" fill="#FFFCF6" stroke={line} stroke-width="4" stroke-linejoin="round" />
    <text x="96" y="686" text-anchor="middle" class="post">Naar huis</text>
  </g>

  <!-- Diplomaplein -->
  <g>
    <rect x="4584" y="600" width="14" height="200" fill="#8C6A4E" stroke={line} stroke-width="3" />
    <rect x="4510" y="560" width="160" height="92" rx="16" fill="#FFF7DE" stroke="#A0782A" stroke-width="4" />
    <text x="4590" y="600" text-anchor="middle" class="post">Diploma-</text>
    <text x="4590" y="632" text-anchor="middle" class="post">plein</text>
    <path d={star(4590, 540, 22)} fill="#F2C14E" stroke="#A0782A" stroke-width="3" />
    {#each RAINBOW as col, i (i)}
      <rect x={4520 + i * 24} y="648" width="20" height="8" rx="3" fill={col} />
    {/each}
  </g>

  <!-- straatnaambordjes -->
  {#each signs as st (st.id)}
    {@const w = st.name.length * 14 + 36}
    <g>
      <rect x={st.x - 6} y="610" width="12" height="190" fill="#3D4F5E" stroke="#2C3A46" stroke-width="3" />
      <rect x={st.x - w / 2} y="586" width={w} height="56" rx="10" fill="#3D5A80" stroke="#26394F" stroke-width="4" />
      <rect x={st.x - w / 2 + 6} y="592" width={w - 12} height="44" rx="6" fill="none" stroke="#FFFCF6" stroke-width="2.5" />
      <text x={st.x} y="624" text-anchor="middle" class="street">{st.name}</text>
    </g>
  {/each}

  {#each VILLAGE_AREAS as a (a.id)}
    {@const isBuilt = built(a.id)}
    <g class="spot" role="button" tabindex="-1" onclick={() => onarea(a)} onkeydown={() => {}}>
      {#if a.kind === 'outdoor'}
        {@const bw = a.box.w}
        {@const bh = bw / 2.86}
        {@const by = GROUND - bh}
        {#if isBuilt}
          <AreaScene area={a.id} placed={save.placed[a.id]} animals={animalsIn(a.id)} mini x={a.box.x} y={by} width={bw} height={bh} />
        {:else}
          <rect x={a.box.x} y={by} width={bw} height={bh} fill="#C9DDB4" opacity=".7" />
        {/if}
        <!-- doorzichtig in plaats van "none": het plaatje eronder vangt geen tikken, deze wel -->
        <rect x={a.box.x} y={by} width={bw} height={bh} fill="transparent" stroke={line} stroke-width="4" stroke-dasharray={isBuilt ? undefined : '16 12'} />
        <!-- poortje met naam -->
        <g stroke={line} stroke-width="4">
          <rect x={a.box.x + 20} y={by - 120} width="16" height="130" fill="#8C6A4E" />
          <rect x={a.box.x + bw - 36} y={by - 120} width="16" height="130" fill="#8C6A4E" />
          <rect x={a.box.x + 6} y={by - 150} width={bw - 12} height="54" rx="14" fill={isBuilt ? '#FFFCF6' : '#F3EDE2'} />
        </g>
        <text x={a.box.x + bw / 2} y={by - 112} text-anchor="middle" class="name">{a.name}</text>
      {:else}
        {@const f = shape(a)}
        {@const c = a.facade!}
        {@const roof = ROOF[a.id] ?? 'gable'}
        <g class:ghost={!isBuilt}>
          <!-- dak -->
          <g stroke={line} stroke-width="5" stroke-linejoin="round">
            {#if roof === 'gable'}
              <path d="M{f.x - 24} {f.top + 10} L{f.x + f.w / 2} {f.top - f.w * 0.42} L{f.x + f.w + 24} {f.top + 10} Z" fill={c.roof} />
              <circle cx={f.x + f.w / 2} cy={f.top - f.w * 0.16} r="24" fill="#FFF7DE" />
            {:else if roof === 'step'}
              {@const s = f.w / 7}
              <path
                d="M{f.x} {f.top} V{f.top - 40} H{f.x + s} V{f.top - 80} H{f.x + 2 * s} V{f.top - 120} H{f.x + 3 * s} V{f.top - 160} H{f.x + 4 * s} V{f.top - 120} H{f.x + 5 * s} V{f.top - 80} H{f.x + 6 * s} V{f.top - 40} H{f.x + f.w} V{f.top} Z"
                fill={c.wall}
              />
              <circle cx={f.x + f.w / 2} cy={f.top - 70} r="26" fill="#FFF7DE" />
            {:else if roof === 'tower'}
              <rect x={f.x + f.w / 2 - 50} y={f.top - 130} width="100" height="140" fill={c.wall} />
              <path d="M{f.x + f.w / 2 - 66} {f.top - 126} L{f.x + f.w / 2} {f.top - 210} L{f.x + f.w / 2 + 66} {f.top - 126} Z" fill={c.roof} />
              <circle cx={f.x + f.w / 2} cy={f.top - 64} r="34" fill="#FFFCF6" />
              <path d="M{f.x + f.w / 2} {f.top - 64} V{f.top - 88} M{f.x + f.w / 2} {f.top - 64} H{f.x + f.w / 2 + 16}" stroke-linecap="round" />
              <path d="M{f.x - 20} {f.top + 10} L{f.x + 40} {f.top - 40} H{f.x + f.w - 40} L{f.x + f.w + 20} {f.top + 10} Z" fill={c.roof} />
            {:else if roof === 'rainbow'}
              {#each RAINBOW as col, i (i)}
                <path d="M{f.x + 6 + i * 14} {f.top + 4} A {f.w / 2 - 6 - i * 14} {f.w / 2 - 6 - i * 14} 0 0 1 {f.x + f.w - 6 - i * 14} {f.top + 4}" fill="none" stroke={col} stroke-width="16" />
              {/each}
              <path d="M{f.x - 30} {f.top + 10} a34 28 0 0 1 60 -12 a24 22 0 0 1 30 18 Z M{f.x + f.w - 60} {f.top + 10} a24 22 0 0 1 30 -18 a34 28 0 0 1 60 12 Z" fill="#fff" stroke-width="3.5" />
            {:else if roof === 'dome'}
              <path d="M{f.x + 20} {f.top + 4} A {f.w / 2 - 20} {f.w / 2 - 20} 0 0 1 {f.x + f.w - 20} {f.top + 4} Z" fill={c.roof} />
              <path d="M{f.x + f.w / 2 - 14} {f.top - f.w / 2 + 26} V{f.top + 4} H{f.x + f.w / 2 + 14} V{f.top - f.w / 2 + 26} Z" fill="#26394F" />
              <g transform="rotate(-30 {f.x + f.w / 2} {f.top - f.w / 2 + 40})">
                <rect x={f.x + f.w / 2 - 12} y={f.top - f.w / 2 - 30} width="24" height="80" rx="6" fill="#F2C14E" />
              </g>
              <path d={star(f.x + f.w / 2 + 90, f.top - f.w / 2 + 10, 16)} fill="#FBE7A6" stroke-width="2.5" />
              <path d={star(f.x + 40, f.top - 90, 10)} fill="#FBE7A6" stroke-width="2" />
            {:else if roof === 'castle'}
              {#each [f.x - 30, f.x + f.w - 50] as tx (tx)}
                <rect x={tx} y={f.top - 120} width="80" height={f.h + 120} fill={c.wall} />
                <path d="M{tx - 10} {f.top - 116} L{tx + 40} {f.top - 200} L{tx + 90} {f.top - 116} Z" fill={c.roof} />
                <path d="M{tx + 40} {f.top - 200} V{f.top - 244}" />
                <path d="M{tx + 40} {f.top - 244} L{tx + 74} {f.top - 232} L{tx + 40} {f.top - 220} Z" fill="#F2C14E" />
                <rect x={tx + 26} y={f.top - 70} width="28" height="44" rx="14" fill="#5B4636" />
              {/each}
              {#each Array.from({ length: 6 }, (_, i) => i) as i (i)}
                <rect x={f.x + 50 + i * ((f.w - 120) / 5) - 16} y={f.top - 30} width="32" height="40" fill={c.wall} />
              {/each}
            {:else}
              <rect x={f.x - 14} y={f.top - 24} width={f.w + 28} height="34" rx="6" fill={c.roof} />
            {/if}
          </g>
          <!-- gevel -->
          <rect x={f.x} y={f.top} width={f.w} height={f.h} fill={c.wall} stroke={line} stroke-width="5" />
          <rect x={f.x + 20} y={f.top + 14} width={f.w - 40} height="44" rx="12" fill="#FFFCF6" stroke={line} stroke-width="4" />
          <text x={f.x + f.w / 2} y={f.top + 46} text-anchor="middle" class="name" textLength={a.name.length > 10 ? f.w - 70 : undefined} lengthAdjust="spacingAndGlyphs">{a.name}</text>
          <!-- raam met binnenkant -->
          <rect x={f.win.x - 10} y={f.win.y - 10} width={f.win.w + 20} height={f.win.h + 20} rx="10" fill={c.trim} stroke={line} stroke-width="4" />
          {#if isBuilt}
            <AreaScene area={a.id} placed={save.placed[a.id]} animals={animalsIn(a.id)} mini x={f.win.x} y={f.win.y} width={f.win.w} height={f.win.h} />
          {:else}
            <rect x={f.win.x} y={f.win.y} width={f.win.w} height={f.win.h} fill="#9FB4C0" />
          {/if}
          <rect x={f.win.x} y={f.win.y} width={f.win.w} height={f.win.h} fill="none" stroke={line} stroke-width="4" />
          {#if AWNING[a.id]}
            {@const aw = AWNING[a.id]!}
            {@const n = 6}
            {#each Array.from({ length: n }, (_, i) => i) as i (i)}
              {@const sx = f.win.x - 16 + (i * (f.win.w + 32)) / n}
              {@const sw = (f.win.w + 32) / n}
              <path d="M{sx} {f.win.y - 8} H{sx + sw} V{f.win.y + 22} Q{sx + sw / 2} {f.win.y + 42} {sx} {f.win.y + 22} Z" fill={aw[i % 2]} stroke={line} stroke-width="3" stroke-linejoin="round" />
            {/each}
          {/if}
          <!-- deur -->
          <rect x={f.door.x} y={f.door.y} width={f.door.w} height={f.door.h} rx="10" fill={c.trim} stroke={line} stroke-width="4" />
          <rect x={f.door.x + 14} y={f.door.y + 14} width={f.door.w - 28} height="36" rx="6" fill="#FFF7DE" stroke={line} stroke-width="3" />
          <circle cx={f.door.x + f.door.w - 16} cy={f.door.y + 70} r="5" fill="#F2CC8F" />
          {#each [f.x + 34, f.x + f.w - 34] as px (px)}
            <rect x={px - 22} y={GROUND - 60} width="44" height="60" rx="6" fill="#B5604B" stroke={line} stroke-width="3" />
            <circle cx={px} cy={GROUND - 74} r="22" fill="#7FA86E" stroke="#4F7A48" stroke-width="3" />
          {/each}
        </g>
      {/if}
      {#if !isBuilt}
        {@const cx = a.box.x + a.box.w / 2}
        {@const cy = a.kind === 'outdoor' ? GROUND - 70 : shape(a).win.y + shape(a).win.h / 2}
        <g transform="translate({cx} {cy})">
          {#if a.diplomas}
            <rect x="-140" y="-56" width="280" height="112" rx="20" fill="#FFF7DE" stroke="#A0782A" stroke-width="4" />
            <text y="-14" text-anchor="middle" class="sign">Verdienen met</text>
            <circle cx="-96" cy="22" r="17" fill="#F2C14E" stroke="#A0782A" stroke-width="3" />
            <path d={star(-96, 22, 10)} fill="#FFFCF6" />
            <text x="16" y="33" text-anchor="middle" class="price">{a.diplomas} diploma's</text>
          {:else}
            <rect x="-110" y="-50" width="220" height="100" rx="20" fill="#FFFCF6" stroke={line} stroke-width="4" />
            <text y="-10" text-anchor="middle" class="sign">Bouwen</text>
            <circle cx="-40" cy="22" r="15" fill="#F2C14E" stroke="#A0782A" stroke-width="3" />
            <text x="-18" y="33" class="price">{a.price}</text>
          {/if}
        </g>
      {/if}
    </g>
  {/each}

  <!-- stoep en straat -->
  <rect x="-3000" y={GROUND} width="12000" height="40" fill="url(#{uid}-cobbles)" />
  <rect x="-3000" y={GROUND} width="12000" height="6" fill="#A99C86" />
  <rect x="-3000" y={GROUND + 40} width="12000" height="200" fill="#8F8A86" />
  <rect x="-3000" y={GROUND + 40} width="12000" height="8" fill="#77716C" />
  {#each Array.from({ length: 44 }, (_, i) => i) as i (i)}
    <rect x={i * 140} y={GROUND + 104} width="80" height="12" rx="6" fill="#F4F1EA" />
  {/each}
  {#each lamps as x (x)}
    <g stroke="#2C3A46" stroke-width="4" stroke-linejoin="round">
      <rect x={x - 6} y={GROUND - 250} width="12" height="250" fill="#3D4F5E" />
      <path d="M{x - 26} {GROUND - 250} H{x + 26} L{x + 18} {GROUND - 300} H{x - 18} Z" fill="#FBE7A6" />
      <path d="M{x - 30} {GROUND - 298} L{x} {GROUND - 322} L{x + 30} {GROUND - 298} Z" fill="#3D4F5E" />
    </g>
  {/each}
</svg>

<style>
  .world {
    display: block;
    height: 100%;
    width: min(calc(100dvh * 5.98), calc(130vw * 5.98));
  }
  .spot {
    cursor: pointer;
  }
  .ghost {
    opacity: 0.45;
    filter: grayscale(0.6);
  }
  .name {
    font: 700 30px var(--font);
    fill: #3f3229;
  }
  .post {
    font: 700 24px var(--font);
    fill: #3f3229;
  }
  .street {
    font: 700 24px var(--font);
    fill: #fffcf6;
  }
  .sign {
    font: 700 30px var(--font);
    fill: #3f3229;
  }
  .price {
    font: 700 32px var(--font);
    fill: #3f3229;
  }
  .clouds {
    animation: drift 34s ease-in-out infinite alternate;
  }
  @keyframes drift {
    to {
      transform: translateX(180px);
    }
  }
</style>
