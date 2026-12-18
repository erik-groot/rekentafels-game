<script lang="ts">
  // Speeltuin: sleep een maatje naar de schommel (tik om te duwen), de glijbaan (tik: daar
  // gaat ie), de wip (twee maatjes, tik om te wippen) of de zandbak (tik om te graven; soms
  // een lolly voor je mandje). Per toestel per dier één keer per dag een hartje.
  import { onDestroy } from 'svelte';
  import { cubicIn, cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import Produce from '../../art/treats/Produce.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { game, play } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { companionsOf, TOYS, type Toy } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  const mates = $derived(companionsOf(game));
  let say = $state('Sleep een maatje naar de schommel, de glijbaan, de wip of de zandbak!');
  let mood = $state(0);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  // ---------------------------------------------------------------- wie zit waar
  const TOY_IDS = TOYS.map((t) => t.id);
  let at: Record<Toy, string[]> = $state({ schommel: [], glijbaan: [], wip: [], zandbak: [] });
  let rewarded: Record<Toy, boolean> = $state({ schommel: false, glijbaan: false, wip: false, zandbak: false });
  let count: Record<Toy, number> = $state({ schommel: 0, glijbaan: 0, wip: 0, zandbak: 0 });
  const placeOf = (id: string) => TOY_IDS.find((t) => at[t].includes(id)) ?? null;
  const mate = (id: string) => mates.find((a) => a.id === id)!;
  const toyName = (t: Toy) => TOYS.find((x) => x.id === t)!.name.toLowerCase();

  function put(id: string, toy: Toy) {
    const from = placeOf(id);
    if (from === toy) return;
    if (from) at[from] = at[from].filter((x) => x !== id);
    at[toy] = [...at[toy], id].slice(toy === 'wip' ? -2 : -1);
    rewarded[toy] = false;
    count[toy] = 0;
    if (from) {
      rewarded[from] = false;
      count[from] = 0;
    }
    if (toy === 'glijbaan') slide.set(0, { duration: 0 });
    if (toy === 'zandbak') lolly = false;
    sfx.pop();
    const n = mate(id).name;
    say =
      toy === 'schommel'
        ? `${n} zit op de schommel. Tik op de schommel om te duwen!`
        : toy === 'glijbaan'
          ? `${n} staat boven op de glijbaan. Tik op de glijbaan: daar gaat ie!`
          : toy === 'zandbak'
            ? `${n} zit in de zandbak. Tik op het zand om te graven!`
            : at.wip.length < 2
              ? `${n} zit op de wip. Zet er nog een maatje aan de andere kant!`
              : 'Tik op de wip om te wippen!';
  }

  function reward(toy: Toy, ids: string[]) {
    if (rewarded[toy]) return;
    rewarded[toy] = true;
    mood++;
    let got = 0;
    let treasure = false;
    for (const id of ids) {
      const r = play(id, toy);
      if (!r.ok) continue;
      got += r.hearts;
      treasure ||= r.treasure;
      reacts[id] = { kind: 'love', hearts: r.hearts || 1, n: ++rn };
    }
    const names = ids.map((id) => mate(id).name).join(' en ');
    if (treasure) {
      sfx.fanfare();
      lolly = true;
      say = `Een schat! ${names} vond een lolly. Hij zit in je mandje.`;
    } else {
      sfx.correct();
      say = got ? `Wat leuk! ${names} ${ids.length > 1 ? 'krijgen' : 'krijgt'} een hartje van de ${toyName(toy)}.` : `Nog een keer! ${names} ${ids.length > 1 ? 'vinden' : 'vindt'} de ${toyName(toy)} heerlijk.`;
    }
  }

  // ---------------------------------------------------------------- schommel
  let swingAngle = $state(0);
  let amp = 0;
  let phase = 0;
  let raf = 0;
  let lastT = 0;
  function loop(t: number) {
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
    lastT = t;
    phase += (dt * 2 * Math.PI) / 1.6;
    amp *= Math.pow(0.7, dt);
    swingAngle = amp * Math.sin(phase);
    if (amp > 0.4) raf = requestAnimationFrame(loop);
    else {
      swingAngle = 0;
      raf = 0;
      lastT = 0;
    }
  }
  function push() {
    sfx.key();
    amp = Math.min(30, amp + 11);
    if (!raf) raf = requestAnimationFrame(loop);
    count.schommel++;
    if (count.schommel === 3) reward('schommel', at.schommel);
    else if (count.schommel < 3) say = 'Hoger! Nog een duwtje!';
  }
  onDestroy(() => cancelAnimationFrame(raf));

  // ---------------------------------------------------------------- glijbaan
  const slide = new Tween(0, { duration: 1300, easing: cubicIn });
  let sliding = $state(false);
  const P = [
    [418, 246],
    [500, 296],
    [520, 520],
    [600, 548],
  ];
  const onSlide = $derived.by(() => {
    const t = slide.current;
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return { x: k.reduce((n, w, i) => n + w * P[i][0], 0), y: k.reduce((n, w, i) => n + w * P[i][1], 0) };
  });
  async function goSlide() {
    if (sliding) return;
    sliding = true;
    if (slide.current > 0) {
      say = 'Weer naar boven klimmen...';
      await slide.set(0, { duration: 700, easing: cubicOut });
    }
    sfx.squeak();
    await slide.set(1);
    sfx.plop();
    sliding = false;
    count.glijbaan++;
    reward('glijbaan', at.glijbaan);
    if (count.glijbaan > 1) say = 'Wiiie! Tik nog een keer!';
  }

  // ---------------------------------------------------------------- wip
  const seesaw = new Tween(-12, { duration: 450, easing: cubicOut });
  function wip() {
    if (at.wip.length < 2) {
      say = 'Voor de wip heb je twee maatjes nodig. Sleep er nog een heen!';
      return;
    }
    sfx.plop();
    seesaw.target = -seesaw.target;
    count.wip++;
    if (count.wip === 4) reward('wip', at.wip);
    else if (count.wip < 4) say = count.wip % 2 ? 'Op en neer...' : 'En weer omhoog!';
  }

  // ---------------------------------------------------------------- zandbak
  let sand: { id: number; dx: number }[] = $state([]);
  let lolly = $state(false);
  let sid = 0;
  function dig() {
    const id0 = at.zandbak[0];
    sfx.key();
    reacts[id0] = { kind: 'move', move: 'buig', n: ++rn };
    for (let i = 0; i < 6; i++) {
      const id = sid++;
      sand = [...sand, { id, dx: Math.random() * 120 - 60 }];
      setTimeout(() => (sand = sand.filter((x) => x.id !== id)), 800);
    }
    count.zandbak++;
    if (count.zandbak === 3) setTimeout(() => reward('zandbak', at.zandbak), 500);
    else if (count.zandbak < 3) say = 'Graaf, graaf... nog dieper!';
  }

  // ---------------------------------------------------------------- tikken en slepen
  let selected: string | null = $state(null);
  let drag: { id: string; x: number; y: number; moved: boolean; sx: number; sy: number } | null = $state(null);

  function tapToy(toy: Toy) {
    if (selected) {
      put(selected, toy);
      selected = null;
      return;
    }
    if (!at[toy].length) {
      say = `Sleep eerst een maatje naar de ${toyName(toy)}.`;
      return;
    }
    if (toy === 'schommel') push();
    else if (toy === 'glijbaan') goSlide();
    else if (toy === 'wip') wip();
    else dig();
  }

  function down(e: PointerEvent, id: string) {
    drag = { id, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 12) drag.moved = true;
  }
  function up(e: PointerEvent) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) {
      // tikken: kies dit maatje, tik daarna op een toestel
      selected = selected === d.id ? null : d.id;
      if (selected) {
        sfx.pop();
        say = `Tik op een toestel voor ${mate(d.id).name}.`;
      }
      return;
    }
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest('[data-toy]'));
    const toy = el?.closest('[data-toy]')?.getAttribute('data-toy') as Toy | undefined;
    if (toy) put(d.id, toy);
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  <svg viewBox="0 0 1200 620" class="park">
    <rect x="0" y="0" width="1200" height="620" rx="34" fill="#EEF6F0" />
    <path d="M0 560 H1200 V586 Q1200 620 1166 620 H34 Q0 620 0 586 Z" fill="#9CC58A" />
    <path d="M0 560 H1200" stroke="#6E9C5E" stroke-width="4" />

    <!-- schommel -->
    <g data-toy="schommel" class="toy" role="button" tabindex="-1" onclick={() => tapToy('schommel')} onkeydown={() => {}}>
      <rect x="0" y="90" width="300" height="490" fill="transparent" />
      <g fill="none" stroke="#5B4636" stroke-width="5" stroke-linecap="round">
        <path d="M24 562 L64 128 L104 562 M196 562 L236 128 L276 562" stroke="#C98A5A" stroke-width="16" />
        <path d="M24 562 L64 128 L104 562 M196 562 L236 128 L276 562" fill="none" stroke-width="4" />
        <path d="M54 130 H246" stroke="#C98A5A" stroke-width="18" />
        <path d="M54 121 H246 M54 139 H246" stroke-width="4" />
      </g>
      <g transform="rotate({swingAngle} 150 136)">
        <path d="M108 136 V424 M192 136 V424" stroke="#5B4636" stroke-width="4" />
        <rect x="92" y="420" width="116" height="16" rx="6" fill="#E07A5F" stroke="#5B4636" stroke-width="4" />
        {#each at.schommel as id (id)}
          <AnimalSprite species={mate(id).species} cx={150} feet={428} width={118} wear={mate(id).wear} react={reacts[id] ?? null} />
        {/each}
      </g>
      <text x="150" y="604" class="lbl">Schommel</text>
    </g>

    <!-- glijbaan -->
    <g data-toy="glijbaan" class="toy" role="button" tabindex="-1" onclick={() => tapToy('glijbaan')} onkeydown={() => {}}>
      <rect x="300" y="90" width="300" height="490" fill="transparent" />
      <g stroke="#5B4636" stroke-width="4" stroke-linecap="round">
        <path d="M336 562 L352 246 M384 562 L400 246" stroke-width="8" />
        {#each [0, 1, 2, 3, 4, 5] as i (i)}
          <path d="M{337 + i * 2.6} {520 - i * 50} H{385 + i * 2.6}" />
        {/each}
        <rect x="340" y="236" width="90" height="16" rx="5" fill="#F2C14E" />
        <path d="M344 236 V196 H426 V236" fill="none" />
      </g>
      <path d="M{P[0][0]} {P[0][1]} C{P[1][0]} {P[1][1]} {P[2][0]} {P[2][1]} {P[3][0]} {P[3][1]}" fill="none" stroke="#5B4636" stroke-width="30" stroke-linecap="round" />
      <path d="M{P[0][0]} {P[0][1]} C{P[1][0]} {P[1][1]} {P[2][0]} {P[2][1]} {P[3][0]} {P[3][1]}" fill="none" stroke="#81B29A" stroke-width="22" stroke-linecap="round" />
      {#each at.glijbaan as id (id)}
        <g transform="rotate({slide.current > 0.02 && slide.current < 0.98 ? 22 : 0} {onSlide.x} {onSlide.y})">
          <AnimalSprite species={mate(id).species} cx={onSlide.x - 6} feet={onSlide.y - 6} width={108} wear={mate(id).wear} react={reacts[id] ?? null} />
        </g>
      {/each}
      <text x="450" y="604" class="lbl">Glijbaan</text>
    </g>

    <!-- wip -->
    <g data-toy="wip" class="toy" role="button" tabindex="-1" onclick={() => tapToy('wip')} onkeydown={() => {}}>
      <rect x="600" y="90" width="300" height="490" fill="transparent" />
      <path d="M750 508 L780 562 H720 Z" fill="#3D5A80" stroke="#5B4636" stroke-width="4" stroke-linejoin="round" />
      <g transform="rotate({seesaw.current} 750 508)">
        <rect x="612" y="496" width="276" height="16" rx="6" fill="#F2C14E" stroke="#5B4636" stroke-width="4" />
        <path d="M640 496 V470 M860 496 V470" stroke="#5B4636" stroke-width="5" stroke-linecap="round" />
        {#each at.wip as id, i (id)}
          <AnimalSprite species={mate(id).species} cx={i === 0 ? 670 : 830} feet={498} width={108} flip={i === 1} wear={mate(id).wear} react={reacts[id] ?? null} />
        {/each}
      </g>
      <text x="750" y="604" class="lbl">Wip</text>
    </g>

    <!-- zandbak -->
    <g data-toy="zandbak" class="toy" role="button" tabindex="-1" onclick={() => tapToy('zandbak')} onkeydown={() => {}}>
      <rect x="900" y="90" width="300" height="490" fill="transparent" />
      <rect x="914" y="500" width="272" height="62" rx="8" fill="#F2D59B" stroke="#5B4636" stroke-width="4" />
      <path d="M914 500 H1186" stroke="#C98A5A" stroke-width="12" />
      <path d="M914 494 H1186 M914 506 H1186" stroke="#5B4636" stroke-width="3" />
      <path d="M1140 470 L1170 470 L1164 500 H1146 Z" fill="#E07A5F" stroke="#5B4636" stroke-width="4" stroke-linejoin="round" />
      <path d="M1142 470 Q1155 448 1168 470" fill="none" stroke="#5B4636" stroke-width="3" />
      {#if lolly}
        <g class="lolly"><g transform="translate(1046 410) scale(.7)"><Produce what="lolly" /></g></g>
      {/if}
      {#each at.zandbak as id (id)}
        <AnimalSprite species={mate(id).species} cx={1020} feet={540} width={118} wear={mate(id).wear} react={reacts[id] ?? null} />
      {/each}
      {#each sand as g (g.id)}
        <circle class="grain" style="--dx:{g.dx}px" cx="1060" cy="510" r="6" fill="#E3BE73" stroke="#B08A45" stroke-width="2" />
      {/each}
      <text x="1050" y="604" class="lbl">Zandbak</text>
    </g>
  </svg>

  <div class="mates">
    {#each mates as a (a.id)}
      {@const where = placeOf(a.id)}
      <button
        class="mate"
        class:on={selected === a.id}
        class:away={!!where}
        onpointerdown={(e) => down(e, a.id)}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={() => (drag = null)}
      >
        <svg viewBox="0 0 200 240" width="70" height="84"><AnimalSprite species={a.species} cx={100} feet={232} width={200} wear={a.wear} still /></svg>
        <span>{a.name}{#if where}<small>{toyName(where)}</small>{/if}</span>
      </button>
    {/each}
  </div>

  {#if drag?.moved}
    {@const a = mate(drag.id)}
    <svg class="ghost" viewBox="0 0 200 240" style="left:{drag.x}px; top:{drag.y}px"><AnimalSprite species={a.species} cx={100} feet={232} width={200} wear={a.wear} still /></svg>
  {/if}
</ActivityShell>

<style>
  .park {
    width: 100%;
    max-height: calc(100% - 120px);
    touch-action: none;
  }
  .toy {
    cursor: pointer;
    outline: none;
  }
  .lbl {
    font: 700 22px var(--font);
    fill: #4e7563;
    text-anchor: middle;
  }
  .mates {
    display: flex;
    gap: 10px;
  }
  .mate {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px 6px 8px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    border: 3px solid transparent;
    touch-action: none;
    -webkit-user-select: none;
    user-select: none;
  }
  .mate.on {
    border-color: var(--ui-coral);
  }
  .mate.away svg {
    opacity: 0.45;
  }
  .mate span {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    font: 700 1.05rem var(--font);
  }
  .mate small {
    font: 600 0.8rem var(--font-body);
    color: var(--ui-soft);
  }
  .ghost {
    position: fixed;
    width: 110px;
    height: 132px;
    margin: -100px 0 0 -55px;
    pointer-events: none;
    z-index: 20;
    filter: drop-shadow(0 8px 10px rgba(63, 50, 41, 0.3));
  }
  .grain {
    animation: fly 0.8s ease-out forwards;
  }
  @keyframes fly {
    50% {
      transform: translate(calc(var(--dx) * 0.6), -60px);
    }
    to {
      transform: translate(var(--dx), 0);
      opacity: 0;
    }
  }
  .lolly {
    animation: rise 0.9s cubic-bezier(0.34, 1.5, 0.64, 1);
  }
  @keyframes rise {
    from {
      transform: translateY(80px);
      opacity: 0;
    }
  }
</style>
