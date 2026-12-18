<svelte:options namespace="svg" />

<script lang="ts">
  import type { Component } from 'svelte';
  import { speciesDef, type Species } from '../../lib/catalog';
  import Outfit from './Outfit.svelte';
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

  let { species, happy = false, still = false }: { species: Species; happy?: boolean; still?: boolean } = $props();
  const uid = $props.id();

  const ART: Partial<Record<Species, Component<{ happy?: boolean }>>> = {
    kitten: Kitten,
    puppy: Puppy,
    bunny: Bunny,
    duckling: Duckling,
    lamb: Lamb,
    squirrel: Squirrel,
    glider: Glider,
    joey: Joey,
    koala: Koala,
    hamster: Hamster,
    chick: Chick,
    goat: Goat,
    calf: Calf,
    foal: Foal,
    hedgehog: Hedgehog,
    fox: Fox,
    penguin: Penguin,
    fawn: Fawn,
    piglet: Piglet,
    otter: Otter,
    owl: Owl,
    panda: Panda,
    elephant: Elephant,
    polarbear: Polarbear,
    unicorn: Unicorn,
    dragon: Dragon,
  };

  // Bijzondere diplomadieren gebruiken de tekening van een ander dier, met kostuum en effect.
  const def = $derived(speciesDef(species));
  const base = $derived(def?.art ?? species);
  const Art = $derived(ART[base] ?? Lamb);
  const effect = $derived(def?.effect);
  const filter = $derived(effect === 'rainbow' || effect === 'gold' ? `url(#${uid}-fx)` : undefined);
</script>

{#if effect === 'rainbow' || effect === 'gold'}
  <defs>
    <filter id="{uid}-fx" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      {#if effect === 'rainbow'}
        <!-- eerst feller, dan langzaam door alle kleuren van de regenboog -->
        <feColorMatrix type="saturate" values="3.2" />
        <feColorMatrix type="hueRotate" values="0">
          {#if !still}<animate attributeName="values" from="0" to="360" dur="5s" repeatCount="indefinite" />{/if}
        </feColorMatrix>
      {:else}
        <!-- goud: helderheid behouden, kleur naar goudgeel -->
        <feColorMatrix type="matrix" values="0.30 0.52 0.10 0 0.08  0.22 0.42 0.08 0 0.04  0.06 0.16 0.04 0 0.02  0 0 0 1 0" />
      {/if}
    </filter>
  </defs>
{/if}

{#if def?.outfit || def?.effect}<Outfit {base} outfit={def.outfit} effect={def.effect} tint={def.tint} layer="back" />{/if}
<g {filter}><Art {happy} /></g>
{#if def?.outfit || def?.effect}<Outfit {base} outfit={def.outfit} effect={def.effect} tint={def.tint} layer="front" />{/if}
