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

  import Hedgehog from './Hedgehog.svelte';
  import Fox from './Fox.svelte';
  import Penguin from './Penguin.svelte';
  import Fawn from './Fawn.svelte';
  import Piglet from './Piglet.svelte';
  import Otter from './Otter.svelte';
  import Owl from './Owl.svelte';
  import Panda from './Panda.svelte';
  import Elephant from './Elephant.svelte';
  import Polarbear from './Polarbear.svelte';
  import Unicorn from './Unicorn.svelte';
  import Dragon from './Dragon.svelte';
  import Chick from './Chick.svelte';
  import Calf from './Calf.svelte';
  import Foal from './Foal.svelte';
  import Goat from './Goat.svelte';
  import Hamster from './Hamster.svelte';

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
{:else if species === 'hedgehog'}<Hedgehog {happy} />
{:else if species === 'fox'}<Fox {happy} />
{:else if species === 'penguin'}<Penguin {happy} />
{:else if species === 'fawn'}<Fawn {happy} />
{:else if species === 'piglet'}<Piglet {happy} />
{:else if species === 'otter'}<Otter {happy} />
{:else if species === 'owl'}<Owl {happy} />
{:else if species === 'panda'}<Panda {happy} />
{:else if species === 'elephant'}<Elephant {happy} />
{:else if species === 'polarbear'}<Polarbear {happy} />
{:else if species === 'unicorn'}<Unicorn {happy} />
{:else if species === 'dragon'}<Dragon {happy} />
{:else if species === 'chick'}<Chick {happy} />
{:else if species === 'calf'}<Calf {happy} />
{:else if species === 'foal'}<Foal {happy} />
{:else if species === 'goat'}<Goat {happy} />
{:else if species === 'hamster'}<Hamster {happy} />
{:else}<Lamb {happy} />{/if}
