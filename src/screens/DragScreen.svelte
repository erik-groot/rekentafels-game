<script lang="ts">
  // Oefenen: Slepen. Alle tien sommen van de tafel staan er, de antwoorden liggen
  // door elkaar in een bakje. Sleep (of tik en tik) elk antwoord naar de goede som.
  // Geen sterren, wel een paar muntjes aan het eind; telt niet mee voor de beheersing.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import CounterPill from '../components/CounterPill.svelte';
  import RoundResult from '../components/RoundResult.svelte';
  import { completeRound, game, type RoundOutcome } from '../lib/game.svelte';
  import { answerOf, buildRound, levelTitle, type Level, type Question } from '../lib/learn';
  import { shuffle } from '../lib/round';
  import { practiceBonus, praise, REWARD } from '../lib/rewards';
  import { sfx } from '../lib/sound';

  let { level, onhome, onnext }: { level: Level & { type: 'practice' }; onhome: () => void; onnext: (l: Level) => void } = $props();

  interface Tile {
    id: number;
    value: number;
    used: boolean;
  }

  let sums: Question[] = $state([]);
  let tiles: Tile[] = $state([]);
  /** som (a) → geplaatst antwoord */
  let filled: Record<number, number> = $state({});
  let mistakes = $state(0);
  let selected: number | null = $state(null);
  let wrongSlot: number | null = $state(null);
  let justPlaced: number | null = $state(null);
  let message = $state('');
  let bounce = $state(0);
  let result: (RoundOutcome & { stars: number; bonus: number; earned: number; correct: number; fast: number; mistakes: number }) | null =
    $state(null);

  /** Wat er nu gesleept wordt (pas na een klein stukje bewegen, anders is het een tik). */
  let drag: { id: number; value: number; x: number; y: number; ox: number; oy: number; w: number; h: number; active: boolean; sx: number; sy: number } | null =
    $state(null);
  const slotEls: Record<number, HTMLElement> = {};

  const title = $derived(levelTitle(level));
  const mascot = $derived(game.animals[game.animals.length - 1]?.species ?? 'kitten');
  const left = $derived(tiles.filter((t) => !t.used).length);

  function start() {
    sums = buildRound(level, game, Date.now(), Math.random, game.settings.hidden);
    tiles = shuffle(sums.map((q, i) => ({ id: i, value: answerOf(q), used: false })));
    filled = {};
    mistakes = 0;
    selected = null;
    wrongSlot = justPlaced = null;
    drag = null;
    result = null;
    message = 'Sleep elk antwoord naar de goede som';
  }
  start();

  function attempt(tileId: number, a: number) {
    const tile = tiles.find((t) => t.id === tileId);
    const q = sums.find((s) => s.a === a);
    if (!tile || tile.used || !q || filled[a] !== undefined || result) return;
    selected = null;
    if (tile.value === answerOf(q)) {
      tile.used = true;
      filled[a] = tile.value;
      justPlaced = a;
      bounce++;
      sfx.correct();
      message = praise();
      if (tiles.every((t) => t.used)) setTimeout(finish, 700);
    } else {
      mistakes++;
      wrongSlot = a;
      setTimeout(() => wrongSlot === a && (wrongSlot = null), 500);
      sfx.wrong();
      message = `${q.a} × ${q.b} is geen ${tile.value}. Probeer nog eens!`;
    }
  }

  function finish() {
    const bonus = practiceBonus(mistakes);
    const outcome = completeRound(level, 0, mistakes, bonus);
    result = { ...outcome, stars: 0, bonus, earned: bonus + outcome.bolts.length * REWARD.bolt, correct: sums.length, fast: 0, mistakes };
  }

  /** De som die het dichtst bij dit punt ligt (een beetje ernaast mag). */
  function slotAt(x: number, y: number): number | null {
    let best: number | null = null;
    let bestD = 48;
    for (const [a, el] of Object.entries(slotEls)) {
      if (!el || filled[Number(a)] !== undefined) continue;
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const d = Math.hypot(dx, dy);
      if (d < bestD) [best, bestD] = [Number(a), d];
    }
    return best;
  }

  function down(e: PointerEvent, t: Tile) {
    if (t.used || result || drag) return;
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    drag = { id: t.id, value: t.value, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, active: false, sx: e.clientX, sy: e.clientY };
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (!drag.active && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) {
      drag.active = true;
      selected = null;
      sfx.key();
    }
  }

  function up(e: PointerEvent) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.active) {
      // Midden van het tegeltje telt, niet waar de vinger zit.
      const a = slotAt(e.clientX - d.ox + d.w / 2, e.clientY - d.oy + d.h / 2) ?? slotAt(e.clientX, e.clientY);
      if (a !== null) attempt(d.id, a);
    } else {
      // Tik: kies dit antwoord, en tik daarna op een som.
      selected = selected === d.id ? null : d.id;
      sfx.pop();
      if (selected !== null) message = 'Tik nu op de som waar hij hoort';
    }
  }

  function tapSlot(a: number) {
    if (selected !== null) attempt(selected, a);
  }

  const upcoming: Level = $derived({ type: 'practice', table: level.table, mode: 'choice' });
