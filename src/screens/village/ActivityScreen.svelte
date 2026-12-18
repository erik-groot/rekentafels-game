<script lang="ts">
  // Kiest het scherm bij de activiteit van een dorpsgebouw.
  import { areaDef, type AreaId } from '../../lib/catalog';
  import BakeryScreen from './BakeryScreen.svelte';
  import CastleScreen from './CastleScreen.svelte';
  import DreamScreen from './DreamScreen.svelte';
  import FarmScreen from './FarmScreen.svelte';
  import GymScreen from './GymScreen.svelte';
  import IceCreamScreen from './IceCreamScreen.svelte';
  import LibraryScreen from './LibraryScreen.svelte';
  import PlaygroundScreen from './PlaygroundScreen.svelte';
  import SalonScreen from './SalonScreen.svelte';
  import SchoolScreen from './SchoolScreen.svelte';
  import StarScreen from './StarScreen.svelte';
  import VetScreen from './VetScreen.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();
  const act = $derived(areaDef(area).activity);
</script>

{#if act === 'ijs'}
  <IceCreamScreen {area} {onback} />
{:else if act === 'bakken'}
  <BakeryScreen {area} {onback} />
{:else if act === 'dokter'}
  <VetScreen {area} {onback} />
{:else if act === 'kapper'}
  <SalonScreen {area} {onback} />
{:else if act === 'spelen'}
  <PlaygroundScreen {area} {onback} />
{:else if act === 'gym'}
  <GymScreen {area} {onback} />
{:else if act === 'school'}
  <SchoolScreen {area} {onback} />
{:else if act === 'lezen'}
  <LibraryScreen {area} {onback} />
{:else if act === 'oogsten'}
  <FarmScreen {area} {onback} />
{:else if act === 'sterren'}
  <StarScreen {area} {onback} />
{:else if act === 'feest'}
  <CastleScreen {area} {onback} />
{:else if act === 'dromen'}
  <DreamScreen {area} {onback} />
{/if}
