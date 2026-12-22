<script lang="ts">
  // Eigen cijfertoetsenbord: grote knoppen, reageert direct bij aanraken
  // (pointerdown), en werkt ook met een gewoon toetsenbord.
  let {
    disabled = false,
    ondigit,
    onback,
    onok,
  }: { disabled?: boolean; ondigit: (d: number) => void; onback: () => void; onok: () => void } = $props();

  const rows = [
    { keys: [1, 2, 3], color: 'sky' },
    { keys: [4, 5, 6], color: 'mint' },
    { keys: [7, 8, 9], color: 'butter' },
  ];

  let pressed: string | null = $state(null);

  function press(id: string, fn: () => void) {
    return (e: PointerEvent) => {
      e.preventDefault();
      if (disabled) return;
      pressed = id;
      fn();
    };
  }

  /** Enter of spatie op een toets met focus: dat is een klik zonder muis. */
  const click = (fn: () => void) => (e: MouseEvent) => {
    if (e.detail === 0 && !disabled) fn();
  };

  function onkeydown(e: KeyboardEvent) {
    // Een knop met focus handelt Enter zelf af.
    if (disabled || (e.key === 'Enter' && e.target instanceof HTMLButtonElement)) return;
    if (/^[0-9]$/.test(e.key)) ondigit(Number(e.key));
    else if (e.key === 'Backspace') onback();
    else if (e.key === 'Enter') onok();
  }
</script>

<svelte:window {onkeydown} onpointerup={() => (pressed = null)} onpointercancel={() => (pressed = null)} />

<div class="pad" class:disabled>
  {#each rows as row (row.color)}
    {#each row.keys as k (k)}
      <button class="btn key {row.color}" class:pressed={pressed === String(k)} onpointerdown={press(String(k), () => ondigit(k))} onclick={click(() => ondigit(k))}>{k}</button>
    {/each}
  {/each}
  <button class="btn key peach" class:pressed={pressed === 'back'} onpointerdown={press('back', onback)} onclick={click(onback)} aria-label="wissen">
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <path d="M17 10 H40 Q44 10 44 14 V34 Q44 38 40 38 H17 L4 24 Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" />
      <path d="M22 18 L34 30 M34 18 L22 30" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" />
    </svg>
  </button>
  <button class="btn key lavender" class:pressed={pressed === '0'} onpointerdown={press('0', () => ondigit(0))} onclick={click(() => ondigit(0))}>0</button>
  <button class="btn key ok" class:pressed={pressed === 'ok'} onpointerdown={press('ok', onok)} onclick={click(onok)} aria-label="klaar">
    <svg viewBox="0 0 48 48" width="50" height="50" aria-hidden="true">
      <path d="M9 25 L20 36 L40 13" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>
</div>

<style>
  .pad {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(10px, 2vmin, 18px);
    width: 100%;
    max-width: 440px;
    transition: opacity 0.2s;
  }
  .pad.disabled {
    opacity: 0.5;
  }
  .key {
    width: 100%;
    aspect-ratio: 1.15;
    /* Vier rijen moeten passen onder de kop, ook in een laag venster. */
    max-height: max(44px, calc((100dvh - 190px) / 4));
    border-radius: 26px;
    font-size: clamp(2rem, 6vmin, 3.2rem);
    font-weight: 650;
    padding: 0;
  }
  .ok {
    --c: var(--mint-deep);
  }
  /* Rechtop staat het toetsenblok onder de som: lage, brede toetsen laten ruimte voor de kaart. */
  @media (max-aspect-ratio: 1/1) {
    .pad {
      max-width: 520px;
    }
    .key {
      aspect-ratio: auto;
      height: clamp(44px, 7.2dvh, 88px);
    }
  }
</style>
