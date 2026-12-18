<script lang="ts">
  // Kiest het scherm bij de activiteit van een dorpsgebouw.
  import { areaDef, type AreaId } from '../../lib/catalog';
  import BakeryScreen from './BakeryScreen.svelte';
  import GymScreen from './GymScreen.svelte';
  import IceCreamScreen from './IceCreamScreen.svelte';
  import PlaygroundScreen from './PlaygroundScreen.svelte';
  import SalonScreen from './SalonScreen.svelte';
  import SchoolScreen from './SchoolScreen.svelte';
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
{/if}
