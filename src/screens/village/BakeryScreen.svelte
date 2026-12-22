<script lang="ts">
  // Bakkerij: kies een vorm, leg rij voor rij koekjes op de bakplaat (licht rekenen:
  // "3 rijen van 4"), de oven in, versieren, en de koekjes gaan in je mandje.
  import { onDestroy, untrack } from 'svelte';
  import type { Reaction } from '../../art/AnimalSprite.svelte';
  import Cookie from '../../art/treats/Cookie.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { bakeCookies, feed, game } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { countAlong } from '../../lib/countAlong';
  import { sfx } from '../../lib/sound';
  import { basketRoom, choices, COOKIES, companionsOf, ICINGS, knownTables, TRAY_PRICE, type CookieShape, type Icing } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Step = 'shape' | 'tray' | 'count' | 'oven' | 'icing' | 'done';
  let step: Step = $state('shape');
  let shape: CookieShape = $state('hartje');
  let icing: Icing | null = $state(null);
  let rows = $state(3);
  let cols = $state(4);
  let filled = $state(0);
  let options: number[] = $state([]);
  let wrong: number[] = $state([]);
  let counted = $state(0);
  const along = countAlong();
  onDestroy(along.stop);
  let mood = $state(0);
  let given = $state(false);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;
  const mates = $derived(companionsOf(game));
  const total = $derived(rows * cols);

  function blocked(): string | null {
    if (game.coins < TRAY_PRICE) return `Een bakplaat kost ${TRAY_PRICE} muntjes, en je hebt er ${game.coins}. Verdien eerst wat muntjes met rekenen!`;
    if (basketRoom(game) < 1) return 'Je mandje is vol! Geef eerst wat lekkers weg aan je dieren.';
    return null;
  }
  let say = $state(untrack(() => blocked() ?? 'Welke vorm koekjes bakken we?'));

  function pickShape(s: CookieShape) {
    const no = blocked();
    if (no) {
      sfx.wrong();
      say = no;
      return;
    }
    sfx.pop();
    shape = s;
    // een tafel die ze kent, niet meer dan 25 koekjes op de plaat
    const tables = knownTables(game);
    cols = tables[Math.floor(Math.random() * tables.length)];
    const maxRows = Math.max(2, Math.min(5, Math.floor(25 / cols)));
    rows = 2 + Math.floor(Math.random() * (maxRows - 1));
    filled = 0;
    step = 'tray';
    say = `Leg ${rows} rijen van ${cols} koekjes. Tik op de bakplaat om een rij te leggen!`;
  }

  function fillRow() {
    if (filled >= rows) return;
    sfx.plop();
    filled++;
    if (filled < rows) {
      say = `${filled === 1 ? 'Eén rij' : `${filled} rijen`}. Nog ${rows - filled}!`;
      return;
    }
    options = choices(total, cols);
    wrong = [];
    counted = 0;
    step = 'count';
    say = `${rows} rijen van ${cols}. Hoeveel koekjes zijn het samen?`;
  }

  function answer(n: number) {
    along.stop();
    if (n !== total) {
      sfx.wrong();
      wrong = [...wrong, n];
      say = 'Bijna! Laten we samen tellen, rij voor rij.';
      counted = 0;
      along.start(() => {
        counted++;
        sfx.key();
        if (counted < rows) return true;
        say = `${Array.from({ length: rows }, (_, i) => (i + 1) * cols).join(', ')}. Probeer het nog eens!`;
        return false;
      }, 700);
      return;
    }
    sfx.correct();
    mood++;
    counted = 0;
    step = 'oven';
    say = `Ja, ${total} koekjes! De oven in...`;
    setTimeout(() => {
      sfx.ding();
      mood++;
      step = 'icing';
      say = 'Ting! Ze zijn klaar. Welke kleur glazuur?';
    }, 2600);
  }

  function ice(i: Icing) {
    sfx.pop();
    icing = i;
  }

  function finish() {
    if (!icing) return;
    const room = basketRoom(game);
    const r = bakeCookies(shape, icing, total);
    if (!r.ok) {
      sfx.wrong();
      say = r.reason;
      return;
    }
    sfx.coin();
    mood++;
    step = 'done';
    given = false;
    say = room < total ? `Er pasten er ${room} in je mandje. Geef er een aan een maatje!` : `${total} koekjes in je mandje! Geef er meteen een aan een maatje?`;
  }

  function give(a: OwnedAnimal) {
    const i = game.basket.findIndex((b) => b.kind === 'koek' && b.shape === shape && b.icing === icing);
    if (i < 0) return;
    const r = feed(a.id, i);
    if (!r.ok) return;
    if (r.full) {
      reacts[a.id] = { kind: 'full', n: ++rn };
      say = `${a.name} zit vol. Morgen weer!`;
      return;
    }
    sfx.munch();
    given = true;
    reacts[a.id] = { kind: r.favorite ? 'fav' : 'eat', hearts: r.hearts, n: ++rn };
    say = r.discovered ? `Wauw! Dat is het lievelingskoekje van ${a.name}!` : r.favorite ? `${a.name} smult: lievelingskoekje!` : `${a.name} vindt het heerlijk!`;
  }

  function again() {
    sfx.pop();
    icing = null;
    step = 'shape';
    say = blocked() ?? 'Nog een plaat? Welke vorm?';
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'shape'}
    <div class="shapes">
      {#each COOKIES as c (c.id)}
        <button class="shape" onclick={() => pickShape(c.id)}>
          <svg viewBox="-6 -6 112 112" width="92" height="92"><Cookie shape={c.id} baked={false} /></svg>
          <strong>{c.name}</strong>
        </button>
      {/each}
    </div>
    <p class="price">Een bakplaat kost {TRAY_PRICE} muntjes.</p>
  {:else}
    <button class="tray" class:hot={step === 'oven'} onclick={fillRow} disabled={step !== 'tray'} aria-label="bakplaat">
      {#each Array.from({ length: rows }, (_, r) => r) as r (r)}
        <div class="row-line" class:lit={r < counted} class:empty={r >= filled}>
          {#each Array.from({ length: cols }, (_, c) => c) as c (c)}
            <span class="spot" style="--d:{c * 0.04}s">
              {#if r < filled}
                <svg viewBox="-6 -6 112 112"><Cookie {shape} baked={step !== 'tray' && step !== 'count'} icing={step === 'icing' || step === 'done' ? icing : null} /></svg>
              {/if}
            </span>
          {/each}
          {#if r < counted}<b class="sum">{(r + 1) * cols}</b>{/if}
        </div>
      {/each}
      {#if step === 'oven'}
        <div class="oven"><span class="timer"></span></div>
      {/if}
    </button>

    {#if step === 'count'}
      <div class="answers">
        {#each options as n (n)}
          <button class="answer" disabled={wrong.includes(n)} onclick={() => answer(n)}>{n}</button>
        {/each}
      </div>
    {:else if step === 'icing'}
      <div class="icings">
        {#each ICINGS as i (i.id)}
          <button class="icing" class:on={icing === i.id} style="background:{i.color}" onclick={() => ice(i.id)} aria-label={i.id}></button>
        {/each}
        <button class="ui-btn coral" disabled={!icing} onclick={finish}>Klaar! ({TRAY_PRICE} muntjes)</button>
      </div>
    {:else if step === 'done'}
      <MatesRow animals={mates} {reacts} size={100} onpick={given ? undefined : give} />
      <div class="buttons">
        <button class="ui-btn" onclick={onback}>Terug</button>
        <button class="ui-btn coral" onclick={again}>Nog een plaat</button>
      </div>
    {/if}
  {/if}
</ActivityShell>

<style>
  .shapes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
  .shape {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 14px 16px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
  }
  .shape strong {
    font: 700 1.15rem var(--font);
  }
  .price {
    margin: 0;
    padding: 6px 16px;
    border-radius: 14px;
    background: rgba(255, 252, 246, 0.85);
    font: 700 1.1rem var(--font);
  }
  .tray {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px 22px;
    border-radius: 18px;
    background: #9aa4ad;
    border: 6px solid #5f6b75;
    box-shadow: inset 0 0 0 4px #b9c2ca, var(--ui-shadow);
  }
  .tray:not(:disabled) {
    cursor: pointer;
  }
  .row-line {
    position: relative;
    display: flex;
    gap: 6px;
    padding: 4px;
    border-radius: 12px;
  }
  .row-line.empty {
    background: rgba(255, 255, 255, 0.18);
    outline: 3px dashed rgba(255, 255, 255, 0.6);
  }
  .row-line.lit {
    background: rgba(242, 193, 78, 0.5);
  }
  .spot {
    display: block;
    width: min(7vw, 58px);
    height: min(7vw, 58px);
  }
  .spot svg {
    width: 100%;
    height: 100%;
    animation: drop 0.3s cubic-bezier(0.34, 1.5, 0.64, 1) both;
    animation-delay: var(--d);
  }
  .sum {
    position: absolute;
    right: -46px;
    top: 50%;
    transform: translateY(-50%);
    min-width: 40px;
    padding: 2px 8px;
    border-radius: 14px;
    background: var(--ui-gold);
    font: 700 1.2rem var(--font);
    text-align: center;
  }
  .tray.hot {
    animation: glow 0.8s ease-in-out infinite alternate;
  }
  .oven {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: rgba(224, 122, 95, 0.35);
  }
  .timer {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    border: 10px solid #fffcf6;
    border-top-color: var(--ui-coral);
    animation: spin 0.8s linear infinite;
  }
  .answers {
    display: flex;
    gap: 16px;
  }
  .answer {
    width: 104px;
    height: 104px;
    border-radius: 26px;
    background: var(--ui-paper);
    box-shadow: 0 5px 0 #e2d6c3;
    font: 700 2.6rem var(--font);
    color: var(--ui-ink);
  }
  .answer:disabled {
    opacity: 0.35;
  }
  .icings {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
  .icing {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    border: 4px solid #5b4636;
  }
  .icing.on {
    box-shadow: 0 0 0 5px var(--ui-coral);
  }
  .buttons {
    display: flex;
    gap: 12px;
  }
  @keyframes drop {
    from {
      transform: translateY(-30px) scale(0.6);
      opacity: 0;
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes glow {
    to {
      box-shadow: inset 0 0 0 4px #f2c14e, 0 0 30px rgba(224, 122, 95, 0.6);
    }
  }
</style>
