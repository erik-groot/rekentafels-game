<script lang="ts">
  // Sterrenwacht: kies een tafel en verbind de sterren in sprongen (bij de 4: 4, 8, 12, ...).
  // Er staan ook losse sterren tussen die er niet bij horen. Als alles verbonden is,
  // verschijnt er een sterrenbeeld.
  import type { AreaId } from '../../lib/catalog';
  import { findConstellation, game } from '../../lib/game.svelte';
  import { sfx } from '../../lib/sound';
  import { CONSTELLATIONS, decoys, nextConstellation, type Constellation } from '../../lib/stars';
  import { knownTables } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  let say = $state('Kijk door de telescoop! Met welke sprongen verbinden we de sterren?');
  let mood = $state(0);
  const tables = $derived(knownTables(game));
  let t = $state(0);
  let shape: Constellation | null = $state(null);
  let stars: { x: number; y: number; v: number; real: boolean }[] = $state([]);
  let linked = $state(0);
  let shake: number | null = $state(null);
  let complete = $state(false);

  function start(n: number) {
    sfx.pop();
    t = n;
    const c = nextConstellation(game.constellations);
    shape = c;
    linked = 0;
    complete = false;
    const real = c.points.map(([x, y], i) => ({ x, y, v: (i + 1) * n, real: true }));
    const extra: typeof real = [];
    for (const v of decoys(n, c.points.length, 4)) {
      for (let tries = 0; tries < 60; tries++) {
        const x = 70 + Math.random() * 760;
        const y = 50 + Math.random() * 420;
        if ([...real, ...extra].every((s) => Math.hypot(s.x - x, s.y - y) > 90)) {
          extra.push({ x, y, v, real: false });
          break;
        }
      }
    }
    stars = [...real, ...extra];
    say = `Begin bij ${n}, en spring telkens ${n} verder. Tik de sterren in de goede volgorde.`;
  }

  function tap(i: number) {
    if (complete) return;
    const s = stars[i];
    const want = (linked + 1) * t;
    if (s.v !== want) {
      sfx.wrong();
      shake = i;
      setTimeout(() => (shake = null), 500);
      say = linked ? `Na ${linked * t} komt ${linked * t} + ${t}. Welke ster is dat?` : `We beginnen bij ${t}. Zoek de ster met ${t}.`;
      return;
    }
    sfx.key();
    linked++;
    if (linked === shape!.points.length) {
      finish();
      return;
    }
    say = linked === 1 ? 'Goed! En nu de volgende sprong.' : `${want}! Verder maar.`;
  }

  function finish() {
    complete = true;
    const r = findConstellation(shape!.id);
    sfx.fanfare();
    mood++;
    const name = shape!.name;
    say = r.ok && r.fresh ? `Kijk! Het is ${name}! Een nieuw sterrenbeeld voor je verzameling.` : `Kijk! Het is ${name}!`;
  }

  const path = $derived.by(() => {
    if (!shape) return '';
    const pts = shape.points.slice(0, linked);
    if (!pts.length) return '';
    return `M${pts.map((p) => p.join(' ')).join(' L')}${complete && shape.closed ? ' Z' : ''}`;
  });
  const found = $derived(CONSTELLATIONS.filter((c) => game.constellations.includes(c.id)).length);
</script>

{#snippet star(x: number, y: number, r: number, fill: string)}
  <path
    d={Array.from({ length: 10 }, (_, i) => {
      const rr = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z'}
    {fill}
    stroke="#B79A2A"
    stroke-width="2"
    stroke-linejoin="round"
  />
{/snippet}

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if !shape}
    <div class="tables">
      {#each tables as n (n)}
        <button class="table" onclick={() => start(n)}><b>{n}</b><small>per sprong</small></button>
      {/each}
    </div>
    <p class="count">{found} van de {CONSTELLATIONS.length} sterrenbeelden gevonden</p>
  {:else}
    <svg viewBox="0 0 900 520" class="sky">
      <rect width="900" height="520" rx="30" fill="#1F2A4D" />
      {#each Array.from({ length: 40 }, (_, i) => i) as i (i)}
        <circle cx={(i * 211) % 900} cy={(i * 97) % 520} r={i % 3 ? 1.5 : 2.5} fill="#FFFCF6" opacity=".5" />
      {/each}
      {#if complete && shape.closed}
        <path d={path} fill="#8C9BE8" opacity=".32" class="reveal" />
      {/if}
      <path d={path} fill="none" stroke="#F9E07F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      {#each stars as s, i (i)}
        {@const on = s.real && s.v <= linked * t}
        <g class="star" class:shake={shake === i} class:dim={complete && !s.real} role="button" tabindex="-1" onclick={() => tap(i)} onkeydown={() => {}}>
          <circle cx={s.x} cy={s.y} r="40" fill="transparent" />
          {@render star(s.x, s.y, on ? 24 : 20, on ? '#F9E07F' : '#FFFCF6')}
          <text x={s.x} y={s.y + 44} class="num" class:on>{s.v}</text>
        </g>
      {/each}
      {#if complete}
        <text x="450" y="58" class="name">{shape.name[0].toUpperCase() + shape.name.slice(1)}</text>
      {/if}
    </svg>
    {#if complete}
      <div class="row">
        <button class="ui-btn" onclick={onback}>Terug</button>
        <button class="ui-btn coral" onclick={() => ((shape = null), (say = 'Nog een sterrenbeeld zoeken? Kies je sprongen.'))}>Nog een</button>
      </div>
    {/if}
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
  .count {
    margin: 0;
    padding: 6px 16px;
    border-radius: 14px;
    background: var(--ui-paper);
    font: 700 1rem var(--font);
  }
  .sky {
    width: 100%;
    max-height: calc(100% - 70px);
  }
  .star {
    cursor: pointer;
    outline: none;
  }
  .star.shake {
    animation: shake 0.45s ease-in-out;
    transform-box: fill-box;
    transform-origin: center;
  }
  .star.dim {
    opacity: 0.25;
  }
  .num {
    font: 700 24px var(--font);
    fill: #c9d3ff;
    text-anchor: middle;
  }
  .num.on {
    fill: #f9e07f;
  }
  .reveal {
    animation: reveal 1s ease-out;
  }
  .name {
    font: 700 34px var(--font);
    fill: #f9e07f;
    text-anchor: middle;
  }
  .row {
    display: flex;
    gap: 12px;
  }
  @keyframes shake {
    25% {
      transform: translateX(-8px);
    }
    75% {
      transform: translateX(8px);
    }
  }
  @keyframes reveal {
    from {
      opacity: 0;
    }
  }
</style>
