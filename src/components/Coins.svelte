<script lang="ts">
  // Teller in de rustige UI-stijl, met een tikje als het getal verandert.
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

<span class="ui-pill" class:bump onanimationend={() => (bump = false)}>
  {#if icon === 'coin'}<Coin size={34} />{:else}<Heart size={32} />{/if}
  {value}
</span>

<style>
  .bump {
    animation: bump 0.35s ease;
  }
</style>
