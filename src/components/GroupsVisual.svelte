<script lang="ts">
  // "a groepjes van b": laat zien wat een keersom betekent.
  let { a, b }: { a: number; b: number } = $props();
  // 7 → 4+3, 8 → 4+4, 10 → 5+5: twee nette rijen per groepje
  const cols = $derived(b <= 5 ? b : Math.ceil(b / 2));
  const colors = ['var(--pink)', 'var(--mint)', 'var(--sky)', 'var(--butter)', 'var(--lavender)', 'var(--peach)'];
</script>

<div class="groups" aria-label="{a} keer een groepje van {b}">
  {#each Array.from({ length: a }, (_, i) => i) as g (g)}
    <div class="group" style="--c:{colors[g % colors.length]}; --i:{g}; --cols:{cols}">
      {#each Array.from({ length: b }, (_, i) => i) as d (d)}
        <span class="dot"></span>
      {/each}
    </div>
  {/each}
</div>

<style>
  .groups {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    max-width: 560px;
  }
  .group {
    display: grid;
    grid-template-columns: repeat(var(--cols), 14px);
    gap: 4px;
    padding: 8px;
    border-radius: 16px;
    background: var(--c);
    border: 3px solid var(--ink);
    animation: pop 0.35s cubic-bezier(0.3, 1.6, 0.5, 1) backwards;
    animation-delay: calc(var(--i) * 70ms);
  }
  .dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--paper);
    border: 2.5px solid var(--ink);
  }
  @keyframes pop {
    from {
      transform: scale(0.2);
      opacity: 0;
    }
  }
</style>
