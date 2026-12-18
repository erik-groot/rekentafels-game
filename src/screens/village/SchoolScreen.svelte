<script lang="ts">
  // School: de juf doet een kunstje voor in een paar stapjes; jij tikt de stapjes na in de
  // goede volgorde (een geheugenspelletje, eerst 2 en later 4 stapjes). Een dier leert meer
  // kunstjes naarmate het je beter kent. Thuis doet het die soms als je het aantikt.
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { game, learnTrick } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { ACTIVITIES, companionsOf, MOVES, nextTrick, trickDef, type Move, type TrickId } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Step = 'who' | 'watch' | 'copy' | 'done';
  let step: Step = $state('who');
  let pet: OwnedAnimal | null = $state(null);
  let trick: TrickId | null = $state(null);
  let mood = $state(0);
  let say = $state('Welk dier gaat er vandaag naar school?');
  const mates = $derived(companionsOf(game));
  const host = ACTIVITIES.school.host;
  const moves = $derived(trick ? trickDef(trick).moves : []);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;
  let showing = $state(-1);
  let input: Move[] = $state([]);
  let busy = $state(false);
  let timers: ReturnType<typeof setTimeout>[] = [];

  const note = (a: OwnedAnimal) => {
    const n = (a.tricks ?? []).length;
    const next = nextTrick(a);
    if (next.trick === null && n < 6) return 'Eerst nog wat aaien';
    return n === 1 ? 'Kent 1 kunstje' : n ? `Kent ${n} kunstjes` : null;
  };

  function choose(a: OwnedAnimal) {
    const next = nextTrick(a);
    if (next.trick === null) {
      sfx.wrong();
      say = next.reason;
      return;
    }
    sfx.pop();
    pet = a;
    trick = next.trick;
    input = [];
    say = `${a.name} gaat ${trickDef(next.trick).name.toLowerCase()} leren! Kijk goed hoe ik het doe.`;
    step = 'watch';
    later(demo, 1400);
  }

  function later(fn: () => void, ms: number) {
    timers.push(setTimeout(fn, ms));
  }

  function demo() {
    busy = true;
    step = 'watch';
    input = [];
    moves.forEach((m, i) => {
      later(() => {
        showing = i;
        sfx.key();
        reacts.juf = { kind: 'move', move: m, n: ++rn };
      }, i * 1100);
    });
    later(
      () => {
        showing = -1;
        busy = false;
        step = 'copy';
        say = `Nu jij! Tik de ${moves.length} stapjes in de goede volgorde, dan doet ${pet!.name} ze na.`;
      },
      moves.length * 1100 + 300,
    );
  }

  function tapMove(m: Move) {
    if (busy || step !== 'copy') return;
    const want = moves[input.length];
    if (m !== want) {
      sfx.wrong();
      busy = true;
      reacts[pet!.id] = { kind: 'say', text: 'Hè?', n: ++rn };
      say = 'Oeps, dat was een ander stapje. Ik doe het nog een keer voor!';
      later(demo, 1600);
      return;
    }
    sfx.pop();
    input = [...input, m];
    reacts[pet!.id] = { kind: 'move', move: m, n: ++rn };
    if (input.length === moves.length) {
      busy = true;
      later(learned, 900);
    }
  }

  function learned() {
    const r = learnTrick(pet!.id, trick!);
    sfx.fanfare();
    mood++;
    reacts[pet!.id] = { kind: 'trick', trick: trick!, n: ++rn };
    later(() => (reacts[pet!.id] = { kind: 'love', hearts: r.ok ? r.hearts : 1, n: ++rn }), 1500);
    say = `Hoera! ${pet!.name} kan nu ${trickDef(trick!).name.toLowerCase()}! Thuis doet ${pet!.name} het soms als je het aantikt.`;
    step = 'done';
    busy = false;
  }

  function again() {
    for (const t of timers) clearTimeout(t);
    timers = [];
    pet = null;
    trick = null;
    step = 'who';
    say = 'Wie leert er nu een kunstje?';
  }

  $effect(() => () => timers.forEach(clearTimeout));
</script>

