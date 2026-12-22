<script lang="ts">
  // Dierenkapper: wassen (wrijf met de spons tot het onder het schuim zit, spoel af),
  // föhnen (ingedrukt houden), borstelen (glinstertjes), en daarna een accessoire kiezen.
  // Een accessoire koop je één keer; daarna mag elk dier hem op.
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import AccessoryIcon from '../../art/animals/AccessoryIcon.svelte';
  import Coin from '../../components/icons/Coin.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { buyAccessory, game, wash, wear } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { ACCESSORIES, companionsOf, SLOT_NAMES, type AccessoryDef, type Slot } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Step = 'who' | 'menu' | 'wash' | 'rinse' | 'dry' | 'brush' | 'style';
  let step: Step = $state('who');
  let pet: OwnedAnimal | null = $state(null);
  let mood = $state(0);
  let say = $state('Welkom bij de kapper! Wie maken we mooi?');
  const mates = $derived(companionsOf(game));
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  // --- wrijven: schuim, glinsters ---
  let stage: HTMLElement | undefined = $state();
  let foam: { id: number; x: number; y: number; r: number }[] = $state([]);
  let sparkles: { id: number; x: number; y: number }[] = $state([]);
  let progress = $state(0);
  let nid = 0;
  let last: { x: number; y: number } | null = null;
  let tool = $state({ x: 70, y: 40 });
  let rubbing = false;

  function choose(a: OwnedAnimal) {
    sfx.pop();
    pet = a;
    step = 'menu';
    say = `Wat gaan we doen met ${a.name}?`;
  }

  function startWash() {
    sfx.pop();
    foam = [];
    sparkles = [];
    progress = 0;
    step = 'wash';
    say = `Wrijf met je vinger over ${pet!.name}, dan komt er schuim!`;
  }

  function styleOnly() {
    sfx.pop();
    step = 'style';
    say = styleHello();
  }

  function point(e: PointerEvent) {
    const r = stage!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  function down(e: PointerEvent) {
    if (step !== 'wash' && step !== 'brush') return;
    rubbing = true;
    last = point(e);
    tool = last;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!rubbing || !last) return;
    const p = point(e);
    tool = p;
    const d = Math.hypot(p.x - last.x, p.y - last.y);
    if (d < 3) return;
    last = p;
    if (step === 'wash') {
      progress = Math.min(100, progress + d * 0.3);
      if (foam.length < 60) foam = [...foam, { id: nid++, x: p.x, y: p.y, r: 4 + Math.random() * 5 }];
      if (Math.random() < 0.3) sfx.key();
      if (progress >= 100) {
        rubbing = false;
        step = 'rinse';
        mood++;
        say = 'Helemaal schuimig! Nu afspoelen met de douche.';
      }
    } else if (step === 'brush') {
      progress = Math.min(100, progress + d * 0.35);
      const id = nid++;
      sparkles = [...sparkles, { id, x: p.x, y: p.y }];
      setTimeout(() => (sparkles = sparkles.filter((s) => s.id !== id)), 900);
      if (progress >= 100) {
        rubbing = false;
        brushed();
      }
    }
  }

  function up() {
    rubbing = false;
    last = null;
  }

  let showering = $state(false);
  function rinse() {
    if (showering) return;
    sfx.pop();
    showering = true;
    const steps = foam.length;
    const t = setInterval(() => {
      foam = foam.slice(1);
      if (!foam.length) {
        clearInterval(t);
        showering = false;
        progress = 0;
        step = 'dry';
        say = 'Schoon! Houd de föhn ingedrukt om te föhnen.';
      }
    }, Math.max(20, 1400 / Math.max(1, steps)));
  }

  // --- föhnen: ingedrukt houden ---
  let drying: ReturnType<typeof setInterval> | undefined;
  let fluffy = $state(false);
  function dryStart() {
    if (step !== 'dry' || drying) return;
    fluffy = true;
    drying = setInterval(() => {
      progress = Math.min(100, progress + 4);
      if (progress >= 100) {
        dryStop();
        mood++;
        progress = 0;
        step = 'brush';
        say = 'Wat pluizig! Nu borstelen: strijk over de vacht.';
      }
    }, 60);
  }
  function dryStop() {
    clearInterval(drying);
    drying = undefined;
    setTimeout(() => (fluffy = false), 400);
  }

  function brushed() {
    const r = wash(pet!.id);
    sfx.fanfare();
    mood++;
    if (r.ok) reacts[pet!.id] = { kind: 'love', hearts: r.hearts || 1, n: ++rn };
    step = 'style';
    say = `Prachtig! ${styleHello()}`;
  }

  // --- accessoires ---
  let slot: Slot = $state('head');
  function styleHello() {
    return `Kies iets moois voor ${pet!.name}. Wat je koopt, mag daarna elk dier op.`;
  }
  const items = $derived(ACCESSORIES.filter((x) => !x.host && x.slot === slot));
  function pick(d: AccessoryDef) {
    const own = game.accessories.includes(d.id);
    if (!own) {
      if (game.coins < d.price) {
        sfx.wrong();
        say = `${d.name} kost ${d.price} muntjes. Verdien eerst wat met rekenen!`;
        return;
      }
      if (!buyAccessory(d.id).ok) return;
      sfx.coin();
    } else sfx.pop();
    const on = pet!.wear?.[slot] === d.id;
    wear(pet!.id, slot, on ? null : d.id);
    if (!on) reacts[pet!.id] = { kind: 'love', n: ++rn };
    say = on ? `${d.name}: af.` : own ? `Wat staat dat mooi, ${pet!.name}!` : `Gekocht! Wat staat dat mooi, ${pet!.name}. Je andere dieren mogen het ook op.`;
  }

  function next() {
    pet = null;
    step = 'who';
    say = 'Wie maken we nu mooi?';
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'who' || !pet}
    <MatesRow animals={mates} onpick={choose} />
  {:else if step === 'menu'}
    <MatesRow animals={[pet]} {reacts} size={170} />
    <div class="row">
      <button class="ui-btn navy big" onclick={startWash}>Wassen en föhnen</button>
      <button class="ui-btn coral big" onclick={styleOnly}>Iets moois kiezen</button>
    </div>
    <button class="ui-btn" onclick={next}>Iemand anders</button>
  {:else if step !== 'style'}
    <div class="salon">
      <div
        class="stage"
        class:tub={step === 'wash' || step === 'rinse'}
        class:fluffy
        bind:this={stage}
        role="presentation"
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
      >
        <svg viewBox="0 0 300 320" class="pet"><AnimalSprite species={pet.species} cx={150} feet={300} width={270} wear={pet.wear} still /></svg>
        {#if step === 'wash' || step === 'rinse'}<div class="water"></div>{/if}
        {#each foam as f (f.id)}
          <span class="bubble" style="left:{f.x}%; top:{f.y}%; --r:{f.r * 6}px"></span>
        {/each}
        {#each sparkles as s (s.id)}
          <span class="spark" style="left:{s.x}%; top:{s.y}%"></span>
        {/each}
        {#if showering}<div class="shower"></div>{/if}
        {#if step === 'wash'}<span class="tool sponge" style="left:{tool.x}%; top:{tool.y}%"></span>{/if}
        {#if step === 'brush'}<span class="tool brush" style="left:{tool.x}%; top:{tool.y}%"><i></i></span>{/if}
        {#if fluffy}
          <div class="wind">{#each [0, 1, 2, 3] as i (i)}<span style="top:{25 + i * 14}%; animation-delay:{i * 0.12}s"></span>{/each}</div>
        {/if}
      </div>
      <div class="side">
        <div class="meter"><span style="width:{step === 'rinse' ? 100 : progress}%"></span></div>
        {#if step === 'wash'}
          <p class="hint">Wrijven maar!</p>
        {:else if step === 'rinse'}
          <button class="ui-btn navy big" onclick={rinse} disabled={showering}>Afspoelen</button>
        {:else if step === 'dry'}
          <button class="ui-btn coral big" onpointerdown={dryStart} onpointerup={dryStop} onpointerleave={dryStop} onpointercancel={dryStop}>Föhn (ingedrukt houden)</button>
        {:else}
          <p class="hint">Strijk over de vacht!</p>
        {/if}
      </div>
    </div>
  {:else}
    <div class="style">
      <MatesRow animals={[pet]} {reacts} size={170} />
      <div class="shop">
        <div class="tabs">
          {#each ['head', 'face', 'neck'] as const as s (s)}
            <button class="tab" class:active={slot === s} onclick={() => (slot = s)}>{SLOT_NAMES[s]}</button>
          {/each}
        </div>
        <div class="grid">
          {#each items as d (d.id)}
            {@const own = game.accessories.includes(d.id)}
            {@const on = pet.wear?.[slot] === d.id}
            <button class="acc" class:on class:own onclick={() => pick(d)}>
              <AccessoryIcon id={d.id} size={58} />
              <strong>{d.name}</strong>
              {#if on}<small>Afdoen</small>{:else if own}<small>Opzetten</small>{:else}<small class="price"><Coin size={20} />{d.price}</small>{/if}
            </button>
          {/each}
        </div>
      </div>
    </div>
    <div class="row">
      <button class="ui-btn" onclick={onback}>Terug</button>
      <button class="ui-btn coral" onclick={next}>Volgende</button>
    </div>
  {/if}
</ActivityShell>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .salon {
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .stage {
    position: relative;
    width: min(340px, 52vh);
    aspect-ratio: 300 / 320;
    border-radius: 30px;
    background: rgba(255, 252, 246, 0.8);
    overflow: hidden;
    touch-action: none;
    cursor: grab;
  }
  .pet {
    width: 100%;
    height: 100%;
    pointer-events: none;
    transition: filter 0.4s;
  }
  .fluffy .pet {
    filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 6px #fff) drop-shadow(0 0 3px #fff);
    animation: fluff 0.25s ease-in-out infinite alternate;
  }
  .water {
    position: absolute;
    left: 6%;
    right: 6%;
    bottom: 4%;
    height: 30%;
    border-radius: 0 0 40px 40px;
    background: rgba(156, 201, 230, 0.6);
    border: 4px solid #5b4636;
    border-top-width: 6px;
  }
  .bubble {
    position: absolute;
    width: var(--r);
    height: var(--r);
    margin: calc(var(--r) / -2);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #fff 30%, #e8f3fa 70%);
    border: 2px solid #bfd9ea;
    animation: grow 0.25s ease-out;
    pointer-events: none;
  }
  .spark {
    position: absolute;
    width: 22px;
    height: 22px;
    margin: -11px;
    background: #f2c14e;
    clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
    animation: twinkle 0.9s ease-out forwards;
    pointer-events: none;
  }
  .shower {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(100deg, rgba(156, 201, 230, 0) 0 14px, rgba(156, 201, 230, 0.55) 14px 18px);
    animation: rain 0.3s linear infinite;
    pointer-events: none;
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 270px;
  }
  .tool {
    position: absolute;
    pointer-events: none;
    transition:
      left 0.05s,
      top 0.05s;
  }
  .sponge {
    width: 70px;
    height: 46px;
    margin: -23px -35px;
    border-radius: 16px;
    background: radial-gradient(circle at 30% 40%, #e6c34a 3px, transparent 4px), radial-gradient(circle at 65% 60%, #e6c34a 4px, transparent 5px), #f9e07f;
    border: 4px solid #5b4636;
    transform: rotate(-12deg);
  }
  .brush {
    width: 86px;
    height: 34px;
    margin: -17px -43px;
    border-radius: 12px;
    background: #c98a5a;
    border: 4px solid #5b4636;
    transform: rotate(-8deg);
  }
  .brush i {
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -18px;
    height: 16px;
    background: repeating-linear-gradient(90deg, #5b4636 0 3px, transparent 3px 8px);
  }
  .wind {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .wind span {
    position: absolute;
    right: 0;
    width: 40%;
    height: 6px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: 0 0 0 2px rgba(156, 201, 230, 0.7);
    animation: blow 0.5s linear infinite;
  }
  .meter {
    height: 22px;
    border-radius: 11px;
    background: var(--ui-paper);
    border: 3px solid #5b4636;
    overflow: hidden;
  }
  .meter span {
    display: block;
    height: 100%;
    background: var(--ui-sage);
    transition: width 0.15s;
  }
  .hint {
    margin: 0;
    padding: 10px 16px;
    border-radius: 16px;
    background: var(--ui-paper);
    font: 700 1.3rem var(--font);
  }
  .big {
    min-height: 4rem;
    font-size: 1.3rem;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .style {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .shop {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 24px;
    background: rgba(255, 252, 246, 0.9);
    box-shadow: var(--ui-shadow);
  }
  .tabs {
    display: flex;
    gap: 6px;
    padding: 5px;
    border-radius: 16px;
    background: var(--ui-sand);
  }
  .tab {
    flex: 1;
    min-height: 44px;
    padding: 8px 10px;
    border-radius: 12px;
    font: 600 1rem var(--font);
    color: var(--ui-soft);
  }
  .tab.active {
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: 0 2px 6px rgba(63, 50, 41, 0.15);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 108px);
    gap: 8px;
  }
  .acc {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 8px 4px;
    border-radius: 16px;
    background: var(--ui-sand);
    border: 3px solid transparent;
  }
  .acc.own {
    background: #fffcf6;
  }
  .acc.on {
    border-color: var(--ui-sage);
    background: #eef5ee;
  }
  .acc strong {
    font: 700 0.9rem var(--font);
    text-align: center;
  }
  .acc small {
    font-weight: 700;
    color: var(--ui-soft);
  }
  .price {
    display: flex;
    align-items: center;
    gap: 3px;
  }
  @keyframes grow {
    from {
      transform: scale(0);
    }
  }
  @keyframes twinkle {
    to {
      transform: scale(1.6) rotate(90deg);
      opacity: 0;
    }
  }
  @keyframes rain {
    to {
      background-position: 0 40px;
    }
  }
  @keyframes blow {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    40% {
      opacity: 1;
    }
    to {
      transform: translateX(-120%);
      opacity: 0;
    }
  }
  @keyframes fluff {
    to {
      transform: scale(1.04, 0.98);
    }
  }
  @media (orientation: portrait) {
    .salon,
    .style {
      flex-direction: column;
      gap: 12px;
    }
    .grid {
      grid-template-columns: repeat(4, minmax(80px, 1fr));
    }
  }
</style>
