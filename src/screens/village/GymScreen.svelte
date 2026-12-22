<script lang="ts">
  // Gymzaal: kangoeroesprongen op de getallenmat. Kies een tafel die ze al kent; het dier
  // springt telkens zo ver en jij tikt waar het landt. Mis? Het dier stuitert terug, we tellen
  // samen, en je probeert het nog eens. Aan het eind altijd een medaille (goud als het foutloos was).
  import { cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import { onDestroy } from 'svelte';
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { game, gym } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { countAlong } from '../../lib/countAlong';
  import { sfx } from '../../lib/sound';
  import { companionsOf, knownTables } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  const JUMPS = 5;
  type Step = 'who' | 'table' | 'jump' | 'done';
  let step: Step = $state('who');
  let pet: OwnedAnimal | null = $state(null);
  let mood = $state(0);
  let say = $state('Wie gaat er springen?');
  const mates = $derived(companionsOf(game));
  const tables = $derived(knownTables(game));
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  let t = $state(2);
  let pos = $state(0);
  let jumps = $state(0);
  let mistakes = $state(0);
  let busy = $state(false);
  let arcs: { from: number; to: number }[] = $state([]);
  let missed: number[] = $state([]);
  let counted = $state(0);
  const along = countAlong();
  onDestroy(along.stop);
  let medal: 'goud' | 'zilver' | null = $state(null);

  // springen: x in tegels, met een boogje erboven
  const x = new Tween(0, { duration: 650, easing: cubicOut });
  let from = $state(0);
  let to = $state(0);
  const lift = $derived.by(() => {
    if (to === from) return 0;
    const p = Math.max(0, Math.min(1, (x.current - from) / (to - from)));
    return Math.sin(Math.PI * p);
  });

  let width = $state(800);
  const tiles = $derived(JUMPS * t + 4);
  const tw = $derived(Math.max(44, Math.min(78, width / (t + 3.6))));
  // zoveel mogelijk van de vorige sprong in beeld, maar de volgende landingsplek altijd
  const back = $derived(Math.max(1, Math.floor(width / tw - t - 2)));
  const shift = $derived(Math.max(0, pos - back) * tw);

  function chooseMate(a: OwnedAnimal) {
    sfx.pop();
    pet = a;
    step = 'table';
    say = `Hoe ver springt ${a.name}? Kies een tafel.`;
  }

  function chooseTable(n: number) {
    sfx.pop();
    t = n;
    pos = 0;
    jumps = 0;
    mistakes = 0;
    arcs = [];
    missed = [];
    counted = 0;
    medal = null;
    x.set(0, { duration: 0 });
    from = to = 0;
    step = 'jump';
    say = `${pet!.name} springt telkens ${n} verder. Tik waar ${pet!.name} landt!`;
  }

  async function hopTo(n: number, ms = 650) {
    from = x.current;
    to = n;
    await x.set(n, { duration: ms });
    from = to = n;
  }

  async function tap(n: number) {
    if (busy || n <= pos) return;
    busy = true;
    const target = pos + t;
    if (n === target) {
      sfx.key();
      await hopTo(n);
      sfx.correct();
      arcs = [...arcs, { from: pos, to: n }];
      pos = n;
      jumps++;
      missed = [];
      counted = 0;
      if (jumps === JUMPS) {
        finish();
        return;
      }
      say = ['Hop! Goed zo. En nu?', `Ja, ${n}! Waar landt ${pet!.name} nu?`, 'Wat een sprong! Nog een keer.'][jumps % 3];
      busy = false;
      return;
    }
    // mis: erheen springen en terugstuiteren, dan samen tellen
    mistakes++;
    missed = [...missed, n];
    sfx.key();
    await hopTo(n, 520);
    sfx.wrong();
    reacts[pet!.id] = { kind: 'say', text: 'Boing!', n: ++rn };
    await hopTo(pos, 520);
    say = `Boing! Tel maar ${t} tegels mee vanaf ${pos}.`;
    counted = 0;
    along.start(
      () => {
        counted++;
        sfx.key();
        if (counted < t) return true;
        say = `${pos} en ${t} verder... Probeer het nog eens!`;
        busy = false;
        return false;
      },
      380,
      300,
    );
  }

  function finish() {
    const r = gym(pet!.id, mistakes);
    medal = r.ok ? r.medal : mistakes ? 'zilver' : 'goud';
    sfx.fanfare();
    mood++;
    reacts[pet!.id] = { kind: 'love', hearts: r.ok ? r.hearts || 1 : 1, n: ++rn };
    say =
      medal === 'goud'
        ? `Allemaal goed! ${Array.from({ length: JUMPS + 1 }, (_, i) => i * t).join(', ')}. Een gouden medaille voor ${pet!.name}!`
        : `Knap gesprongen! Een zilveren medaille voor ${pet!.name}. De volgende keer goud?`;
    setTimeout(() => {
      step = 'done';
      busy = false;
    }, 900);
  }

  function again() {
    step = 'who';
    pet = null;
    say = 'Wie springt er nu?';
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'who' || !pet}
    <MatesRow animals={mates} onpick={chooseMate} note={(a) => (a.medals ? `${a.medals.goud} goud, ${a.medals.zilver} zilver` : null)} />
  {:else if step === 'table'}
    <MatesRow animals={[pet]} size={150} />
    <div class="tables">
      {#each tables as n (n)}
        <button class="table" onclick={() => chooseTable(n)}><b>{n}</b><small>per sprong</small></button>
      {/each}
    </div>
  {:else if step === 'jump'}
    <div class="gym" bind:clientWidth={width}>
      <div class="progress">
        {#each Array.from({ length: JUMPS }, (_, i) => i) as i (i)}
          <span class:on={i < jumps}></span>
        {/each}
      </div>
      <div class="strip" style="transform: translateX({-shift}px); --tw:{tw}px">
        <svg class="arcs" width={tiles * tw} height="150" viewBox="0 0 {tiles * tw} 150">
          {#each arcs as a, i (i)}
            {@const x1 = (a.from + 0.5) * tw}
            {@const x2 = (a.to + 0.5) * tw}
            <path d="M{x1} 146 Q{(x1 + x2) / 2} {-30} {x2} 146" fill="none" stroke="#E07A5F" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" />
            <text x={(x1 + x2) / 2} y="54" class="plus">+{t}</text>
          {/each}
        </svg>
        <div class="pet" style="left:{(x.current + 0.5) * tw}px; bottom:{lift * (70 + t * 5)}px">
          <svg viewBox="0 0 200 240" width={Math.max(84, tw * 1.3)} height={Math.max(84, tw * 1.3) * 1.2} overflow="visible">
            <AnimalSprite species={pet.species} cx={100} feet={232} width={200} wear={pet.wear} react={reacts[pet.id] ?? null} />
          </svg>
        </div>
        <div class="mat">
          {#each Array.from({ length: tiles }, (_, i) => i) as n (n)}
            <button
              class="tile"
              class:hit={n > 0 && n % t === 0 && n <= pos}
              class:miss={missed.includes(n)}
              class:count={counted > 0 && n > pos && n <= pos + counted}
              disabled={n <= pos || busy}
              onclick={() => tap(n)}
            >
              {n}
            </button>
          {/each}
        </div>
      </div>
    </div>
  {:else}
    <div class="done">
      <MatesRow animals={[pet]} {reacts} size={150} />
      <div class="medal {medal}">
        <span class="ribbon"></span>
        <b>{medal === 'goud' ? 'Goud' : 'Zilver'}</b>
      </div>
    </div>
    <div class="row">
      <button class="ui-btn" onclick={onback}>Terug</button>
      <button class="ui-btn coral" onclick={again}>Nog een keer</button>
    </div>
  {/if}
</ActivityShell>

<style>
  .tables {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    max-width: 640px;
  }
  .table {
    width: 108px;
    height: 100px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: 0 5px 0 #e2d6c3;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--ui-ink);
  }
  .table b {
    font: 700 2.4rem var(--font);
    line-height: 1;
  }
  .table small {
    font: 600 0.85rem var(--font-body);
    color: var(--ui-soft);
  }
  .gym {
    width: 100%;
    overflow: hidden;
    padding: 10px 0 18px;
  }
  .progress {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-bottom: 18px;
  }
  .progress span {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--ui-paper);
    border: 3px solid #5b4636;
  }
  .progress span.on {
    background: var(--ui-gold);
  }
  .strip {
    position: relative;
    width: max-content;
    padding-top: 150px;
    transition: transform 0.6s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  .arcs {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
  }
  .plus {
    font: 700 22px var(--font);
    fill: #e07a5f;
    text-anchor: middle;
  }
  .pet {
    position: absolute;
    bottom: 0;
    transform: translate(-50%, calc(-1 * var(--tw) - 4px));
    pointer-events: none;
    z-index: 1;
  }
  .mat {
    display: flex;
  }
  .tile {
    width: var(--tw);
    height: var(--tw);
    flex: none;
    box-sizing: border-box;
    border: 3px solid #3d5a80;
    border-right: none;
    background: #9cc9e6;
    color: #1f3550;
    font: 700 calc(var(--tw) * 0.38) var(--font);
  }
  .tile:nth-child(even) {
    background: #b9daee;
  }
  .tile:first-child {
    border-radius: 12px 0 0 12px;
  }
  .tile:last-child {
    border-right: 3px solid #3d5a80;
  }
  .tile:disabled {
    color: rgba(31, 53, 80, 0.55);
  }
  .tile.hit {
    background: var(--ui-gold);
    color: var(--ui-ink);
  }
  .tile.count {
    background: #ffe9a8;
  }
  .tile.miss:not(.count) {
    background: #f4c6b8;
  }
  .done {
    display: flex;
    align-items: center;
    gap: 30px;
  }
  .medal {
    position: relative;
    width: 150px;
    height: 150px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    border: 5px solid #5b4636;
    box-shadow:
      inset 0 0 0 10px rgba(255, 255, 255, 0.35),
      var(--ui-shadow);
    animation: pop 0.5s cubic-bezier(0.34, 1.5, 0.64, 1);
  }
  .medal.goud {
    background: #f2c14e;
  }
  .medal.zilver {
    background: #c9d3da;
  }
  .medal b {
    font: 700 1.8rem var(--font);
  }
  .ribbon {
    position: absolute;
    top: -70px;
    width: 60px;
    height: 80px;
    background: linear-gradient(90deg, #e07a5f 0 50%, #3d5a80 50%);
    border: 4px solid #5b4636;
    border-bottom: none;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
    z-index: -1;
  }
  .row {
    display: flex;
    gap: 12px;
  }
  @keyframes pop {
    from {
      transform: scale(0.3) rotate(-20deg);
    }
  }
</style>
