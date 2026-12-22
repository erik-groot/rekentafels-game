<script lang="ts">
  // Boerderij: raap eitjes, trek wortels, pluk appels en aardbeien. Tik ze één voor één;
  // als alles van een soort geraapt is, gaat het in je mandje. Elke soort één keer per dag.
  import Produce from '../../art/treats/Produce.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { game, harvest } from '../../lib/game.svelte';
  import { sfx } from '../../lib/sound';
  import { basketRoom, HARVEST, harvestedToday, PRODUCE, type Produce as ProduceId } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Crop = Exclude<ProduceId, 'lolly'>;
  let say = $state('Goeiedag! Tik op de eitjes, de wortels, de appels en de aardbeien om ze te oogsten.');
  let mood = $state(0);
  const today = new Date();

  // waar alles ligt of hangt (in de scène van 1200 × 600), en hoe groot
  const SPOTS: Record<Crop, { x: number; y: number; s: number }[]> = {
    ei: [
      { x: 118, y: 452, s: 0.42 },
      { x: 160, y: 456, s: 0.42 },
    ],
    wortel: [
      { x: 360, y: 470, s: 0.62 },
      { x: 430, y: 474, s: 0.62 },
      { x: 500, y: 470, s: 0.62 },
    ],
    appel: [
      { x: 690, y: 220, s: 0.5 },
      { x: 770, y: 170, s: 0.5 },
      { x: 830, y: 250, s: 0.5 },
    ],
    aardbei: [
      { x: 945, y: 488, s: 0.4 },
      { x: 1010, y: 470, s: 0.4 },
      { x: 1075, y: 490, s: 0.4 },
      { x: 1135, y: 472, s: 0.4 },
    ],
  };
  const CROPS = Object.keys(HARVEST) as Crop[];
  let picked: Record<Crop, number[]> = $state({ ei: [], wortel: [], appel: [], aardbei: [] });
  let done: Record<Crop, boolean> = $state({
    ei: harvestedToday(game, 'ei', today),
    wortel: harvestedToday(game, 'wortel', today),
    appel: harvestedToday(game, 'appel', today),
    aardbei: harvestedToday(game, 'aardbei', today),
  });
  const plural = (c: Crop) => PRODUCE.find((p) => p.id === c)!.plural;

  function pick(c: Crop, i: number) {
    if (done[c] || picked[c].includes(i)) return;
    if (!basketRoom(game)) {
      sfx.wrong();
      say = 'Je mandje is vol! Geef eerst wat lekkers aan je dieren.';
      return;
    }
    sfx.pop();
    picked[c] = [...picked[c], i];
    if (picked[c].length < SPOTS[c].length) {
      say = `Nog ${SPOTS[c].length - picked[c].length}...`;
      return;
    }
    const r = harvest(c);
    if (!r.ok) {
      say = r.reason;
      picked[c] = [];
      return;
    }
    done[c] = true;
    sfx.coin();
    mood++;
    const left = CROPS.filter((x) => !done[x]);
    say = `${r.n} ${plural(c)} in je mandje!` + (left.length ? ` Wat ga je nu oogsten?` : ' Alles is geoogst. Morgen is er weer nieuw!');
  }
</script>

