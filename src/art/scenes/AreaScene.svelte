<script lang="ts">
  // Eén verblijf: achtergrond + spulletjes + dieren, gesorteerd van achter naar voor.
  // Groot (kamerscherm) of klein en stil (huisoverzicht).
  import { areaDef, decorDef, speciesDef, type AreaId, type DecorId, type Slot } from '../../lib/catalog';
  import type { OwnedAnimal } from '../../lib/save';
  import AnimalSprite from '../AnimalSprite.svelte';
  import DecorArt from '../decor/DecorArt.svelte';
  import IndoorBg from './IndoorBg.svelte';
  import VillageIndoorBg from './VillageIndoorBg.svelte';
  import OutdoorBg from './OutdoorBg.svelte';

  let {
    area,
    placed = {},
    animals = [],
    mini = false,
    editing = false,
    x,
    y,
    width = '100%',
    height = '100%',
    preserve = 'xMidYMax slice',
    onslot,
    onpet,
  }: {
    area: AreaId;
    placed?: Record<string, DecorId>;
    animals?: OwnedAnimal[];
    mini?: boolean;
    editing?: boolean;
    x?: number;
    y?: number;
    width?: number | string;
    height?: number | string;
    preserve?: string;
    onslot?: (slot: Slot) => void;
    onpet?: (a: OwnedAnimal) => void;
  } = $props();

  const def = $derived(areaDef(area));
  // Klein buiten: alleen het grasstuk laten zien.
  const viewBox = $derived(mini && def.kind === 'outdoor' ? '0 430 1600 560' : '0 0 1600 1000');

  type Layer =
    | { kind: 'decor'; key: string; base: number; slot: Slot; item: DecorId }
    | { kind: 'animal'; key: string; base: number; animal: OwnedAnimal; cx: number; feet: number };

  const layers = $derived.by(() => {
    const out: Layer[] = [];
    for (const slot of def.slots) {
      const item = placed[slot.id];
      if (!item) continue;
      const base = slot.place === 'wall' ? -1 : slot.y;
      out.push({ kind: 'decor', key: `d-${slot.id}`, base, slot, item });
    }
    animals.forEach((animal, i) => {
      const spot = def.spots[i % def.spots.length];
      out.push({ kind: 'animal', key: animal.id, base: spot.feet, animal, cx: spot.cx, feet: spot.feet });
    });
    return out.sort((a, b) => a.base - b.base);
  });

  function itemTransform(slot: Slot, item: DecorId) {
    const d = decorDef(item);
    const top = slot.place === 'wall' ? slot.y - d.h / 2 : slot.y - d.h;
    return `translate(${slot.x - d.w / 2} ${top})`;
  }
</script>

<svg {x} {y} {width} {height} {viewBox} preserveAspectRatio={preserve} class="area" class:mini>
  {#if def.kind === 'indoor' && def.village}
    <VillageIndoorBg theme={def.theme} />
  {:else if def.kind === 'indoor'}
    <IndoorBg theme={def.theme} />
  {:else}
    <OutdoorBg theme={def.theme} />
  {/if}

  {#each layers as l (l.key)}
    {#if l.kind === 'decor'}
      <g transform={itemTransform(l.slot, l.item)} class="decor">
        <DecorArt id={l.item} />
      </g>
    {:else}
      <AnimalSprite
        species={l.animal.species}
        cx={l.cx}
        feet={l.feet}
        width={speciesDef(l.animal.species).width}
        name={l.animal.name}
        flip={l.cx > 800}
        still={mini}
        ontap={() => onpet?.(l.animal)}
      />
    {/if}
  {/each}

  {#if editing}
    {#each def.slots as slot (slot.id)}
      {@const filled = !!placed[slot.id]}
      {@const cy = slot.place === 'wall' ? slot.y : slot.y - 70}
      <g class="marker" class:filled role="button" tabindex="-1" onclick={() => onslot?.(slot)} onkeydown={() => {}}>
        {#if filled}
          {@const d = decorDef(placed[slot.id])}
          {@const top = slot.place === 'wall' ? slot.y - d.h / 2 : slot.y - d.h}
          <rect x={slot.x - d.w / 2 - 14} y={top - 14} width={d.w + 28} height={d.h + 28} rx="24" class="outline" />
          <circle cx={slot.x + d.w / 2} cy={top} r="30" class="badge" />
          <path d="M{slot.x + d.w / 2 - 10} {top - 10} l20 20 M{slot.x + d.w / 2 + 10} {top - 10} l-20 20" class="badge-x" />
        {:else}
          <circle cx={slot.x} {cy} r="56" class="empty" />
          <path d="M{slot.x - 22} {cy} h44 M{slot.x} {cy - 22} v44" class="plus" />
        {/if}
      </g>
    {/each}
  {/if}
</svg>

<style>
  .area {
    display: block;
  }
  .mini {
    pointer-events: none;
  }
  .marker {
    cursor: pointer;
    outline: none;
  }
  .empty {
    fill: rgba(255, 252, 246, 0.75);
    stroke: #fffcf6;
    stroke-width: 6;
    stroke-dasharray: 18 12;
    animation: breathe 1.6s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  .plus {
    stroke: #3f3229;
    stroke-width: 8;
    stroke-linecap: round;
  }
  .outline {
    fill: rgba(255, 252, 246, 0.12);
    stroke: #fffcf6;
    stroke-width: 5;
    stroke-dasharray: 16 12;
  }
  .badge {
    fill: #e07a5f;
    stroke: #fffcf6;
    stroke-width: 5;
  }
  .badge-x {
    stroke: #fffcf6;
    stroke-width: 6;
    stroke-linecap: round;
  }
  @keyframes breathe {
    50% {
      transform: scale(1.08);
    }
  }
</style>
