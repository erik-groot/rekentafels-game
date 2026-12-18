<script lang="ts">
  // Een levend diertje: knippert, ademt, beweegt oortjes en hupt bij aantikken.
  // Werkt los in HTML én genest in een grotere SVG-scène (via x/y/width).
  import type { Species } from '../lib/catalog';
  import type { AccessoryId, Move, Slot, TrickId } from '../lib/village';
  import AnimalArt from './animals/AnimalArt.svelte';

  /** Iets wat het dier van buitenaf laat doen. Verhoog n om het (opnieuw) af te spelen. */
  export interface Reaction {
    n: number;
    kind: 'eat' | 'fav' | 'full' | 'trick' | 'move' | 'love' | 'say';
    trick?: TrickId;
    /** één losse beweging van een kunstje (school) */
    move?: Move;
    text?: string;
    hearts?: number;
  }

  let {
    species,
    cx,
    feet,
    width = 200,
    name,
    happy = false,
    flip = false,
    bounce = 0,
    still = false,
    wear,
    crown = false,
    tricks,
    react,
    ontap,
  }: {
    species: Species;
    /** Midden (x) en voetjes (y) in de scène. Leeg = losse tekening. */
    cx?: number;
    feet?: number;
    width?: number;
    /** Naam die even in een wolkje verschijnt bij aantikken. */
    name?: string;
    happy?: boolean;
    flip?: boolean;
    /** Verhoog dit getal om van buitenaf een hupje te laten doen. */
    bounce?: number;
    /** Geen animaties (bijv. in het huisoverzicht) en niet aantikbaar. */
    still?: boolean;
    wear?: Partial<Record<Slot, AccessoryId>>;
    crown?: boolean;
    /** geleerde kunstjes: soms doet het dier er een als je het aantikt */
    tricks?: TrickId[];
    react?: Reaction | null;
    ontap?: () => void;
  } = $props();

  // Tekening is 200 × 240 (voetjes op y=232); viewBox -20 -40 240 290.
  const height = $derived((width * 290) / 240);
  const x = $derived(cx === undefined ? 0 : cx - width / 2);
  const y = $derived(feet === undefined ? 0 : feet - (height * 272) / 290);
  let showName = $state(false);
  let nameTimer: ReturnType<typeof setTimeout>;
  // Ieder dier een eigen ritme, zodat ze niet tegelijk knipperen.
  const delay = (Math.random() * 4).toFixed(2);

  let tapHappy = $state(false);
  let hearts: { id: number; dx: number; delay: number }[] = $state([]);
  let crumbs: { id: number; dx: number }[] = $state([]);
  let nextId = 0;
  let hopTimer: ReturnType<typeof setTimeout>;
  /** animatie van het hele dier: hupje, smikkelen, nee-schudden of een kunstje */
  let move: string | null = $state(null);
  let starEyes = $state(false);
  /** tekstwolkje ("Mmm!", "Ik zit vol!") */
  let bubble: string | null = $state(null);
  let bubbleTimer: ReturnType<typeof setTimeout>;

  function animate(kind: string, ms: number) {
    move = null;
    // forceer herstart van de animatie
    requestAnimationFrame(() => (move = kind));
    clearTimeout(hopTimer);
    hopTimer = setTimeout(() => (move = null), ms);
  }

  function hop() {
    animate('hop', 650);
  }

  function say(text: string, ms = 1800) {
    bubble = text;
    showName = false;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => (bubble = null), ms);
  }

  function addHearts(n: number) {
    for (let i = 0; i < n; i++) {
      const id = nextId++;
      hearts = [...hearts, { id, dx: Math.random() * 90 - 45, delay: i * 0.12 }];
      setTimeout(() => (hearts = hearts.filter((h) => h.id !== id)), 1200 + i * 120);
    }
  }

  function addCrumbs() {
    for (let i = 0; i < 6; i++) {
      const id = nextId++;
      crumbs = [...crumbs, { id, dx: Math.random() * 70 - 35 }];
      setTimeout(() => (crumbs = crumbs.filter((c) => c.id !== id)), 900);
    }
  }

  const TRICK_MS: Record<TrickId, number> = { zwaaien: 1300, rondje: 1100, pootje: 1100, dansje: 1500, koprol: 1100, highfive: 1100 };
  function trick(t: TrickId) {
    animate(`trick-${t}`, TRICK_MS[t]);
    tapHappy = true;
    setTimeout(() => (tapHappy = false), TRICK_MS[t]);
  }

  $effect(() => {
    if (bounce > 0) hop();
  });

  // Reacties van buitenaf (voeren, kunstjes, ...).
  let lastReact = 0;
  $effect(() => {
    const r = react;
    if (!r || r.n === lastReact) return;
    lastReact = r.n;
    if (r.kind === 'eat' || r.kind === 'fav') {
      animate('munch', 900);
      addCrumbs();
      tapHappy = true;
      setTimeout(() => (tapHappy = false), 1400);
      if (r.kind === 'fav') {
        starEyes = true;
        setTimeout(() => {
          starEyes = false;
          trick('dansje');
        }, 1000);
        setTimeout(() => (starEyes = false), 2600);
      }
      setTimeout(() => addHearts(r.hearts ?? 2), 300);
      say(r.text ?? (r.kind === 'fav' ? 'Mijn lievelings!' : 'Mmm, lekker!'), r.kind === 'fav' ? 2600 : 1600);
    } else if (r.kind === 'full') {
      animate('shake', 700);
      say(r.text ?? 'Ik zit vol! Morgen weer.', 2200);
    } else if (r.kind === 'trick' && r.trick) {
      trick(r.trick);
      if (r.text) say(r.text, 1800);
    } else if (r.kind === 'move' && r.move) {
      animate(`move-${r.move}`, 850);
      if (r.text) say(r.text, 1200);
    } else if (r.kind === 'love') {
      hop();
      tapHappy = true;
      setTimeout(() => (tapHappy = false), 900);
      addHearts(r.hearts ?? 1);
      if (r.text) say(r.text);
    } else if (r.kind === 'say' && r.text) {
      say(r.text, 2200);
    }
  });

  function tap(e: PointerEvent) {
    if (still) return;
    e.preventDefault();
    // Wie kunstjes kent, doet er soms eentje als je het aantikt.
    if (tricks?.length && Math.random() < 0.35) trick(tricks[Math.floor(Math.random() * tricks.length)]);
    else hop();
    tapHappy = true;
    if (name && !bubble) {
      showName = true;
      clearTimeout(nameTimer);
      nameTimer = setTimeout(() => (showName = false), 1600);
    }
    setTimeout(() => (tapHappy = false), 900);
    addHearts(1);
    ontap?.();
  }
