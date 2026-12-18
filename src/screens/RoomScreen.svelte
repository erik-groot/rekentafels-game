<script lang="ts">
  // Eén kamer of verblijf. Met Inrichten sleep je spullen uit je rugzak (onderin)
  // naar elke plek in de kamer. Meubels zakken naar de vloer, schilderijen gaan aan de muur.
  import { tick } from 'svelte';
  import AreaScene, { type DragView } from '../art/scenes/AreaScene.svelte';
  import DecorArt from '../art/decor/DecorArt.svelte';
  import Coins from '../components/Coins.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import {
    areaDef,
    DECOR,
    decorDef,
    snapDecor,
    WALL_ZONE,
    type AreaId,
    type DecorId,
    type Place,
  } from '../lib/catalog';
  import { flipDecor, game, moveDecor, petAnimal, placeDecor, removeDecor } from '../lib/game.svelte';
  import type { PlacedDecor } from '../lib/save';
  import { sfx } from '../lib/sound';
  import { available } from '../lib/world';

  let { area, onback, onshop }: { area: AreaId; onback: () => void; onshop: () => void } = $props();

  const def = $derived(areaDef(area));
  const animals = $derived(game.animals.filter((a) => a.area === area));
  const placed = $derived(game.placed[area] ?? []);
  let editing = $state(false);
  let selected: string | null = $state(null);
  let view: DragView | null = $state(null);
  let toast = $state('');
  let svg: SVGSVGElement | undefined = $state();
  let tray: HTMLElement | undefined = $state();

  // Binnen kies je tussen vloer en muur; buiten is er alleen buiten.
  let tab: Place = $state('floor');
  const place = $derived<Place>(def.kind === 'outdoor' ? 'outdoor' : tab);
  const backpack = (p: Place) => DECOR.filter((d) => d.place === p && available(game, d.id) > 0);
  const items = $derived(backpack(place));
  const otherCount = $derived(def.kind === 'indoor' ? backpack(tab === 'floor' ? 'wall' : 'floor').length : 0);

  function say(text: string) {
    toast = text;
    setTimeout(() => toast === text && (toast = ''), 2200);
  }

  // --- van scherm naar scène ---
  function toScene(cx: number, cy: number) {
    const m = svg?.getScreenCTM();
    if (!m) return { x: 800, y: 800 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  /** Welk stuk van de scène op het scherm staat, zodat je niets buiten beeld zet. */
  function visible() {
    const r = svg!.getBoundingClientRect();
    return { minX: Math.max(0, toScene(r.left, 0).x + 10), maxX: Math.min(1600, toScene(r.right, 0).x - 10) };
  }
  const overTray = (cy: number) => !!tray && cy > tray.getBoundingClientRect().top;

  // --- slepen ---
  type Pending =
    | { mode: 'move'; p: PlacedDecor; dx: number; dy: number; sx: number; sy: number; started: boolean }
    | { mode: 'new'; item: DecorId; sx: number; sy: number; started: boolean };
  let pd: Pending | null = null;

  function listen(on: boolean) {
    if (on) {
      window.addEventListener('pointermove', onmove);
      window.addEventListener('pointerup', onup);
      window.addEventListener('pointercancel', oncancel);
    } else {
      window.removeEventListener('pointermove', onmove);
      window.removeEventListener('pointerup', onup);
      window.removeEventListener('pointercancel', oncancel);
    }
  }

  function onitemdown(e: PointerEvent, p: PlacedDecor) {
    if (pd || !e.isPrimary) return;
    e.preventDefault();
    const s = toScene(e.clientX, e.clientY);
    pd = { mode: 'move', p: { ...p }, dx: p.x - s.x, dy: p.y - s.y, sx: e.clientX, sy: e.clientY, started: false };
    listen(true);
  }

  function ontraydown(e: PointerEvent, item: DecorId) {
    if (pd || !e.isPrimary) return;
    pd = { mode: 'new', item, sx: e.clientX, sy: e.clientY, started: false };
    listen(true);
  }

  /** Waar het voorwerp nu onder je vinger hangt (nog niet op zijn plek). */
  function rawPos(e: PointerEvent) {
    const s = toScene(e.clientX, e.clientY);
    if (pd!.mode === 'move') return { x: s.x + pd!.dx, y: s.y + pd!.dy };
    const d = decorDef(pd!.item);
    // nieuw uit de rugzak: midden onder je vinger
    return { x: s.x, y: d.place === 'wall' ? s.y : s.y + d.h / 2 };
  }

  function onmove(e: PointerEvent) {
    if (!pd || !e.isPrimary) return;
    const dx = e.clientX - pd.sx;
    const dy = e.clientY - pd.sy;
    if (!pd.started) {
      if (pd.mode === 'move') {
        if (Math.hypot(dx, dy) < 8) return;
      } else {
        // In de rugzak: opzij vegen is scrollen, (schuin) omhoog trekken is slepen.
        const up = -dy > 10 && -dy > Math.abs(dx) * 0.4;
        if (!up) return Math.abs(dx) > 24 ? reset() : undefined;
      }
      pd.started = true;
      selected = null;
      sfx.key();
    }
    const item = pd.mode === 'move' ? pd.p.item : pd.item;
    const raw = rawPos(e);
    const v = visible();
    view = {
      id: pd.mode === 'move' ? pd.p.id : undefined,
      item,
      flip: pd.mode === 'move' ? pd.p.flip : undefined,
      ...raw,
      target: snapDecor(decorDef(item), raw.x, raw.y, v.minX, v.maxX),
      away: overTray(e.clientY),
    };
  }

  async function onup(e: PointerEvent) {
    if (!pd || !e.isPrimary) return;
    const p = pd;
    const v = view;
    reset();
    if (!p.started) {
      if (p.mode === 'move') selected = selected === p.p.id ? null : p.p.id;
      else await placeNew(p.item);
      return;
    }
    if (!v) return;
    if (v.away) {
      if (p.mode === 'move' && removeDecor(area, p.p.id).ok) {
        sfx.key();
        say(`${decorDef(p.p.item).name} zit weer in je rugzak`);
      }
      return;
    }
    const vis = visible();
    let id: string | undefined;
    if (p.mode === 'move') {
      if (moveDecor(area, p.p.id, v.x, v.y, vis).ok) id = p.p.id;
    } else {
      const r = placeDecor(area, p.item, v.x, v.y, vis);
      if (r.ok) id = r.placed!.id;
      else say(r.reason);
    }
    if (!id) return;
    sfx.pop();
    await settle(id, v.x - v.target.x, v.y - v.target.y);
  }

  function oncancel() {
    reset();
  }

  function reset() {
    pd = null;
    view = null;
    listen(false);
  }

  /** Laat een voorwerp vanaf waar je het losliet naar zijn plek zakken of schuiven. */
  async function settle(id: string, fromX: number, fromY: number) {
    await tick();
    const el = svg?.querySelector(`[data-pid="${id}"] .snap`);
    const dist = Math.hypot(fromX, fromY);
    if (!el || dist < 3) return;
    el.animate([{ transform: `translate(${fromX}px, ${fromY}px)` }, { transform: 'translate(0px, 0px)' }], {
      duration: Math.min(520, 220 + dist * 0.6),
      easing: 'cubic-bezier(.34, 1.3, .64, 1)',
    });
  }

  /** Tikken in de rugzak: zet het op een vrij plekje midden in beeld. */
  async function placeNew(item: DecorId) {
    const d = decorDef(item);
    const v = visible();
    const y = d.place === 'wall' ? (WALL_ZONE.top + WALL_ZONE.bottom) / 2 - 40 : d.place === 'floor' ? 820 : 800;
    const mid = (v.minX + v.maxX) / 2;
    const span = (v.maxX - v.minX) / 2 - d.w / 2;
    const candidates = [0, -0.5, 0.5, -0.9, 0.9, -0.25, 0.25].map((f) => mid + f * Math.max(0, span));
    const others = placed.filter((p) => decorDef(p.item).place === d.place);
    const crowd = (x: number) =>
      others.reduce((n, p) => n + Math.max(0, (decorDef(p.item).w + d.w) / 2 - Math.abs(p.x - x)), 0);
    const x = candidates.reduce((best, c) => (crowd(c) < crowd(best) ? c : best), candidates[0]);
    const r = placeDecor(area, item, x, y, v);
    if (!r.ok) return say(r.reason);
    sfx.pop();
    selected = r.placed!.id;
    await settle(r.placed!.id, 0, 260);
  }

  // --- het gekozen voorwerp: spiegelen of opbergen ---
  let tools: { x: number; y: number; below: boolean } | null = $state(null);
  $effect(() => {
    void selected;
    void placed.map((p) => p.x + p.y);
    tick().then(() => {
      const el = selected ? svg?.querySelector(`[data-pid="${selected}"] .snap`) : null;
      if (!el) return (tools = null);
      const r = el.getBoundingClientRect();
      const below = r.top < 150;
      tools = { x: r.left + r.width / 2, y: below ? r.bottom + 12 : r.top - 12, below };
    });
  });

  function flip() {
    if (selected && flipDecor(area, selected).ok) sfx.key();
  }
  function stow() {
    const p = placed.find((x) => x.id === selected);
    if (p && removeDecor(area, p.id).ok) {
      sfx.key();
      say(`${decorDef(p.item).name} zit weer in je rugzak`);
    }
    selected = null;
  }

  function toggleEditing() {
    editing = !editing;
    selected = null;
  }
</script>

<svelte:window onresize={() => (selected = null)} />

<div
  class="room"
  class:editing
  role="presentation"
  onpointerdown={(e) => {
    if (editing && !(e.target as Element).closest('.decor, .tools, .tray')) selected = null;
  }}
>
  <AreaScene
    {area}
    {placed}
    {animals}
    {editing}
    {selected}
    drag={view}
    bind:svg
    preserve="xMidYMax slice"
    {onitemdown}
    onpet={(a) => {
      sfx.squeak();
      petAnimal(a.id);
    }}
  />

  <header>
    <div class="left">
      <button class="ui-btn icon" onclick={onback} aria-label="terug naar het huis"><UiIcon name="home" /></button>
      <div class="ui-title">{def.name} <small>{animals.length}/{def.spots.length} dieren</small></div>
    </div>
    <Coins value={game.coins} />
  </header>

  {#if !editing}
    <footer>
      <button class="ui-btn navy" onclick={onshop}><UiIcon name="shop" /> Winkel</button>
      <button class="ui-btn" onclick={toggleEditing}><UiIcon name="brush" /> Inrichten</button>
    </footer>
  {:else}
    {#if !view && !selected}
      <div class="hint">
        {placed.length ? 'Sleep iets naar een ander plekje, of tik erop' : 'Sleep spullen uit je rugzak de kamer in'}
      </div>
    {/if}

    {#if tools && selected && !view}
      <div class="tools" class:below={tools.below} style="left: {tools.x}px; top: {tools.y}px">
        <button class="ui-btn" onclick={flip}><UiIcon name="flip" /> Spiegelen</button>
        <button class="ui-btn coral" onclick={stow}><UiIcon name="box" /> Opbergen</button>
      </div>
    {/if}

    <div class="tray" class:away={view?.away} bind:this={tray}>
      {#if view?.away}
        <div class="drop">
          <UiIcon name="box" size={34} />
          {view.id ? 'Loslaten om op te bergen' : 'Sleep het omhoog de kamer in'}
        </div>
      {:else}
        {#if def.kind === 'indoor'}
          <div class="tabs">
            <button class="tab" class:active={tab === 'floor'} onclick={() => (tab = 'floor')}>Vloer</button>
            <button class="tab" class:active={tab === 'wall'} onclick={() => (tab = 'wall')}>Muur</button>
          </div>
        {/if}
        <div class="list">
          {#each items as d (d.id)}
            <button
              class="item"
              class:dragged={view && !view.id && view.item === d.id}
              onpointerdown={(e) => ontraydown(e, d.id)}
              oncontextmenu={(e) => e.preventDefault()}
            >
              <svg viewBox="-10 -10 {d.w + 20} {d.h + 20}" width="96" height="68" preserveAspectRatio="xMidYMax meet"><DecorArt id={d.id} /></svg>
              <span>{d.name}</span>
              <b>{available(game, d.id)}</b>
            </button>
          {:else}
            <div class="empty">
              {#if otherCount}
                Alles {place === 'wall' ? 'voor de muur' : 'voor de vloer'} staat al in een kamer.
                <button class="ui-btn" onclick={() => (tab = tab === 'floor' ? 'wall' : 'floor')}>
                  Kijk bij {tab === 'floor' ? 'Muur' : 'Vloer'}
                </button>
              {:else}
                Je rugzak is leeg. Koop nieuwe spullen in de winkel!
              {/if}
            </div>
          {/each}
        </div>
        <div class="actions">
          <button class="ui-btn navy" onclick={onshop}><UiIcon name="shop" /> Winkel</button>
          <button class="ui-btn sage" onclick={toggleEditing}><UiIcon name="check" /> Klaar</button>
        </div>
      {/if}
    </div>
  {/if}

  {#if toast}<div class="toast">{toast}</div>{/if}
</div>

<style>
  .room {
    --tray: calc(150px + env(safe-area-inset-bottom));
    position: absolute;
    inset: 0;
    background: #3b2a1e;
    overflow: hidden;
  }
  .room > :global(svg) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .room.editing > :global(svg) {
    height: calc(100% - var(--tray));
  }
  header,
  footer {
    position: absolute;
    left: max(18px, env(safe-area-inset-left));
    right: max(18px, env(safe-area-inset-right));
    display: flex;
    justify-content: space-between;
    align-items: center;
    pointer-events: none;
  }
  header > *,
  footer > * {
    pointer-events: auto;
  }
  header {
    top: max(16px, env(safe-area-inset-top));
  }
  footer {
    bottom: max(18px, env(safe-area-inset-bottom));
  }
  .left {
    display: flex;
    gap: 10px;
  }
  small {
    font: 600 0.95rem var(--font-body);
    color: var(--ui-soft);
  }
  .hint,
  .toast {
    position: absolute;
    top: 90px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 20px;
    border-radius: 14px;
    background: rgba(63, 50, 41, 0.85);
    color: #fff;
    font: 600 1.1rem var(--font);
    white-space: nowrap;
    pointer-events: none;
  }
  .toast {
    top: auto;
    bottom: calc(var(--tray) + 16px);
    background: var(--ui-sage-d);
  }
  .tools {
    position: fixed;
    z-index: 5;
    display: flex;
    gap: 10px;
    transform: translate(-50%, -100%);
  }
  .tools.below {
    transform: translate(-50%, 0);
  }
  .tools :global(.ui-btn) {
    min-height: 3rem;
    padding: 0 16px;
    font-size: 1.05rem;
    box-shadow: var(--ui-shadow);
  }

  /* --- rugzak --- */
  .tray {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--tray);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 max(14px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(14px, env(safe-area-inset-left));
    background: var(--ui-paper);
    box-shadow: 0 -4px 18px rgba(63, 50, 41, 0.18);
    font-family: var(--font);
    color: var(--ui-ink);
  }
  .tray.away {
    background: #fbe3da;
    justify-content: center;
  }
  .drop {
    display: flex;
    align-items: center;
    gap: 12px;
    font: 700 1.3rem var(--font);
    color: var(--ui-coral-d);
  }
  .tabs {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 5px;
    border-radius: 16px;
    background: var(--ui-sand);
  }
  .tab {
    padding: 10px 16px;
    border-radius: 12px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
  }
  .tab.active {
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: 0 2px 6px rgba(63, 50, 41, 0.15);
  }
  .list {
    flex: 1;
    display: flex;
    gap: 10px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 8px 2px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .item {
    position: relative;
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    width: 118px;
    padding: 8px 6px 6px;
    border-radius: 18px;
    background: var(--ui-sand);
    box-shadow: 0 3px 0 #e2d6c3;
    font: 600 0.9rem var(--font);
    touch-action: pan-x;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .item span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .item b {
    position: absolute;
    top: 4px;
    right: 6px;
    min-width: 26px;
    padding: 1px 7px;
    border-radius: 12px;
    background: var(--ui-sage);
    color: #fff;
    font: 700 0.85rem var(--font);
  }
  .item.dragged {
    opacity: 0.4;
  }
  .empty {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0 10px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
  }
  .actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .actions :global(.ui-btn) {
    min-height: 3rem;
    font-size: 1.05rem;
  }
</style>
