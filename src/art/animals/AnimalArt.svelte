<svelte:options namespace="svg" />

<script lang="ts">
  import type { Species } from '../../lib/catalog';
  import Bunny from './Bunny.svelte';
  import Duckling from './Duckling.svelte';
  import Kitten from './Kitten.svelte';
  import Lamb from './Lamb.svelte';
  import Puppy from './Puppy.svelte';

  let { species, happy = false }: { species: Species; happy?: boolean } = $props();
</script>

{#if species === 'kitten'}<Kitten {happy} />
{:else if species === 'puppy'}<Puppy {happy} />
{:else if species === 'bunny'}<Bunny {happy} />
{:else if species === 'duckling'}<Duckling {happy} />
{:else}<Lamb {happy} />{/if}
