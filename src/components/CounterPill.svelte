<script lang="ts">
  import Coin from './icons/Coin.svelte';
  import Heart from './icons/Heart.svelte';

  let { value, icon = 'coin' }: { value: number; icon?: 'coin' | 'heart' } = $props();

  let bump = $state(false);
  let last: number | undefined;
  $effect(() => {
    if (last === undefined) last = value;
    else if (value !== last) {
      last = value;
      bump = false;
      requestAnimationFrame(() => (bump = true));
    }
  });
</script>

<span class="pill" class:bump onanimationend={() => (bump = false)} aria-label={icon === 'coin' ? 'muntjes' : 'hartjes'}>
  {#if icon === 'coin'}<Coin size={38} />{:else}<Heart size={36} />{/if}
  <span>{value}</span>
</span>

<style>
  .bump {
    animation: bump 0.35s ease;
  }
</style>