</script>

<div class="drag-play">
  <svg class="backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="drag-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#BDE3FF" />
        <stop offset="1" stop-color="#FFF4F7" />
      </linearGradient>
    </defs>
    <rect x="-400" y="-400" width="2400" height="1800" fill="url(#drag-sky)" />
    <path d="M-400 860 Q100 720 600 840 T1600 800 T2000 820 V1400 H-400 Z" fill="#C8EFD6" stroke="var(--ink)" stroke-width="5" />
    <path d="M-400 930 Q300 840 900 930 T2000 900 V1400 H-400 Z" fill="var(--mint)" stroke="var(--ink)" stroke-width="5" />
  </svg>

  <header>
    <button class="btn round paper" onclick={() => (sfx.key(), onhome())} aria-label="stoppen met oefenen">
      <svg viewBox="0 0 48 48" width="28" height="28"><path d="M12 12 L36 36 M36 12 L12 36" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" /></svg>
    </button>
    <div class="tag">{title}</div>
    <CounterPill value={game.coins} />
  </header>

  <main>
    <section class="board" aria-label="sommen">
      {#each sums as q (q.a)}
        {@const done = filled[q.a] !== undefined}
        <div class="row">
          <span class="sum">{q.a} <i>×</i> {q.b} <i>=</i></span>
          <button
            class="slot"
            class:done
            class:wrong={wrongSlot === q.a}
            class:placed={justPlaced === q.a}
            class:target={selected !== null && !done}
            bind:this={slotEls[q.a]}
            disabled={done}
            onclick={() => tapSlot(q.a)}
            aria-label={done ? `${q.a} keer ${q.b} is ${filled[q.a]}` : `${q.a} keer ${q.b}`}>{done ? filled[q.a] : ''}</button
          >
        </div>
      {/each}
    </section>

    <section class="side">
      <div class="note">
        <AnimalSprite species={mascot} width={84} happy={!!justPlaced} {bounce} />
        {#key message}<p>{message}</p>{/key}
      </div>
      <div class="tray" aria-label="antwoorden, nog {left} te gaan">
        {#each tiles as t (t.id)}
          <button
            class="tile"
            class:used={t.used}
            class:lifted={drag?.active && drag.id === t.id}
            class:selected={selected === t.id}
            disabled={t.used}
            onpointerdown={(e) => down(e, t)}
            onpointermove={move}
            onpointerup={up}
            onpointercancel={() => (drag = null)}
            onclick={(e) => {
              // Toetsenbord: Enter/spatie kiest het tegeltje.
              if (e.detail === 0 && !t.used) selected = selected === t.id ? null : t.id;
            }}>{t.value}</button
          >
        {/each}
      </div>
    </section>
  </main>

  {#if drag?.active}
    <div class="ghost" style="left:{drag.x - drag.ox}px; top:{drag.y - drag.oy}px; width:{drag.w}px; height:{drag.h}px">{drag.value}</div>
  {/if}

  {#if result}
    <RoundResult {...result} {level} species={mascot} onagain={start} {onhome} next={upcoming} onnext={(l) => onnext(l)} />
  {/if}
</div>

<style>
  .drag-play {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: max(16px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom))
      max(20px, env(safe-area-inset-left));
    user-select: none;
    -webkit-user-select: none;
  }
  .backdrop {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .tag {
    background: var(--sky);
    border: 3.5px solid var(--ink);
    border-radius: 999px;
    padding: 4px 20px;
    font-weight: 650;
    font-size: 1.25rem;
    white-space: nowrap;
  }
  main {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: clamp(14px, 3vw, 32px);
    align-items: center;
  }
  .board {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-auto-flow: column;
    grid-template-rows: repeat(5, 1fr);
    gap: clamp(10px, 2.4vmin, 22px) clamp(14px, 3vw, 34px);
    padding: clamp(14px, 2.6vmin, 26px) clamp(16px, 3vmin, 30px);
    background: var(--paper);
    border: var(--line) solid var(--ink);
    border-radius: 36px;
    box-shadow: 0 10px 0 var(--ink);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.3em;
    font-size: clamp(1.7rem, 5.2vmin, 2.7rem);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .sum i {
    font-style: normal;
    color: var(--pink-deep);
  }
  .slot {
    width: 2.6em;
    height: 1.55em;
    flex-shrink: 0;
    border-radius: 18px;
    border: 4px dashed #d9c6b4;
    background: var(--cream);
    font: inherit;
    color: var(--ink);
    transition:
      background 0.2s,
      border-color 0.2s;
  }
  .slot.target {
    border-color: var(--sky-deep);
    background: #eef7ff;
  }
  .slot.done {
    border-style: solid;
    border-color: var(--ink);
    background: var(--mint);
  }
  .slot.placed {
    animation: bump 0.4s ease;
  }
  .slot.wrong {
    border-color: var(--peach-deep);
    background: #fff1e6;
    animation: shake 0.45s ease;
  }
  .side {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    min-height: 0;
  }
  .note {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 84px;
    width: 100%;
  }
  .note p {
    flex: 1;
    margin: 0;
    padding: 8px 16px;
    background: var(--paper);
    border: 3.5px solid var(--ink);
    border-radius: 20px;
    font-size: 1.2rem;
    font-weight: 600;
    animation: rise 0.25s ease;
  }
  .tray {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(10px, 2vmin, 16px);
    width: 100%;
    max-width: 420px;
  }
  .tile {
    aspect-ratio: 1.35;
    border-radius: 22px;
    border: var(--line) solid var(--ink);
    background: var(--butter);
    box-shadow: 0 6px 0 var(--ink);
    font-size: clamp(1.8rem, 5.4vmin, 2.8rem);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    touch-action: none;
    cursor: grab;
    transition:
      transform 0.12s,
      opacity 0.2s;
  }
  .tile:nth-child(3n + 2) {
    background: var(--sky);
  }
  .tile:nth-child(3n) {
    background: var(--lavender);
  }
  .tile.selected {
    transform: translateY(-6px) scale(1.06);
    outline: 5px solid var(--pink-deep);
    outline-offset: 2px;
  }
  .tile.lifted {
    opacity: 0.3;
  }
  .tile.used {
    visibility: hidden;
  }
  .ghost {
    position: fixed;
    z-index: 20;
    display: grid;
    place-items: center;
    border-radius: 22px;
    border: var(--line) solid var(--ink);
    background: var(--butter);
    box-shadow: 0 14px 24px rgba(91, 58, 41, 0.3);
    font-size: clamp(1.8rem, 5.4vmin, 2.8rem);
    font-weight: 650;
    color: var(--ink);
    pointer-events: none;
    transform: scale(1.08) rotate(-3deg);
  }

  @media (max-aspect-ratio: 1/1) {
    main {
      grid-template-columns: 1fr;
      align-content: center;
    }
    .tray {
      grid-template-columns: repeat(5, 1fr);
      max-width: 640px;
    }
  }
  @media (max-height: 700px) {
    .note :global(svg) {
      display: none;
    }
    .note {
      min-height: 0;
    }
  }

  @keyframes shake {
    20%,
    60% {
      transform: translateX(-8px);
    }
    40%,
    80% {
      transform: translateX(8px);
    }
  }
  @keyframes rise {
    from {
      transform: translateY(10px);
      opacity: 0;
    }
  }
</style>
