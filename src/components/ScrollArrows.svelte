<script lang="ts">
  // Pijlen links en rechts om met de muis door het huis of de straat te schuiven.
  // Op de iPad niet nodig (daar veeg je), dus alleen te zien met een muis.
  let { scroller }: { scroller?: HTMLElement } = $props();
  let atStart = $state(false);
  let atEnd = $state(false);

  $effect(() => {
    const el = scroller;
    if (!el) return;
    const look = () => {
      atStart = el.scrollLeft < 4;
      atEnd = el.scrollLeft > el.scrollWidth - el.clientWidth - 4;
    };
    look();
    el.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => {
      el.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
  });
  const move = (d: number) => scroller?.scrollBy({ left: d * scroller.clientWidth * 0.7, behavior: 'smooth' });
</script>

<button class="ui-btn icon arrow l" disabled={atStart} onclick={() => move(-1)} aria-label="naar links">‹</button>
<button class="ui-btn icon arrow r" disabled={atEnd} onclick={() => move(1)} aria-label="naar rechts">›</button>

<style>
  .arrow {
    display: none;
    position: absolute;
    top: 45%;
    z-index: 1;
    font: 700 2rem var(--font);
    line-height: 1;
  }
  .arrow:disabled {
    opacity: 0;
  }
  .l {
    left: 14px;
  }
  .r {
    right: 14px;
  }
  @media (hover: hover) and (pointer: fine) {
    .arrow {
      display: inline-flex;
    }
  }
</style>
