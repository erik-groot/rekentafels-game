<svelte:options namespace="svg" />

<script lang="ts">
  import type { Component } from 'svelte';
  import { speciesDef, type Species } from '../../lib/catalog';
  import Outfit, { anchorOf } from './Outfit.svelte';
  import Wear from './Wear.svelte';
  import type { AccessoryId, Slot } from '../../lib/village';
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

  let {
    species,
    happy = false,
    still = false,
    wear,
    crown = false,
    starEyes = false,
  }: {
    species: Species;
    happy?: boolean;
    still?: boolean;
    /** accessoires van de kapper */
    wear?: Partial<Record<Slot, AccessoryId>>;
    /** koning(in) van de dag */
    crown?: boolean;
    /** sterretjesogen bij lievelingseten */
    starEyes?: boolean;
  } = $props();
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
{#if wear && Object.keys(wear).length}<Wear {base} wear={def?.outfit?.some((o) => ['crown', 'ice-crown', 'pirate', 'wizard', 'party', 'helmet', 'flowers'].includes(o)) ? { ...wear, head: undefined } : wear} />{/if}
{#if crown && !def?.outfit?.includes('crown')}<Outfit {base} outfit={['crown']} layer="front" />{/if}
{#if starEyes}
  {@const an = anchorOf(base)}
  {#each [-1, 1] as side (side)}
    {@const x = an.cx + (side * an.gap) / 2}
    <path
      class="star-eye"
      d="M{x} {an.eyes - 15} L{x + 4.5} {an.eyes - 4.5} L{x + 15} {an.eyes} L{x + 4.5} {an.eyes + 4.5} L{x} {an.eyes + 15} L{x - 4.5} {an.eyes + 4.5} L{x - 15} {an.eyes} L{x - 4.5} {an.eyes - 4.5} Z"
      fill="#F2C14E"
      stroke="#A0782A"
      stroke-width="2"
    />
  {/each}
{/if}

<style>
  .star-eye {
    transform-box: fill-box;
    transform-origin: center;
    animation: star-eye 0.5s ease-in-out infinite alternate;
  }
  @keyframes star-eye {
    to {
      transform: scale(1.25) rotate(20deg);
    }
  }
</style>
