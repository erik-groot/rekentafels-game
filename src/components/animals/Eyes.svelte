<svelte:options namespace="svg" />

<script lang="ts">
  // Gedeelde kawaii-oogjes: groot en glanzend, of dichtgeknepen (^ ^) als het dier blij is.
  let { lx, rx, y, happy = false, r = 9 }: { lx: number; rx: number; y: number; happy?: boolean; r?: number } = $props();
</script>

{#if happy}
  <g fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round">
    <path d="M{lx - r} {y + 3} Q{lx} {y - r - 2} {lx + r} {y + 3}" />
    <path d="M{rx - r} {y + 3} Q{rx} {y - r - 2} {rx + r} {y + 3}" />
  </g>
{:else}
  <g class="eyes">
    {#each [lx, rx] as x (x)}
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.18} fill="var(--ink)" />
      <circle cx={x + r * 0.35} cy={y - r * 0.45} r={r * 0.38} fill="#fff" />
      <circle cx={x - r * 0.4} cy={y + r * 0.45} r={r * 0.17} fill="#fff" />
    {/each}
  </g>
{/if}
