<script lang="ts">
  // Regenbooghuis: leg een maatje in het wolkenbed en kijk wat het droomt. Elke dag een
  // andere droom. Droomt het van ijs of koekjes, dan is dat een hint naar zijn lievelingseten.
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import Cookie from '../../art/treats/Cookie.svelte';
  import IceCream from '../../art/treats/IceCream.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import { dayKey } from '../../lib/goals';
  import type { AreaId } from '../../lib/catalog';
  import { dream, game } from '../../lib/game.svelte';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { companionsOf, doneToday, favorites } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Dream = 'ijs' | 'koek' | 'vliegen' | 'maan' | 'regenboog';
  const DREAMS: Dream[] = ['ijs', 'vliegen', 'koek', 'maan', 'regenboog'];

  const mates = $derived(companionsOf(game));
  let pet: OwnedAnimal | null = $state(null);
  let what: Dream = $state('ijs');
  let awake = $state(false);
  let mood = $state(0);
  let say = $state('Welkom in het Regenbooghuis. Wie gaat er in het wolkenbed liggen?');
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  /** Elke dag een andere droom per dier (vast voor die dag). */
  function dreamOf(a: OwnedAnimal): Dream {
    const key = a.id + dayKey(new Date());
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return DREAMS[h % DREAMS.length];
  }

  const TEXT: Record<Dream, (n: string) => string> = {
    ijs: (n) => `Sst... ${n} droomt van een reuzenijsje. Welke smaak zou het zijn?`,
    koek: (n) => `Sst... ${n} droomt van een berg koekjes. Wat een vorm!`,
    vliegen: (n) => `Sst... ${n} droomt dat het kan vliegen, hoog boven het dorp.`,
    maan: (n) => `Sst... ${n} droomt van een reisje naar de maan.`,
    regenboog: (n) => `Sst... ${n} glijdt in een droom van de regenboog af. Wiiie!`,
  };

  function sleep(a: OwnedAnimal) {
    sfx.pop();
    pet = a;
    awake = false;
    what = dreamOf(a);
    const r = dream(a.id);
    if (r.ok && r.hearts) mood++;
    say = TEXT[what](a.name);
  }

  function wake() {
    sfx.correct();
    awake = true;
    reacts[pet!.id] = { kind: 'love', hearts: 1, text: 'Goedemorgen!', n: ++rn };
    say = `${pet!.name} is weer wakker en voelt zich heerlijk uitgerust.`;
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if !pet}
    <MatesRow animals={mates} onpick={sleep} note={(a) => (doneToday(a, 'droom', new Date()) ? 'Heeft vandaag gedroomd' : null)} />
  {:else}
    <svg viewBox="0 0 900 520" class="room">
      <defs>
        <linearGradient id="dream-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#C9B6E4" />
          <stop offset="1" stop-color="#F6E1EC" />
        </linearGradient>
      </defs>
      <rect width="900" height="520" rx="30" fill="url(#dream-sky)" />

      <!-- droomwolk -->
      {#if !awake}
        <g class="bubble">
          <circle cx="300" cy="330" r="12" fill="#FFFCF6" />
          <circle cx="340" cy="290" r="20" fill="#FFFCF6" />
          <path d="M380 220 Q360 120 450 110 Q480 40 570 60 Q660 30 700 100 Q800 110 780 200 Q810 290 700 290 Q640 330 560 300 Q470 330 420 290 Q350 290 380 220 Z" fill="#FFFCF6" stroke="#C9B6E4" stroke-width="4" />
          <g class="dream">
            {#if what === 'ijs'}
              {@const f = favorites(pet.id).ijs}
              <g transform="translate(530 76) scale(1.05)"><IceCream scoops={[f, f, f]} topping="kersje" /></g>
            {:else if what === 'koek'}
              {@const k = favorites(pet.id).koek}
              <g transform="translate(470 110) scale(.85)"><Cookie shape={k} icing="roze" /></g>
              <g transform="translate(570 90) scale(.85)"><Cookie shape={k} icing="geel" /></g>
              <g transform="translate(530 170) scale(.85)"><Cookie shape={k} icing="blauw" /></g>
            {:else if what === 'vliegen'}
              <g class="fly">
                <path d="M520 170 q-60 -50 -40 10 q20 30 40 0 Z M640 170 q60 -50 40 10 q-20 30 -40 0 Z" fill="#FFFFFF" stroke="#9CC9E6" stroke-width="4" />
                <AnimalSprite species={pet.species} cx={580} feet={250} width={130} still />
              </g>
              <path d="M440 260 q20 -20 40 0 q20 -20 40 0 Z M680 120 q16 -16 32 0 q16 -16 32 0 Z" fill="#E8F1F8" />
            {:else if what === 'maan'}
              <circle cx="580" cy="190" r="80" fill="#F9E07F" stroke="#B79A2A" stroke-width="4" />
              <circle cx="550" cy="170" r="12" fill="#E8C95A" />
              <circle cx="610" cy="215" r="9" fill="#E8C95A" />
              <AnimalSprite species={pet.species} cx={580} feet={130} width={100} still />
              {#each [[460, 110], [690, 90], [710, 250], [470, 260]] as s, i (i)}
                <path d="M{s[0]} {s[1] - 10} L{s[0] + 3} {s[1] - 3} L{s[0] + 10} {s[1]} L{s[0] + 3} {s[1] + 3} L{s[0]} {s[1] + 10} L{s[0] - 3} {s[1] + 3} L{s[0] - 10} {s[1]} L{s[0] - 3} {s[1] - 3} Z" fill="#F2C14E" />
              {/each}
            {:else}
              {#each ['#E07A5F', '#F2A93B', '#F9E07F', '#81B29A', '#9CC9E6', '#B39DDB'] as c, i (c)}
                <path d="M{440 + i * 12} 280 A{140 - i * 12} {140 - i * 12} 0 0 1 {720 - i * 12} 280" fill="none" stroke={c} stroke-width="12" />
              {/each}
              <g class="slide"><AnimalSprite species={pet.species} cx={580} feet={150} width={90} still /></g>
            {/if}
          </g>
        </g>
      {/if}

      <!-- wolkenbed -->
      <g stroke="#C9B6E4" stroke-width="4">
        <path d="M80 470 Q60 400 130 390 Q150 340 220 360 Q270 320 330 360 Q400 350 400 410 Q440 440 400 470 Z" fill="#FFFFFF" />
      </g>
      <g transform="rotate({awake ? 0 : -78} 240 410)" class="lie">
        <AnimalSprite species={pet.species} cx={240} feet={410} width={170} wear={pet.wear} react={reacts[pet.id] ?? null} still={!awake} />
      </g>
      <path d="M70 470 Q60 430 120 430 Q170 410 230 430 Q300 412 350 432 Q420 430 410 470 Z" fill="#F4A6B8" stroke="#C9B6E4" stroke-width="4" />
      {#if !awake}
        {#each [0, 1, 2] as i (i)}
          <text x="300" y="330" class="z" style="animation-delay:{i * 0.6}s">z</text>
        {/each}
      {/if}
    </svg>
    <div class="row">
      {#if awake}
        <button class="ui-btn" onclick={() => ((pet = null), (say = 'Wie gaat er nu dromen?'))}>Iemand anders</button>
        <button class="ui-btn coral" onclick={onback}>Klaar</button>
      {:else}
        <button class="ui-btn coral" onclick={wake}>Wakker maken</button>
      {/if}
    </div>
  {/if}
</ActivityShell>

<style>
  .room {
    width: 100%;
    max-height: calc(100% - 70px);
  }
  .bubble {
    animation: appear 1.2s ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
  }
  .dream {
    animation: bob 3s ease-in-out infinite;
  }
  @keyframes bob {
    50% {
      transform: translateY(-8px);
    }
  }
  .fly {
    animation: fly 2.4s ease-in-out infinite;
  }
  @keyframes fly {
    50% {
      transform: translate(20px, -16px);
    }
  }
  .slide {
    animation: slide 2.6s ease-in-out infinite;
  }
  @keyframes slide {
    0% {
      transform: translate(-120px, 100px);
    }
    50% {
      transform: translate(0, 0);
    }
    100% {
      transform: translate(120px, 100px);
    }
  }
  .lie {
    transition: transform 0.6s;
  }
  .z {
    font: 700 34px var(--font);
    fill: #7a6aa8;
    opacity: 0;
    animation: z 1.8s ease-out infinite;
  }
  @keyframes z {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    30% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(40px, -70px) scale(1.4);
    }
  }
  .row {
    display: flex;
    gap: 12px;
  }
</style>