</script>

<svg
  {x}
  {y}
  {width}
  {height}
  viewBox="-20 -40 240 290"
  overflow="visible"
  class="sprite"
  class:still
  style="--delay:{delay}s"
  role="button"
  tabindex="-1"
  aria-label={name ?? species}
  onpointerdown={tap}
>
  <!-- schaduw -->
  <ellipse cx="100" cy="233" rx="62" ry="9" fill="#3B2A1E" opacity=".16" class="shadow" class:hopping={move === 'hop' || move?.startsWith('trick')} />
  <g class="whole {move ?? ''}">
    <g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
      <AnimalArt {species} {still} happy={happy || tapHappy} {wear} {crown} {starEyes} />
    </g>
  </g>
  {#each crumbs as c (c.id)}
    <circle class="crumb" style="--dx:{c.dx}px" cx="100" cy="150" r="5" fill="#D79A4E" stroke="#8A5A2E" stroke-width="1.5" />
  {/each}
  {#if bubble}
    {@const w = Math.min(320, bubble.length * 12 + 40)}
    <g class="name-tag">
      <rect x={100 - w / 2} y="-44" width={w} height="48" rx="22" fill="#FFFCF6" stroke="#5B4636" stroke-width="3" />
      <path d="M92 3 L100 15 L108 3" fill="#FFFCF6" stroke="#5B4636" stroke-width="3" stroke-linejoin="round" />
      <rect x="90" y="-1" width="20" height="5" fill="#FFFCF6" />
      <text x="100" y="-12" text-anchor="middle" class="name-text" textLength={bubble.length > 24 ? w - 30 : undefined} lengthAdjust="spacingAndGlyphs">{bubble}</text>
    </g>
  {:else if showName && name}
    <g class="name-tag">
      <rect x={100 - (name.length * 11 + 34) / 2} y="-34" width={name.length * 11 + 34} height="40" rx="20" fill="#FFFCF6" stroke="#5B4636" stroke-width="2.5" />
      <path d="M92 5 L100 15 L108 5" fill="#FFFCF6" stroke="#5B4636" stroke-width="2.5" stroke-linejoin="round" />
      <rect x="90" y="1" width="20" height="4" fill="#FFFCF6" />
      <text x="100" y="-6" text-anchor="middle" class="name-text">{name}</text>
    </g>
  {/if}
  {#each hearts as h (h.id)}
    <g class="heart" style="--dx:{h.dx}px; animation-delay:{h.delay}s">
      <path
        d="M100 40 C 86 31, 80 24, 80 17 C 80 11, 85 7, 90 7 C 94 7, 97 9, 100 12 C 103 9, 106 7, 110 7 C 115 7, 120 11, 120 17 C 120 24, 114 31, 100 40 Z"
        fill="#E07A5F"
        stroke="#8C3F2B"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
    </g>
  {/each}
</svg>

<style>
  .sprite.still,
  .sprite.still :global(*) {
    animation: none !important;
    pointer-events: none;
  }
  .sprite {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    outline: none;
  }
  .whole {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: breathe 3.2s ease-in-out infinite;
    animation-delay: calc(var(--delay) * -1);
  }
  .whole.hop {
    animation: hop 0.62s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  .whole.munch {
    animation: munch 0.3s ease-in-out 3;
  }
  .whole.shake {
    animation: shake 0.7s ease-in-out;
  }
  .whole.trick-zwaaien {
    animation: wave 1.3s ease-in-out;
  }
  .whole.trick-rondje {
    animation: spin 1.1s ease-in-out;
  }
  .whole.trick-pootje {
    animation: paw 1.1s ease-in-out;
  }
  .whole.trick-dansje {
    animation: dance 1.5s ease-in-out;
  }
  .whole.trick-koprol {
    transform-origin: 50% 60%;
    animation: roll 1.1s cubic-bezier(0.4, 0, 0.3, 1);
  }
  .whole.trick-highfive {
    animation: highfive 1.1s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  .whole.move-poot {
    animation: paw 0.8s ease-in-out;
  }
  .whole.move-draai {
    animation: spin 0.8s ease-in-out;
  }
  .whole.move-spring {
    animation: highfive 0.8s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  .whole.move-buig {
    animation: bow 0.85s ease-in-out;
  }
  .crumb {
    animation: crumb 0.9s ease-in forwards;
  }
  @keyframes bow {
    35%,
    65% {
      transform: rotate(-14deg) scale(1.02, 0.9);
    }
  }
  .heart {
    opacity: 0;
  }
  @keyframes munch {
    50% {
      transform: scale(1.06, 0.9);
    }
  }
  @keyframes shake {
    20%,
    60% {
      transform: rotate(-6deg);
    }
    40%,
    80% {
      transform: rotate(6deg);
    }
  }
  @keyframes wave {
    15%,
    45%,
    75% {
      transform: rotate(-9deg) translateY(-4%);
    }
    30%,
    60%,
    90% {
      transform: rotate(9deg) translateY(-4%);
    }
  }
  @keyframes spin {
    25% {
      transform: scaleX(0.1) translateY(-8%);
    }
    50% {
      transform: scaleX(-1) translateY(-12%);
    }
    75% {
      transform: scaleX(-0.1) translateY(-8%);
    }
  }
  @keyframes paw {
    30%,
    70% {
      transform: rotate(12deg) translateY(4%) scale(1.04, 0.96);
    }
  }
  @keyframes dance {
    0%,
    100% {
      transform: translate(0, 0);
    }
    12% {
      transform: translate(-10%, -10%) rotate(-8deg);
    }
    25% {
      transform: translate(0, 0) scale(1.06, 0.94);
    }
    37% {
      transform: translate(10%, -10%) rotate(8deg);
    }
    50% {
      transform: translate(0, 0) scale(1.06, 0.94);
    }
    62% {
      transform: translate(-10%, -10%) rotate(-8deg);
    }
    75% {
      transform: translate(0, 0) scale(1.06, 0.94);
    }
    87% {
      transform: translate(10%, -10%) rotate(8deg);
    }
  }
  @keyframes roll {
    0% {
      transform: translateY(0) rotate(0);
    }
    20% {
      transform: translateY(4%) scale(1.08, 0.9) rotate(0);
    }
    60% {
      transform: translateY(-30%) rotate(270deg);
    }
    100% {
      transform: translateY(0) rotate(360deg);
    }
  }
  @keyframes highfive {
    0% {
      transform: translateY(0);
    }
    20% {
      transform: translateY(4%) scale(1.1, 0.88);
    }
    50% {
      transform: translateY(-40%) scale(0.9, 1.14) rotate(-10deg);
    }
    80% {
      transform: translateY(0) scale(1.08, 0.92);
    }
  }
  @keyframes crumb {
    0% {
      transform: translate(0, 0);
      opacity: 1;
    }
    100% {
      transform: translate(var(--dx), 80px);
      opacity: 0;
    }
  }
  .shadow {
    transform-box: fill-box;
    transform-origin: center;
  }
  .shadow.hopping {
    animation: shadow 0.62s ease;
  }
  .sprite :global(.eyes) {
    transform-box: fill-box;
    transform-origin: center;
    animation: blink 5s infinite;
    animation-delay: var(--delay);
  }
  .sprite :global(.ear) {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .sprite :global(.ear.flop) {
    transform-origin: 50% 0;
  }
  .sprite :global(.ear-l) {
    animation: twitch-l 7s ease-in-out infinite;
    animation-delay: var(--delay);
  }
  .sprite :global(.ear-r) {
    animation: twitch-r 6s ease-in-out infinite;
    animation-delay: calc(var(--delay) + 1.5s);
  }
  .sprite :global(.tuft),
  .sprite :global(.tail) {
    transform-box: fill-box;
    transform-origin: 20% 100%;
    animation: sway 2.6s ease-in-out infinite;
  }
  .sprite :global(.wing) {
    transform-box: fill-box;
    transform-origin: 10% 30%;
  }
  .whole.hop :global(.wing) {
    animation: flap 0.2s ease-in-out 3;
  }
  .name-tag {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: pop-in 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  .name-text {
    font-family: var(--font);
    font-weight: 650;
    font-size: 22px;
    fill: #3f3229;
  }
  @keyframes pop-in {
    from {
      transform: scale(0.3);
      opacity: 0;
    }
  }
  .heart {
    animation: float-up 1.1s ease-out forwards;
  }

  @keyframes breathe {
    0%,
    100% {
      transform: scale(1, 1);
    }
    50% {
      transform: scale(1.025, 0.975);
    }
  }
  @keyframes hop {
    0% {
      transform: translateY(0) scale(1, 1);
    }
    15% {
      transform: translateY(0) scale(1.12, 0.86);
    }
    45% {
      transform: translateY(-26%) scale(0.92, 1.1);
    }
    75% {
      transform: translateY(0) scale(1.08, 0.92);
    }
    100% {
      transform: translateY(0) scale(1, 1);
    }
  }
  @keyframes shadow {
    45% {
      transform: scale(0.6);
      opacity: 0.06;
    }
  }
  @keyframes blink {
    0%,
    92%,
    100% {
      transform: scaleY(1);
    }
    95% {
      transform: scaleY(0.1);
    }
  }
  @keyframes twitch-l {
    0%,
    86%,
    100% {
      transform: rotate(0);
    }
    90% {
      transform: rotate(-8deg);
    }
    94% {
      transform: rotate(4deg);
    }
  }
  @keyframes twitch-r {
    0%,
    80%,
    100% {
      transform: rotate(0);
    }
    85% {
      transform: rotate(9deg);
    }
    90% {
      transform: rotate(-3deg);
    }
  }
  @keyframes sway {
    0%,
    100% {
      transform: rotate(-4deg);
    }
    50% {
      transform: rotate(5deg);
    }
  }
  @keyframes flap {
    50% {
      transform: rotate(-25deg);
    }
  }
  @keyframes float-up {
    0% {
      transform: translate(0, 40px) scale(0.4);
      opacity: 0;
    }
    20% {
      transform: translate(calc(var(--dx) * 0.3), 0) scale(1.1);
      opacity: 1;
    }
    100% {
      transform: translate(var(--dx), -90px) scale(0.9);
      opacity: 0;
    }
  }
</style>
