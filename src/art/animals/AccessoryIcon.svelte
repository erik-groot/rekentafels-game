<script lang="ts">
  // Eén accessoire los getekend (voor de kapper en het paspoort).
  // Het kader past zich na het tekenen om de accessoire heen (getBBox).
  import { accessoryDef, type AccessoryId } from '../../lib/village';
  import Wear from './Wear.svelte';

  let { id, size = 64 }: { id: AccessoryId; size?: number } = $props();
  const slot = $derived(accessoryDef(id).slot);
  let g: SVGGElement | undefined = $state();
  let box = $state('40 20 120 120');

  $effect(() => {
    void id;
    if (!g) return;
    const b = g.getBBox();
    if (!b.width) return;
    const side = Math.max(b.width, b.height) + 12;
    box = `${b.x + b.width / 2 - side / 2} ${b.y + b.height / 2 - side / 2} ${side} ${side}`;
  });
</script>

<svg viewBox={box} width={size} height={size} aria-hidden="true">
  <g bind:this={g}><Wear base="kitten" wear={{ [slot]: id }} /></g>
</svg>