{#snippet icon(m: Move, size: number)}
  <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden="true">
    <g fill="none" stroke="#5B4636" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      {#if m === 'poot'}
        <ellipse cx="30" cy="38" rx="13" ry="11" fill="#E07A5F" />
        {#each [[14, 22], [24, 14], [36, 14], [46, 22]] as d, i (i)}
          <ellipse cx={d[0]} cy={d[1]} rx="5" ry="6.5" fill="#E07A5F" />
        {/each}
      {:else if m === 'draai'}
        <path d="M46 30 A16 16 0 1 1 38 16" stroke="#3D5A80" stroke-width="6" />
        <path d="M30 8 L42 14 L34 25" stroke="#3D5A80" stroke-width="6" />
      {:else if m === 'spring'}
        <path d="M8 52 H52" />
        <path d="M30 44 V12 M18 24 L30 10 L42 24" stroke="#81B29A" stroke-width="7" />
      {:else}
        <path d="M14 14 Q46 12 44 44" stroke="#F2A93B" stroke-width="7" />
        <path d="M32 36 L44 48 L54 34" stroke="#F2A93B" stroke-width="7" />
      {/if}
    </g>
  </svg>
{/snippet}

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'who' || !pet || !trick}
    <MatesRow animals={mates} onpick={choose} {note} />
  {:else}
    <div class="lesson">
      <h2 class="trick">{trickDef(trick).name}</h2>
      <div class="slots">
        {#each moves as m, i (i)}
          <div class="slot" class:show={showing === i} class:done={i < input.length || step === 'done'}>
            {#if showing === i || i < input.length || step === 'done'}
              {@render icon(m, 50)}
            {:else}
              <span>{i + 1}</span>
            {/if}
          </div>
        {/each}
      </div>
      <div class="stage">
        <figure>
          <svg viewBox="0 0 200 240" overflow="visible"><AnimalSprite species={host.species} cx={100} feet={232} width={200} wear={host.wear} react={reacts.juf ?? null} /></svg>
          <figcaption>{host.name}</figcaption>
        </figure>
        <figure>
          <svg viewBox="0 0 200 240" overflow="visible"><AnimalSprite species={pet.species} cx={100} feet={232} width={200} wear={pet.wear} tricks={pet.tricks} react={reacts[pet.id] ?? null} flip /></svg>
          <figcaption>{pet.name}</figcaption>
        </figure>
      </div>
      {#if step === 'done'}
        <div class="row">
          <button class="ui-btn" onclick={onback}>Terug</button>
          <button class="ui-btn coral" onclick={again}>Nog een dier</button>
        </div>
      {:else}
        <div class="moves">
          {#each MOVES as mv (mv.id)}
            <button class="move" disabled={busy || step !== 'copy'} onclick={() => tapMove(mv.id)}>
              {@render icon(mv.id, 54)}
              <span>{mv.name}</span>
            </button>
          {/each}
        </div>
        <button class="ui-btn small" disabled={busy} onclick={demo}>Nog eens voordoen</button>
      {/if}
    </div>
  {/if}
</ActivityShell>

<style>
  .lesson {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .trick {
    margin: 0;
    padding: 6px 20px;
    border-radius: 16px;
    background: var(--ui-paper);
    font: 700 1.5rem var(--font);
    box-shadow: var(--ui-shadow);
  }
  .slots {
    display: flex;
    gap: 10px;
  }
  .slot {
    width: 70px;
    height: 70px;
    border-radius: 20px;
    border: 3px dashed #b9a58c;
    background: rgba(255, 252, 246, 0.7);
    display: grid;
    place-items: center;
    font: 700 1.6rem var(--font);
    color: #b9a58c;
    transition: transform 0.2s;
  }
  .slot.show {
    border: 3px solid var(--ui-coral);
    background: var(--ui-paper);
    transform: scale(1.12);
  }
  .slot.done {
    border: 3px solid var(--ui-sage);
    background: #eef5ee;
  }
  .stage {
    display: flex;
    gap: 40px;
    align-items: flex-end;
  }
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  figure svg {
    width: min(170px, 22vh);
    height: min(204px, 26.4vh);
  }
  figcaption {
    font: 700 1rem var(--font);
    padding: 2px 12px;
    border-radius: 10px;
    background: var(--ui-paper);
  }
  .moves {
    display: flex;
    gap: 12px;
  }
  .move {
    width: 112px;
    padding: 10px 4px 8px;
    border-radius: 22px;
    background: var(--ui-paper);
    box-shadow: 0 5px 0 #e2d6c3;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font: 700 1rem var(--font);
    color: var(--ui-ink);
  }
  .move:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #e2d6c3;
  }
  .move:disabled {
    opacity: 0.55;
  }
  .small {
    font-size: 0.95rem;
    min-height: 2.6rem;
  }
  .row {
    display: flex;
    gap: 12px;
  }
</style>
