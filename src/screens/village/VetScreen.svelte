<script lang="ts">
  // Dierenarts: een check-up (niemand is ooit ziek). Wegen op de balansweegschaal met
  // gewichtjes (licht rekenen, een opstapje naar delen), meten, naar het hartje luisteren,
  // in de oortjes en het mondje kijken, en een sticker voor in het paspoort.
  import { onDestroy, untrack } from 'svelte';
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import AnimalSprite, { type Reaction } from '../../art/AnimalSprite.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import { anchorOf } from '../../art/animals/Outfit.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { checkup, game } from '../../lib/game.svelte';
  import { countAlong } from '../../lib/countAlong';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { choices, companionsOf, doneToday, knownTables, STICKERS, type StickerId } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Step = 'who' | 'scale' | 'weigh' | 'measure' | 'heart' | 'look' | 'done';
  let step: Step = $state('who');
  let pet: OwnedAnimal | null = $state(null);
  let mood = $state(0);
  const mates = $derived(companionsOf(game));
  const checked = (a: OwnedAnimal) => doneToday(a, 'dokter', new Date());
  let say = $state(untrack(() => (companionsOf(game).every((a) => doneToday(a, 'dokter', new Date())) ? 'Al je maatjes zijn vandaag al nagekeken. Kom morgen maar weer!' : 'Wie gaat er op de weegschaal?')));

  // --- wegen ---
  let per = $state(2);
  let count = $state(4);
  let placed = $state(0);
  const weight = $derived(per * count);
  const diff = $derived(weight - placed * per);
  const tilt = new Tween(0, { duration: 500, easing: cubicOut });
  $effect(() => {
    tilt.target = Math.max(-12, Math.min(12, (-diff / Math.max(1, weight)) * 22));
  });
  const rad = $derived((tilt.current * Math.PI) / 180);
  const L = $derived({ x: 300 - 210 * Math.cos(rad), y: 110 - 210 * Math.sin(rad) });
  const R = $derived({ x: 300 + 210 * Math.cos(rad), y: 110 + 210 * Math.sin(rad) });
  let options: number[] = $state([]);
  let wrong: number[] = $state([]);
  let counted = $state(0);
  const along = countAlong();
  onDestroy(along.stop);

  // --- meten, hartje, kijken ---
  let height = $state(0);
  let barY = $state(232);
  // waar de tekening (200 × 240) begint als het dier 230 breed met de voetjes op 404 staat
  const RULER_TOP = 404 - ((230 * 290) / 240) * (272 / 290) + 40 * (230 / 240);
  let measured = $state(0);
  let beats = $state(0);
  let looked: string[] = $state([]);
  let sticker: StickerId | null = $state(null);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  function choose(a: OwnedAnimal) {
    if (checked(a)) {
      sfx.wrong();
      say = `${a.name} is vandaag al nagekeken. Morgen mag het weer!`;
      return;
    }
    sfx.pop();
    pet = a;
    const small = knownTables(game).filter((t) => t <= 5);
    per = small.length ? small[Math.floor(Math.random() * small.length)] : 2;
    count = 2 + Math.floor(Math.random() * 5);
    placed = 0;
    step = 'scale';
    say = `Hup, ${a.name} op de weegschaal! Leg gewichtjes van ${per} kilo aan de andere kant tot hij recht hangt.`;
  }

  function addWeight() {
    sfx.plop();
    placed++;
    balance();
  }

  function balance() {
    if (placed === count) {
      mood++;
      sfx.correct();
      options = choices(weight, per);
      wrong = [];
      counted = 0;
      step = 'weigh';
      say = `Hij hangt recht! ${count} gewichtjes van ${per} kilo. Hoeveel weegt ${pet!.name}?`;
    } else if (placed > count) {
      say = 'Oei, te zwaar! Haal er eentje af.';
    } else if (placed > 0) {
      say = placed === 1 ? 'Nog niet recht. Nog een gewichtje!' : `${placed} gewichtjes. Nog meer?`;
    }
  }

  function removeWeight() {
    if (!placed) return;
    sfx.key();
    placed--;
    balance();
  }

  function answer(n: number) {
    along.stop();
    if (n !== weight) {
      sfx.wrong();
      wrong = [...wrong, n];
      say = 'Bijna! Tel de gewichtjes maar met me mee.';
      counted = 0;
      along.start(() => {
        counted++;
        sfx.key();
        if (counted < count) return true;
        say = `${Array.from({ length: count }, (_, i) => (i + 1) * per).join(', ')}. Probeer het nog eens!`;
        return false;
      }, 600);
      return;
    }
    sfx.correct();
    mood++;
    counted = 0;
    step = 'measure';
    // de balk landt op de bovenkant van het hoofd; de meetlat heeft 6 px per centimeter
    barY = Math.round(RULER_TOP + anchorOf(pet!.species).top * (230 / 240) - 4);
    height = Math.round((400 - barY) / 6);
    measured = 0;
    say = `${pet!.name} weegt ${weight} kilo. Nu meten! Tik op de meetlat.`;
  }

  function measure() {
    if (measured) return;
    sfx.key();
    measured = 1;
    setTimeout(() => {
      sfx.ding();
      measured = 2;
      mood++;
      say = `${height} centimeter! Wat ben je groot. Nu luisteren naar je hartje: tik op het hartje.`;
      setTimeout(() => (step = 'heart'), 1400);
    }, 1200);
  }

  function beat() {
    sfx.plop();
    beats++;
    if (beats === 4) {
      mood++;
      say = 'Boem-boem, boem-boem. Een sterk hartje! Nu kijken we in de oortjes en het mondje.';
      setTimeout(() => (step = 'look'), 1200);
    } else if (beats < 4) say = 'Boem-boem... tik mee!';
  }

  function look(what: 'oren' | 'mond') {
    if (looked.includes(what)) return;
    sfx.pop();
    looked = [...looked, what];
    say = what === 'oren' ? 'Schone oortjes!' : 'Mooie witte tandjes!';
    if (looked.length === 2) setTimeout(finish, 900);
  }

  function finish() {
    const r = checkup(pet!.id, weight, height);
    if (!r.ok) {
      say = r.reason;
      step = 'who';
      return;
    }
    sfx.fanfare();
    mood++;
    sticker = r.sticker;
    reacts[pet!.id] = { kind: 'love', hearts: r.hearts || 1, n: ++rn };
    step = 'done';
    say = `Kerngezond! Hier is een vitaminesnoepje en een sticker voor in je paspoort.`;
  }

  function again() {
    pet = null;
    beats = 0;
    looked = [];
    sticker = null;
    step = 'who';
    say = mates.every(checked) ? 'Iedereen is nagekeken. Tot morgen!' : 'Wie is de volgende?';
  }
  const stickerDef = (id: StickerId) => STICKERS.find((x) => x.id === id)!;
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'who'}
    <MatesRow animals={mates} onpick={choose} note={(a) => (checked(a) ? 'Vandaag al nagekeken' : null)} />
  {:else if pet && (step === 'scale' || step === 'weigh')}
    <svg viewBox="0 -60 600 420" class="scale">
      <!-- voet en paal -->
      <path d="M220 350 L380 350 L330 320 H270 Z" fill="#81B29A" stroke="#4E7563" stroke-width="5" stroke-linejoin="round" />
      <rect x="292" y="110" width="16" height="214" fill="#C9D3DA" stroke="#5B4636" stroke-width="4" />
      <!-- balk -->
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke="#5B4636" stroke-width="12" stroke-linecap="round" />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke="#F2C14E" stroke-width="5" stroke-linecap="round" />
      <circle cx="300" cy="110" r="14" fill="#F2C14E" stroke="#5B4636" stroke-width="4" />
      <path d="M300 74 L292 96 H308 Z" fill={Math.abs(diff) === 0 ? '#81B29A' : '#E07A5F'} stroke="#5B4636" stroke-width="3" />
      <!-- schalen -->
      {#each [L, R] as p, side (side)}
        <path d="M{p.x} {p.y} L{p.x - 70} {p.y + 96} M{p.x} {p.y} L{p.x + 70} {p.y + 96}" stroke="#5B4636" stroke-width="3" />
        <path d="M{p.x - 86} {p.y + 96} H{p.x + 86} Q{p.x} {p.y + 150} {p.x - 86} {p.y + 96} Z" fill="#C9D3DA" stroke="#5B4636" stroke-width="4" stroke-linejoin="round" />
      {/each}
      <AnimalSprite species={pet.species} cx={L.x} feet={L.y + 100} width={150} wear={pet.wear} still />
      {#each Array.from({ length: placed }, (_, i) => i) as i (i)}
        {@const col = i % 4}
        {@const row = Math.floor(i / 4)}
        {@const bx = R.x - 70 + col * 36}
        {@const by = R.y + 62 - row * 34}
        <g class="weight" class:lit={i < counted}>
          <path d="M{bx + 4} {by + 32} L{bx + 8} {by + 4} H{bx + 26} L{bx + 30} {by + 32} Z" fill={i < counted ? '#F2C14E' : '#7A869A'} stroke="#3D4F5E" stroke-width="3" stroke-linejoin="round" />
          <circle cx={bx + 17} cy={by} r="5" fill="none" stroke="#3D4F5E" stroke-width="3" />
          <text x={bx + 17} y={by + 25} text-anchor="middle" class="kg">{per}</text>
        </g>
      {/each}
    </svg>
    {#if step === 'scale'}
      <div class="row">
        <button class="ui-btn" onclick={removeWeight} disabled={!placed}>Haal eraf</button>
        <button class="ui-btn coral" onclick={addWeight}>+ Gewichtje van {per} kilo</button>
      </div>
    {:else}
      <div class="answers">
        {#each options as n (n)}
          <button class="answer" disabled={wrong.includes(n)} onclick={() => answer(n)}>{n}<small>kilo</small></button>
        {/each}
      </div>
    {/if}
  {:else if pet && step === 'measure'}
    <button class="ruler-wrap" onclick={measure} aria-label="meten">
      <svg viewBox="0 0 420 420" class="ruler">
        <rect x="270" y="20" width="92" height="390" rx="10" fill="#FBE7A6" stroke="#5B4636" stroke-width="4" />
        {#each Array.from({ length: 13 }, (_, i) => i) as i (i)}
          <path d="M270 {400 - i * 30} h{i % 2 ? 18 : 34}" stroke="#5B4636" stroke-width="3" />
          {#if i % 2 === 0}<text x="322" y={406 - i * 30} class="tick">{i * 5}</text>{/if}
        {/each}
        <AnimalSprite species={pet.species} cx={150} feet={404} width={230} wear={pet.wear} still />
        {#if measured}
          <g class="slider" style="--to:{barY}px">
            <rect x="60" y="0" width="300" height="10" rx="5" fill="#3D5A80" />
          </g>
        {/if}
      </svg>
      {#if measured === 2}<b class="cm" style="top:calc({(barY / 420) * 100}% - 3.4rem)">{height} cm</b>{/if}
    </button>
  {:else if pet && step === 'heart'}
    <div class="exam">
      <svg viewBox="0 0 300 330" class="big-pet"><AnimalSprite species={pet.species} cx={150} feet={320} width={280} wear={pet.wear} still /></svg>
      <button class="heart-btn" onclick={beat} aria-label="hartje">
        <svg viewBox="0 0 48 48" width="90" height="90"><path d="M24 42 C8 32 4 24 4 16 C4 9 9 5 15 5 C19 5 22 7 24 11 C26 7 29 5 33 5 C39 5 44 9 44 16 C44 24 40 32 24 42 Z" fill="#E07A5F" stroke="#8C3F2B" stroke-width="3" /></svg>
        <b>{Math.min(beats, 4)} / 4</b>
      </button>
    </div>
  {:else if pet && step === 'look'}
    <div class="exam">
      <svg viewBox="0 0 300 330" class="big-pet"><AnimalSprite species={pet.species} cx={150} feet={320} width={280} wear={pet.wear} still /></svg>
      <div class="looks">
        <button class="look" class:done={looked.includes('oren')} onclick={() => look('oren')}>
          <span class="lamp"></span> Oortjes
        </button>
        <button class="look" class:done={looked.includes('mond')} onclick={() => look('mond')}>
          <span class="lamp"></span> Mondje
        </button>
      </div>
    </div>
  {:else if pet && step === 'done'}
    <div class="done">
      <MatesRow animals={[pet]} {reacts} size={150} />
      {#if sticker}
        {@const st = stickerDef(sticker)}
        <div class="sticker" style="--c:{st.color}">
          <span>{st.label}</span>
        </div>
      {/if}
      <ul class="card">
        <li>Gewicht: <b>{weight} kilo</b></li>
        <li>Lengte: <b>{height} cm</b></li>
      </ul>
    </div>
    <div class="row">
      <button class="ui-btn" onclick={onback}>Terug</button>
      {#if !mates.every(checked)}<button class="ui-btn coral" onclick={again}>Volgende</button>{/if}
    </div>
  {/if}
</ActivityShell>

<style>
  .scale {
    width: min(100%, 560px);
    max-height: 56vh;
  }
  .kg {
    font: 700 16px var(--font);
    fill: #fff;
  }
  .row {
    display: flex;
    gap: 12px;
  }
  .answers {
    display: flex;
    gap: 16px;
  }
  .answer {
    width: 110px;
    height: 110px;
    border-radius: 26px;
    background: var(--ui-paper);
    box-shadow: 0 5px 0 #e2d6c3;
    font: 700 2.6rem var(--font);
    color: var(--ui-ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .answer small {
    font-size: 1rem;
    color: var(--ui-soft);
  }
  .answer:disabled {
    opacity: 0.35;
  }
  .ruler-wrap {
    position: relative;
    padding: 0;
  }
  .ruler {
    width: min(420px, 60vh);
    height: min(420px, 60vh);
  }
  .slider {
    animation: slide 1.1s cubic-bezier(0.3, 0.7, 0.4, 1) forwards;
  }
  @keyframes slide {
    to {
      transform: translateY(var(--to));
    }
  }
  .tick {
    font: 700 16px var(--font);
    fill: #5b4636;
  }
  .cm {
    position: absolute;
    left: 8%;
    padding: 6px 14px;
    border-radius: 14px;
    background: var(--ui-gold);
    font: 700 1.8rem var(--font);
    animation: pop 0.4s cubic-bezier(0.34, 1.5, 0.64, 1);
  }
  .exam {
    display: flex;
    align-items: center;
    gap: 30px;
  }
  .big-pet {
    width: min(300px, 46vh);
    height: min(330px, 50vh);
  }
  .heart-btn {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 18px 26px;
    border-radius: 30px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
  }
  .heart-btn svg {
    animation: beat 0.9s ease-in-out infinite;
  }
  .heart-btn b {
    font: 700 1.4rem var(--font);
  }
  .looks {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .look {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 26px;
    border-radius: 22px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    font: 700 1.4rem var(--font);
  }
  .look.done {
    background: #eef5ee;
    color: var(--ui-sage-d);
  }
  .lamp {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff8d6 30%, #f2c14e 70%);
    border: 3px solid #5b4636;
  }
  .look.done .lamp {
    box-shadow: 0 0 18px 6px #fff2b0;
  }
  .done {
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .sticker {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--c);
    border: 6px dashed #fffcf6;
    outline: 4px solid var(--c);
    box-shadow: var(--ui-shadow);
    transform: rotate(-10deg);
    animation: pop 0.5s cubic-bezier(0.34, 1.5, 0.64, 1);
    text-align: center;
  }
  .sticker span {
    font: 700 1.4rem var(--font);
    color: #fff;
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.25);
    padding: 0 10px;
  }
  .card {
    margin: 0;
    padding: 14px 20px;
    list-style: none;
    border-radius: 18px;
    background: var(--ui-paper);
    font-size: 1.2rem;
    line-height: 1.8;
  }
  @keyframes beat {
    0%,
    100% {
      transform: scale(1);
    }
    15% {
      transform: scale(1.18);
    }
    30% {
      transform: scale(1);
    }
    45% {
      transform: scale(1.12);
    }
  }
  @keyframes pop {
    from {
      transform: scale(0.4) rotate(-10deg);
      opacity: 0;
    }
  }
  @media (orientation: portrait) {
    .exam,
    .done {
      flex-direction: column;
      gap: 14px;
    }
  }
</style>
