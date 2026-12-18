<script lang="ts">
  // Eén verblijf: achtergrond + spulletjes + dieren, gesorteerd van achter naar voor.
  // Groot (kamerscherm, ook om in te richten) of klein en stil (huisoverzicht).
  import { animalSpots, areaDef, decorDef, decorTopLeft, speciesDef, type AreaId, type DecorId, type Species } from '../../lib/catalog';
  import type { OwnedAnimal, PlacedDecor } from '../../lib/save';
  import type { AccessoryId, Slot } from '../../lib/village';
  import AnimalSprite, { type Reaction } from '../AnimalSprite.svelte';
  import DecorArt from '../decor/DecorArt.svelte';
  import DecorFx, { TAPPABLE } from '../decor/DecorFx.svelte';
  import { sfx } from '../../lib/sound';
  import IndoorBg from './IndoorBg.svelte';
  import VillageIndoorBg from './VillageIndoorBg.svelte';
  import OutdoorBg from './OutdoorBg.svelte';

  /** Wat je nu aan het slepen bent: (x, y) onder je vinger, target waar het terechtkomt. */
  export interface DragView {
    /** bestaand voorwerp, of leeg voor iets nieuws uit de rugzak */
    id?: string;
    item: DecorId;
    flip?: boolean;
    x: number;
    y: number;
    target: { x: number; y: number };
    /** boven de rugzak: loslaten = opbergen */
    away?: boolean;
  }

  let {
    area,
    placed = [],
    animals = [],
    mini = false,
    editing = false,
    selected = null,
    drag = null,
    svg = $bindable(),
    x,
    y,
    width = '100%',
    height = '100%',
    preserve = 'xMidYMax slice',
    range,
    reacts = {},
    royal = null,
    host = null,
    hostX = 1180,
    onitemdown,
    onpet,
    onhost,
  }: {
    area: AreaId;
    placed?: PlacedDecor[];
    animals?: OwnedAnimal[];
    mini?: boolean;
    editing?: boolean;
    selected?: string | null;
    drag?: DragView | null;
    svg?: SVGSVGElement;
    x?: number;
    y?: number;
    width?: number | string;
    height?: number | string;
    preserve?: string;
    /** welk stuk (x) van de scène te zien is: daarover worden de dieren verdeeld */
    range?: [number, number];
    /** reacties per dier-id (voeren, kunstjes) */
    reacts?: Record<string, Reaction>;
    /** koning(in) van de dag */
    royal?: string | null;
    /** winkelier in een dorpsgebouw */
    host?: { species: Species; name: string; wear: Partial<Record<Slot, AccessoryId>> } | null;
    /** waar de winkelier staat (x) */
    hostX?: number;
    onitemdown?: (e: PointerEvent, p: PlacedDecor) => void;
    onpet?: (a: OwnedAnimal) => void;
    onhost?: () => void;
  } = $props();

  const def = $derived(areaDef(area));
  // Klein buiten: alleen het grasstuk laten zien.
  const viewBox = $derived(mini && def.kind === 'outdoor' ? '0 430 1600 560' : '0 0 1600 1000');

  type Layer =
    | { kind: 'decor'; key: string; base: number; p: PlacedDecor }
    | { kind: 'animal'; key: string; base: number; animal: OwnedAnimal; cx: number; feet: number };

  const layers = $derived.by(() => {
    const out: Layer[] = [];
    placed.forEach((p, i) => {
      if (drag?.id === p.id) return;
      const d = decorDef(p.item);
      // muur achteraan, dan wat plat op de grond ligt, dan de rest van achter naar voor
      const base = d.place === 'wall' ? -3 + i / 1000 : d.flat ? -2 + p.y / 10000 : p.y + i / 1000;
      out.push({ kind: 'decor', key: `d-${p.id}`, base, p });
    });
    const spots = animalSpots(def, animals.length, range?.[0], range?.[1]);
    animals.forEach((animal, i) => {
      const spot = spots[i];
      out.push({ kind: 'animal', key: animal.id, base: spot.feet, animal, cx: spot.cx, feet: spot.feet });
    });
    return out.sort((a, b) => a.base - b.base);
  });

  function at(item: DecorId, px: number, py: number) {
    const { left, top } = decorTopLeft(decorDef(item), px, py);
    return `translate(${left} ${top})`;
  }
  const dragDef = $derived(drag ? decorDef(drag.item) : null);

  // Spullen die iets doen als je erop tikt: lampen aan/uit, piano, fontein, aquarium.
  let lit: Record<string, boolean> = $state({});
  let fx: Record<string, number> = $state({});
  function tapDecor(p: PlacedDecor) {
    const kind = TAPPABLE[p.item];
    if (kind === 'lamp') {
      lit[p.id] = !lit[p.id];
      sfx.click();
      return;
    }
    fx[p.id] = (fx[p.id] ?? 0) + 1;
    if (kind === 'piano') sfx.piano();
    else if (kind === 'fontein') sfx.splash();
    else sfx.bubble();
  }
  const landed = $derived(!!drag && Math.abs(drag.x - drag.target.x) < 2 && Math.abs(drag.y - drag.target.y) < 2);
