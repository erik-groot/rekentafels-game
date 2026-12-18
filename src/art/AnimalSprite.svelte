<script lang="ts">
  // Een levend diertje: knippert, ademt, beweegt oortjes en hupt bij aantikken.
  // Werkt los in HTML én genest in een grotere SVG-scène (via x/y/width).
  import type { Species } from '../lib/catalog';
  import AnimalArt from './animals/AnimalArt.svelte';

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

  let hopping = $state(false);
  let tapHappy = $state(false);
  let hearts: { id: number; dx: number }[] = $state([]);
  let nextId = 0;
  let hopTimer: ReturnType<typeof setTimeout>;

  function hop() {
    hopping = false;
    // forceer herstart van de animatie
    requestAnimationFrame(() => (hopping = true));
    clearTimeout(hopTimer);
    hopTimer = setTimeout(() => (hopping = false), 650);
  }

  $effect(() => {
    if (bounce > 0) hop();
  });

  function tap(e: PointerEvent) {
    if (still) return;
    e.preventDefault();
    hop();
    tapHappy = true;
    if (name) {
      showName = true;
      clearTimeout(nameTimer);
      nameTimer = setTimeout(() => (showName = false), 1600);
    }
    setTimeout(() => (tapHappy = false), 900);
    const id = nextId++;
    hearts = [...hearts, { id, dx: Math.random() * 80 - 40 }];
    setTimeout(() => (hearts = hearts.filter((h) => h.id !== id)), 1100);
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
  <ellipse cx="100" cy="233" rx="62" ry="9" fill="#3B2A1E" opacity=".16" class="shadow" class:hopping />
  <g class="whole" class:hopping>
    <g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
      <AnimalArt {species} {still} happy={happy || tapHappy} />
    </g>
  </g>
  {#if showName && name}
    <g class="name-tag">
      <rect x={100 - (name.length * 11 + 34) / 2} y="-34" width={name.length * 11 + 34} height="40" rx="20" fill="#FFFCF6" stroke="#5B4636" stroke-width="2.5" />
      <path d="M92 5 L100 15 L108 5" fill="#FFFCF6" stroke="#5B4636" stroke-width="2.5" stroke-linejoin="round" />
      <rect x="90" y="1" width="20" height="4" fill="#FFFCF6" />
      <text x="100" y="-6" text-anchor="middle" class="name-text">{name}</text>
    </g>
  {/if}
  {#each hearts as h (h.id)}
    <g class="heart" style="--dx:{h.dx}px">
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
  .whole.hopping {
    animation: hop 0.62s cubic-bezier(0.3, 0.7, 0.4, 1);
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
  .whole.hopping :global(.wing) {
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
