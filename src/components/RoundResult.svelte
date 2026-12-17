<script lang="ts">
  import { onMount } from 'svelte';
  import { sfx } from '../lib/sound';
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import type { Species } from '../lib/catalog';
  import Bolt from './icons/Bolt.svelte';
  import Coin from './icons/Coin.svelte';
  import Star from './icons/Star.svelte';

  let {
    stars,
    correct,
    fast,
    bonus,
    earned,
    species = 'kitten',
    onagain,
    onhome,
  }: {
    stars: number;
    correct: number;
    fast: number;
    bonus: number;
    earned: number;
    species?: Species;
    onagain: () => void;
    onhome: () => void;
  } = $props();

  const title = $derived(stars === 3 ? 'Foutloos!' : stars === 2 ? 'Goed gedaan!' : 'Ronde klaar!');
  const confettiColors = ['var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--butter)', 'var(--lavender)', 'var(--peach)'];
  const confetti = Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.8,
    dur: 2.2 + Math.random() * 1.6,
    color: confettiColors[i % confettiColors.length],
    rot: Math.random() * 360,
    round: i % 3 === 0,
  }));

  let bounce = $state(0);
  onMount(() => {
    sfx.fanfare();
    const t = setInterval(() => bounce++, 900);
    return () => clearInterval(t);
  });
</script>

<div class="backdrop">
  {#if stars >= 2}
    <div class="confetti" aria-hidden="true">
      {#each confetti as c, i (i)}
        <i style="left:{c.left}%; background:{c.color}; animation-delay:{c.delay}s; animation-duration:{c.dur}s; --rot:{c.rot}deg; border-radius:{c.round ? '50%' : '3px'}"></i>
      {/each}
    </div>
  {/if}
  <div class="card">
    <div class="mascot"><AnimalSprite {species} width={150} happy {bounce} /></div>
    <h2>{title}</h2>
    <div class="stars">
      {#each [1, 2, 3] as s (s)}
        <span class="star" style="--i:{s}"><Star size={78} on={stars >= s} /></span>
      {/each}
    </div>
    <div class="earned">
      <Coin size={52} /> <strong>+{earned}</strong>
    </div>
    <div class="details">
      <span>{correct} goed</span>
      {#if fast > 0}<span><Bolt size={22} /> {fast} bliksem</span>{/if}
      <span>bonus {bonus}</span>
    </div>
    <div class="actions">
      <button class="btn sky big" onpointerdown={onagain}>Nog een keer</button>
      <button class="btn mint big" onpointerdown={onhome}>Naar het huis</button>
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    display: grid;
    place-items: center;
    background: rgba(91, 58, 41, 0.35);
    animation: fade 0.25s ease;
    overflow: hidden;
  }
  .card {
    position: relative;
    background: var(--cream);
    border: var(--line) solid var(--ink);
    border-radius: 44px;
    box-shadow: 0 10px 0 var(--ink);
    padding: 80px clamp(24px, 5vmin, 56px) clamp(24px, 4vmin, 40px);
    text-align: center;
    width: min(92vw, 600px);
    animation: rise 0.45s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .mascot {
    position: absolute;
    top: -110px;
    left: 50%;
    transform: translateX(-50%);
  }
  h2 {
    margin: 0;
    font-size: clamp(2rem, 6vmin, 3rem);
    font-weight: 700;
  }
  .stars {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin: 10px 0;
  }
  .star {
    animation: star-pop 0.5s cubic-bezier(0.3, 1.8, 0.5, 1) backwards;
    animation-delay: calc(0.3s + var(--i) * 0.25s);
  }
  .star:nth-child(2) {
    position: relative;
    top: -14px;
  }
  .earned {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: clamp(2rem, 6vmin, 2.8rem);
    animation: bump 0.4s ease 1.2s backwards;
  }
  .details {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin-top: 6px;
    color: var(--ink-soft);
    font-size: 1.1rem;
  }
  .details span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 26px;
  }
  .confetti i {
    position: absolute;
    top: -20px;
    width: 14px;
    height: 20px;
    border: 2.5px solid var(--ink);
    animation: fall linear infinite;
  }
  @keyframes fall {
    from {
      transform: translateY(-20px) rotate(0);
    }
    to {
      transform: translateY(110vh) rotate(var(--rot));
    }
  }
  @keyframes star-pop {
    from {
      transform: scale(0) rotate(-40deg);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(60px) scale(0.85);
      opacity: 0;
    }
  }
</style>
