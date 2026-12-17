<svelte:options namespace="svg" />

<script lang="ts">
  import type { DecorId } from '../../lib/catalog';
  import Bal from './Bal.svelte';
  import Bank from './Bank.svelte';
  import Bankje from './Bankje.svelte';
  import Bloemen from './Bloemen.svelte';
  import Hok from './Hok.svelte';
  import Hooi from './Hooi.svelte';
  import Klok from './Klok.svelte';
  import Krabpaal from './Krabpaal.svelte';
  import Lamp from './Lamp.svelte';
  import Mand from './Mand.svelte';
  import Plank from './Plank.svelte';
  import Plant from './Plant.svelte';
  import Schilderij from './Schilderij.svelte';
  import Speelkist from './Speelkist.svelte';
  import Voerbak from './Voerbak.svelte';

  let { id }: { id: DecorId } = $props();
  const map = { bal: Bal, bank: Bank, bankje: Bankje, bloemen: Bloemen, hok: Hok, hooi: Hooi, klok: Klok, krabpaal: Krabpaal, lamp: Lamp, mand: Mand, plank: Plank, plant: Plant, schilderij: Schilderij, speelkist: Speelkist, voerbak: Voerbak };
  const Comp = $derived(map[id]);
</script>

<Comp />
