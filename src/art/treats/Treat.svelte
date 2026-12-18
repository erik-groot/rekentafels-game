<script lang="ts">
  // Iets uit het mandje, als losse tekening (HTML). Hoogte in pixels.
  import type { BasketItem } from '../../lib/village';
  import Cookie from './Cookie.svelte';
  import IceCream from './IceCream.svelte';
  import Produce from './Produce.svelte';

  let { item, size = 70 }: { item: BasketItem; size?: number } = $props();
  const tall = $derived(item.kind === 'ijs');
</script>

<svg viewBox={tall ? '0 0 120 200' : '-4 -4 108 108'} width={tall ? size * 0.6 : size} height={size} overflow="visible" aria-hidden="true">
  {#if item.kind === 'ijs'}
    <IceCream cone={item.cone} scoops={item.scoops} topping={item.topping} />
  {:else if item.kind === 'koek'}
    <Cookie shape={item.shape} icing={item.icing} />
  {:else}
    <Produce what={item.what} />
  {/if}
</svg>
