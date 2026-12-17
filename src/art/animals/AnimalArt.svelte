<svelte:options namespace="svg" />

<script lang="ts">
  import type { Species } from '../../lib/catalog';
  import Bunny from './Bunny.svelte';
  import Duckling from './Duckling.svelte';
  import Glider from './Glider.svelte';
  import Joey from './Joey.svelte';
  import Kitten from './Kitten.svelte';
  import Koala from './Koala.svelte';
  import Lamb from './Lamb.svelte';
  import Puppy from './Puppy.svelte';
  import Squirrel from './Squirrel.svelte';

  let { species, happy = false }: { species: Species; happy?: boolean } = $props();
</script>

{#if species === 'kitten'}<Kitten {happy} />
{:else if species === 'puppy'}<Puppy {happy} />
{:else if species === 'bunny'}<Bunny {happy} />
{:else if species === 'duckling'}<Duckling {happy} />
{:else if species === 'squirrel'}<Squirrel {happy} />
{:else if species === 'glider'}<Glider {happy} />
{:else if species === 'joey'}<Joey {happy} />
{:else if species === 'koala'}<Koala {happy} />
{:else}<Lamb {happy} />{/if}
