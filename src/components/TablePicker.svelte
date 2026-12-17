<script lang="ts">
  import { game } from '../lib/game.svelte';
  import Star from './icons/Star.svelte';

  let { onpick, onclose }: { onpick: (t: number) => void; onclose: () => void } = $props();
  const colors = ['pink', 'mint', 'sky', 'butter', 'lavender', 'peach'];
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
</script>

<div class="backdrop" role="presentation" onpointerdown={(e) => e.target === e.currentTarget && onclose()}>
  <div class="sheet">
    <button class="btn round paper close" onpointerdown={onclose} aria-label="sluiten">
      <svg viewBox="0 0 48 48" width="26" height="26"><path d="M12 12 L36 36 M36 12 L12 36" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" /></svg>
    </button>
    <h2>Welke tafel ga je oefenen?</h2>
    <div class="grid">
      {#each order as t, i (t)}
        <button class="btn tile {colors[i % colors.length]}" onpointerdown={() => onpick(t)}>
          <span class="num">{t}</span>
          <span class="stars">
            {#each [1, 2, 3] as s (s)}<Star size={22} on={(game.bestStars[t] ?? 0) >= s} />{/each}
          </span>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(91, 58, 41, 0.35);
    display: grid;
    place-items: center;
    z-index: 20;
    animation: fade 0.2s ease;
  }
  .sheet {
    position: relative;
    background: var(--cream);
    border: var(--line) solid var(--ink);
    border-radius: 40px;
    box-shadow: 0 10px 0 var(--ink);
    padding: clamp(20px, 4vmin, 40px);
    width: min(92vw, 820px);
    animation: rise 0.35s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  h2 {
    margin: 0 0 0.8em;
    text-align: center;
    font-size: clamp(1.6rem, 4.4vmin, 2.4rem);
    font-weight: 650;
  }
  .close {
    position: absolute;
    top: -18px;
    right: -18px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: clamp(12px, 2.4vmin, 22px);
  }
  .tile {
    flex-direction: column;
    gap: 2px;
    aspect-ratio: 1;
    border-radius: 30px;
    padding: 0;
  }
  .num {
    font-size: clamp(2.4rem, 7vmin, 3.6rem);
    line-height: 1;
    font-weight: 700;
  }
  .stars {
    display: flex;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(40px) scale(0.9);
      opacity: 0;
    }
  }
</style>
