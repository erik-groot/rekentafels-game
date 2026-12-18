<svelte:options namespace="svg" />

<script lang="ts">
  import type { DecorId } from '../../lib/catalog';
  import Bal from './Bal.svelte';
  import Bank from './Bank.svelte';
  import Bankje from './Bankje.svelte';
  import Bloemen from './Bloemen.svelte';
  import Boomstam from './Boomstam.svelte';
  import Eucalyptus from './Eucalyptus.svelte';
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

  import Kussen from './Kussen.svelte';
  import Knuffel from './Knuffel.svelte';
  import Slinger from './Slinger.svelte';
  import Aquarium from './Aquarium.svelte';
  import Vogelhuisje from './Vogelhuisje.svelte';
  import Lantaarn from './Lantaarn.svelte';
  import Onderzoekstafel from './Onderzoekstafel.svelte';
  import Pleisterkast from './Pleisterkast.svelte';
  import Taart from './Taart.svelte';
  import Broodkast from './Broodkast.svelte';
  import Schoolbank from './Schoolbank.svelte';
  import Wereldbol from './Wereldbol.svelte';
  import Trampoline from './Trampoline.svelte';
  import Ballenbak from './Ballenbak.svelte';
  import Zitzak from './Zitzak.svelte';
  import Boekenkast from './Boekenkast.svelte';
  import Badkuip from './Badkuip.svelte';
  import Spiegel from './Spiegel.svelte';
  import IJskar from './IJskar.svelte';
  import Schommel from './Schommel.svelte';
  import Glijbaan from './Glijbaan.svelte';
  import Zandbak from './Zandbak.svelte';
  import Trog from './Trog.svelte';
  import Kruiwagen from './Kruiwagen.svelte';
  import Wolkenbed from './Wolkenbed.svelte';
  import Telescoop from './Telescoop.svelte';
  import Troon from './Troon.svelte';

  let { id }: { id: DecorId } = $props();
  const map: Record<DecorId, typeof Bal> = { bal: Bal, bank: Bank, bankje: Bankje, bloemen: Bloemen, boomstam: Boomstam, eucalyptus: Eucalyptus, hok: Hok, hooi: Hooi, klok: Klok, krabpaal: Krabpaal, lamp: Lamp, mand: Mand, plank: Plank, plant: Plant, schilderij: Schilderij, speelkist: Speelkist, voerbak: Voerbak , kussen: Kussen, knuffel: Knuffel, slinger: Slinger, aquarium: Aquarium, vogelhuisje: Vogelhuisje, lantaarn: Lantaarn, onderzoekstafel: Onderzoekstafel, pleisterkast: Pleisterkast, taart: Taart, broodkast: Broodkast, schoolbank: Schoolbank, wereldbol: Wereldbol, trampoline: Trampoline, ballenbak: Ballenbak, zitzak: Zitzak, boekenkast: Boekenkast, badkuip: Badkuip, spiegel: Spiegel, ijskar: IJskar, schommel: Schommel, glijbaan: Glijbaan, zandbak: Zandbak, trog: Trog, kruiwagen: Kruiwagen, wolkenbed: Wolkenbed, telescoop: Telescoop, troon: Troon };
  const Comp = $derived(map[id]);
</script>

<Comp />