</script>

<svg bind:this={svg} {x} {y} {width} {height} {viewBox} preserveAspectRatio={preserve} class="area" class:mini class:editing>
  {#snippet art(item: DecorId, flip?: boolean)}
    {@const d = decorDef(item)}
    {#if flip}
      <g transform="translate({d.w} 0) scale(-1 1)"><DecorArt id={item} /></g>
    {:else}
      <DecorArt id={item} />
    {/if}
  {/snippet}

  {#if def.kind === 'indoor' && def.village}
    <VillageIndoorBg theme={def.theme} />
  {:else if def.kind === 'indoor'}
    <IndoorBg theme={def.theme} />
  {:else}
    <OutdoorBg theme={def.theme} />
  {/if}

  {#if host}
    <g class="host">
      <AnimalSprite species={host.species} cx={hostX} feet={700} width={300} name={host.name} wear={host.wear} flip still={mini} ontap={onhost} />
    </g>
  {/if}

  {#each layers as l (l.key)}
    {#if l.kind === 'decor'}
      {@const d = decorDef(l.p.item)}
      {@const tappable = !editing && !mini && !!TAPPABLE[l.p.item]}
      <g
        transform={at(l.p.item, l.p.x, l.p.y)}
        class="decor"
        class:tappable
        data-pid={l.p.id}
        role={editing || tappable ? 'button' : undefined}
        aria-label={editing || tappable ? d.name : undefined}
        onpointerdown={editing ? (e) => onitemdown?.(e, l.p) : undefined}
        onclick={tappable ? () => tapDecor(l.p) : undefined}
        onkeydown={tappable ? () => {} : undefined}
      >
        <g class="snap">
          {#if editing}<rect width={d.w} height={d.h} class="grab" />{/if}
          {@render art(l.p.item, l.p.flip)}
          {#if tappable}
            <g transform={l.p.flip ? `translate(${d.w} 0) scale(-1 1)` : undefined}>
              <DecorFx item={l.p.item} on={!!lit[l.p.id]} n={fx[l.p.id] ?? 0} />
            </g>
          {/if}
          {#if selected === l.p.id}
            <rect x="-14" y="-14" width={d.w + 28} height={d.h + 28} rx="24" class="outline" />
          {/if}
        </g>
      </g>
    {:else}
      <g class="animal" data-aid={l.animal.id}>
        <AnimalSprite
          species={l.animal.species}
          cx={l.cx}
          feet={l.feet}
          width={speciesDef(l.animal.species).width}
          name={l.animal.name}
          flip={l.cx > ((range?.[0] ?? 0) + (range?.[1] ?? 1600)) / 2}
          still={mini}
          wear={l.animal.wear}
          tricks={l.animal.tricks}
          crown={royal === l.animal.id}
          react={reacts[l.animal.id] ?? null}
          ontap={() => onpet?.(l.animal)}
        />
      </g>
    {/if}
  {/each}

  {#if drag && dragDef}
    {#if !drag.away && !landed}
      <!-- hier komt het terecht -->
      <g transform={at(drag.item, drag.target.x, drag.target.y)} class="landing">
        {@render art(drag.item, drag.flip)}
        <rect x="-10" y="-10" width={dragDef.w + 20} height={dragDef.h + 20} rx="22" class="outline" />
      </g>
    {/if}
    <g transform={at(drag.item, drag.x, drag.y)} class="dragging" class:away={drag.away}>
      {@render art(drag.item, drag.flip)}
    </g>
  {/if}
</svg>

<style>
  .area {
    display: block;
  }
  .mini {
    pointer-events: none;
  }
  .editing {
    touch-action: none;
    -webkit-user-select: none;
    user-select: none;
  }
  .editing .animal,
  .editing .host {
    pointer-events: none;
  }
  .editing .decor {
    cursor: grab;
  }
  .tappable {
    cursor: pointer;
    outline: none;
  }
  .grab {
    fill: transparent;
  }
  .outline {
    fill: rgba(255, 252, 246, 0.14);
    stroke: #fffcf6;
    stroke-width: 6;
    stroke-dasharray: 18 12;
  }
  .landing {
    opacity: 0.4;
    pointer-events: none;
  }
  .dragging {
    pointer-events: none;
    filter: drop-shadow(0 18px 14px rgba(40, 28, 20, 0.35));
  }
  .dragging.away {
    opacity: 0.45;
  }
</style>
