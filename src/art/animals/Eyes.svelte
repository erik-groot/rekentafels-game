<svelte:options namespace="svg" />

<script lang="ts">
  // Oogjes in de "verhalenboek"-stijl: klein, met iris en pupil.
  let {
    xs,
    y,
    r = 6.5,
    iris = null,
    slit = false,
    happy = false,
  }: { xs: number[]; y: number; r?: number; iris?: string | null; slit?: boolean; happy?: boolean } = $props();
  const dark = '#2E211A';
</script>

{#if happy}
  <g fill="none" stroke={dark} stroke-width={r * 0.5} stroke-linecap="round">
    {#each xs as x (x)}
      <path d="M{x - r} {y + 1.5} Q{x} {y - r * 1.2} {x + r} {y + 1.5}" />
    {/each}
  </g>
{:else}
  <g class="eyes">
    {#each xs as x (x)}
      {#if iris}
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={iris} stroke={dark} stroke-width="1.6" />
        {#if slit}
          <ellipse cx={x} cy={y} rx={r * 0.32} ry={r * 0.92} fill={dark} />
        {:else}
          <circle cx={x} cy={y + r * 0.05} r={r * 0.58} fill={dark} />
        {/if}
      {:else}
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={dark} />
      {/if}
      <circle cx={x + r * 0.3} cy={y - r * 0.42} r={r * 0.3} fill="#fff" />
    {/each}
  </g>
{/if}
