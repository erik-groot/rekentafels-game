<script lang="ts">
  // Kasteel: feest! Kies een van al je dieren voor de troon. Dat dier draagt vandaag de
  // kroon, ook thuis. Je maatjes dansen erbij.
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { crown, game } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { companionsOf, royalToday } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  const mates = $derived(companionsOf(game));
  let royal = $state(royalToday(game, new Date()));
  const king = $derived(game.animals.find((a) => a.id === royal) ?? null);
  const guests = $derived(mates.filter((a) => a.id !== royal).slice(0, 2));
  let say = $state(
    royalToday(game, new Date())
      ? 'Vandaag is er al iemand met de kroon. Wil je iemand anders kiezen?'
      : 'Welkom op het kasteel! Wie mag er vandaag op de troon? Kies uit al je dieren.',
  );
  let mood = $state(0);
  let party = $state(0);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  function choose(a: OwnedAnimal) {
    if (a.id === royal) return;
    const r = crown(a.id);
    if (!r.ok) return;
    royal = a.id;
    sfx.fanfare();
    mood++;
    party++;
    reacts[a.id] = { kind: 'love', hearts: r.hearts || 1, n: ++rn };
    for (const g of mates) if (g.id !== a.id) reacts[g.id] = { kind: 'trick', trick: 'dansje', n: ++rn };
    say = `Hoera! ${a.name} draagt vandaag de kroon. Thuis zie je het ook!`;
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  <svg viewBox="0 0 700 420" class="hall">
    <path d="M250 420 L300 250 H400 L450 420 Z" fill="#C9485A" />
    <path d="M262 420 L306 262 H394 L438 420" fill="none" stroke="#F2C14E" stroke-width="5" />
    <!-- troon -->
    <g stroke="#8C6A1F" stroke-width="5" stroke-linejoin="round">
      <path d="M260 330 V90 Q260 60 290 70 L320 40 L350 70 L380 40 L410 70 Q440 60 440 90 V330 Z" fill="#F2C14E" />
      <rect x="282" y="96" width="136" height="170" rx="18" fill="#C9485A" />
      <rect x="236" y="250" width="228" height="40" rx="14" fill="#F2C14E" />
      <rect x="250" y="288" width="200" height="60" rx="10" fill="#E0B23E" />
      <circle cx="320" cy="40" r="9" fill="#9CC9E6" />
      <circle cx="380" cy="40" r="9" fill="#F4A6B8" />
    </g>
    {#if king}
      {#key king.id}
        <g class="sit">
          <AnimalSprite species={king.species} cx={350} feet={262} width={170} name={king.name} wear={king.wear} crown react={reacts[king.id] ?? null} />
        </g>
      {/key}
    {/if}
    {#each guests as g, i (g.id)}
      <AnimalSprite species={g.species} cx={i ? 590 : 110} feet={410} width={150} flip={i === 1} name={g.name} wear={g.wear} react={reacts[g.id] ?? null} />
    {/each}
    {#key party}
      {#if party}
        {#each Array.from({ length: 28 }, (_, i) => i) as i (i)}
          <rect
            class="confetti"
            x={20 + ((i * 97) % 660)}
            y="-20"
            width="12"
            height="18"
            rx="3"
            fill={['#E07A5F', '#F2C14E', '#81B29A', '#9CC9E6', '#F4A6B8'][i % 5]}
            style="animation-delay:{(i % 7) * 0.12}s; --r:{(i % 2 ? 1 : -1) * (120 + i * 20)}deg"
          />
        {/each}
      {/if}
    {/key}
  </svg>

  <div class="pick">
    {#each game.animals as a (a.id)}
      <button class="who" class:on={royal === a.id} onclick={() => choose(a)}>
        <svg viewBox="0 0 200 240" width="62" height="74"><AnimalSprite species={a.species} cx={100} feet={232} width={200} wear={a.wear} crown={royal === a.id} still /></svg>
        <span>{a.name}</span>
      </button>
    {/each}
  </div>
</ActivityShell>

<style>
  .hall {
    width: min(100%, 760px);
    max-height: calc(100% - 130px);
    overflow: visible;
  }
  .sit {
    animation: sit 0.6s cubic-bezier(0.34, 1.5, 0.64, 1);
  }
  @keyframes sit {
    from {
      transform: translateY(-60px);
      opacity: 0;
    }
  }
  .confetti {
    animation: confetti 2.4s ease-in forwards;
    transform-box: fill-box;
    transform-origin: center;
  }
  @keyframes confetti {
    to {
      transform: translateY(460px) rotate(var(--r));
      opacity: 0.2;
    }
  }
  .pick {
    display: flex;
    gap: 8px;
    max-width: 100%;
    overflow-x: auto;
    padding: 6px 4px 10px;
  }
  .who {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 8px;
    border-radius: 18px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    border: 3px solid transparent;
    font: 700 0.85rem var(--font);
  }
  .who.on {
    border-color: var(--ui-gold);
    background: #fff6d8;
  }
</style>