{#snippet crop(c: Crop)}
  {#each SPOTS[c] as p, i (i)}
    {#if !done[c]}
      <g
        class="item {c}"
        class:picked={picked[c].includes(i)}
        transform="translate({p.x} {p.y}) scale({p.s}) translate(-50 -50)"
        role="button"
        tabindex="-1"
        onclick={() => pick(c, i)}
        onkeydown={() => {}}
      >
        <!-- tikvlak: op de iPad minstens 44 px, hoe klein de tekening ook is -->
        <circle cx="50" cy="50" r={Math.max(62, 35 / p.s)} fill="transparent" />
        <g class="lift"><Produce what={c} /></g>
      </g>
    {/if}
  {/each}
{/snippet}

<ActivityShell {area} {say} {onback} hostMood={mood}>
  <div class="tally">
    {#each CROPS as c (c)}
      <span class:full={done[c]}>
        <svg viewBox="-4 -4 108 108" width="34" height="34"><Produce what={c} /></svg>
        {done[c] ? 'Morgen weer' : `${picked[c].length} / ${SPOTS[c].length}`}
      </span>
    {/each}
  </div>
  <svg viewBox="0 0 1200 600" class="farm">
    <rect width="1200" height="600" rx="34" fill="#EAF4FA" />
    <path d="M0 470 Q300 430 600 460 T1200 450 V566 Q1200 600 1166 600 H34 Q0 600 0 566 Z" fill="#A8CF8E" />

    <!-- kippenhok -->
    <g stroke="#5B4636" stroke-width="4" stroke-linejoin="round">
      <path d="M40 470 V300 L140 230 L240 300 V470 Z" fill="#E07A5F" />
      <path d="M24 306 L140 220 L256 306" fill="none" stroke-width="10" stroke="#8C3F2B" />
      <rect x="110" y="350" width="60" height="70" rx="30" fill="#5B4636" />
      <path d="M210 470 L270 380 M230 470 L290 380" stroke="#C98A5A" stroke-width="8" />
      <ellipse cx="140" cy="470" rx="70" ry="18" fill="#E9C46A" />
    </g>
    <g transform="translate(232 400)" stroke="#5B4636" stroke-width="3" stroke-linejoin="round">
      <ellipse cx="30" cy="40" rx="30" ry="24" fill="#FFFCF6" />
      <circle cx="54" cy="18" r="14" fill="#FFFCF6" />
      <path d="M50 4 q4 -10 10 -2 q4 -8 8 2" fill="#E0475A" />
      <path d="M66 18 l10 4 l-10 4 Z" fill="#F2A93B" />
      <circle cx="56" cy="15" r="2.5" fill="#5B4636" stroke="none" />
      <path d="M22 62 v12 M36 62 v12" stroke="#F2A93B" stroke-width="4" />
    </g>
    {@render crop('ei')}

    <!-- moestuin -->
    <path d="M320 460 Q430 440 540 460 L548 520 Q430 540 312 520 Z" fill="#8A5A3B" stroke="#5B4636" stroke-width="4" />
    {#each [0, 1, 2, 3, 4] as i (i)}<path d="M{330 + i * 46} 478 q10 -4 20 0" fill="none" stroke="#6E4B33" stroke-width="3" />{/each}
    {@render crop('wortel')}
    <!-- de voorkant van het bed ligt over de wortels heen: alleen het loof steekt erboven uit -->
    <path d="M312 486 Q430 474 548 486 L548 520 Q430 540 312 520 Z" fill="#8A5A3B" stroke="#5B4636" stroke-width="4" pointer-events="none" />

    <!-- appelboom -->
    <g stroke="#5B4636" stroke-width="4" stroke-linejoin="round">
      <path d="M740 470 L748 300 Q750 280 770 270 M748 320 Q730 290 706 286" fill="none" stroke="#8A5A3B" stroke-width="22" stroke-linecap="round" />
      <path d="M740 470 L748 300" fill="none" stroke-width="4" />
      <path d="M620 230 Q600 120 700 100 Q760 40 840 90 Q920 100 910 190 Q930 270 850 290 Q760 320 690 290 Q610 290 620 230 Z" fill="#81B29A" />
      <path d="M650 200 Q700 160 740 180 M790 140 Q830 130 860 160" fill="none" stroke="#5E8C5A" stroke-width="4" />
    </g>
    {@render crop('appel')}

    <!-- aardbeien -->
    {#each [945, 1010, 1075, 1135] as x (x)}
      <path d="M{x - 40} 500 Q{x - 30} 450 {x} 452 Q{x + 30} 450 {x + 40} 500 Z" fill="#5E8C5A" stroke="#4F7A48" stroke-width="3" />
    {/each}
    {@render crop('aardbei')}

    <g class="lbls">
      <text x="140" y="580">Eitjes</text>
      <text x="430" y="580">Wortels</text>
      <text x="765" y="580">Appels</text>
      <text x="1040" y="580">Aardbeien</text>
    </g>
  </svg>
</ActivityShell>

<style>
  .tally {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  .tally span {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 14px 4px 8px;
    border-radius: 16px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    font: 700 1rem var(--font);
  }
  .tally span.full {
    background: #eef5ee;
    color: var(--ui-sage-d);
  }
  .farm {
    width: 100%;
    max-height: calc(100% - 60px);
  }
  .item {
    cursor: pointer;
    outline: none;
  }
  .item.picked {
    pointer-events: none;
  }
  .item.picked .lift {
    animation: away 0.7s ease-in forwards;
  }
  .wortel .lift {
    /* alleen het loof en de bovenkant steken uit de grond */
    transform: translateY(46px);
  }
  .wortel.picked .lift {
    animation: pull 0.8s ease-in forwards;
  }
  .appel.picked .lift {
    animation: fall 0.9s ease-in forwards;
  }
  @keyframes away {
    to {
      transform: translateY(-160px) scale(0.4);
      opacity: 0;
    }
  }
  @keyframes pull {
    0% {
      transform: translateY(46px);
    }
    40% {
      transform: translateY(-30px);
      opacity: 1;
    }
    100% {
      transform: translateY(-200px) scale(0.4);
      opacity: 0;
    }
  }
  @keyframes fall {
    0% {
      transform: translateY(0);
    }
    45% {
      transform: translateY(420px);
      opacity: 1;
    }
    100% {
      transform: translateY(260px) scale(0.4);
      opacity: 0;
    }
  }
  .lbls text {
    font: 700 24px var(--font);
    fill: #4e7563;
    text-anchor: middle;
  }
</style>
