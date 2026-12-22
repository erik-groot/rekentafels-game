<script lang="ts">
  import AnimalSprite from '../art/AnimalSprite.svelte';
  import DecorArt from '../art/decor/DecorArt.svelte';
  import AreaScene from '../art/scenes/AreaScene.svelte';
  import Coins from '../components/Coins.svelte';
  import Coin from '../components/icons/Coin.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import Sheet from '../components/Sheet.svelte';
  import { areaDef, BIG_SPOTS, BASE_SPOTS, DECOR, DECOR_GROUPS, HOUSE_AREAS, SPECIES, theName, upgradePrice, VILLAGE_AREAS, type AreaDef, type AreaId, type DecorDef, type Place, type SpeciesDef } from '../lib/catalog';
  import { buyAnimal, buyArea, buyDecor, buyUpgrade, game, renameAnimal, undoPurchase } from '../lib/game.svelte';
  import type { OwnedAnimal } from '../lib/save';
  import { sfx } from '../lib/sound';
  import { ACTIVITIES } from '../lib/village';
  import { available, capacity, freeHomes, type Purchase } from '../lib/world';

  type Tab = 'dieren' | 'binnen' | 'buiten' | 'kamers';
  let { onback, onplay }: { onback: () => void; onplay: () => void } = $props();

  let tab = $state<Tab>('dieren');
  /** Binnen: vloer of muur. */
  let inside: 'floor' | 'wall' = $state('floor');
  const place = $derived<Place | null>(tab === 'binnen' ? inside : tab === 'buiten' ? 'outdoor' : null);
  let main: HTMLElement | undefined = $state();
  function pick(t: Tab, sub?: 'floor' | 'wall') {
    if (t === tab && (!sub || sub === inside)) return;
    tab = t;
    if (sub) inside = sub;
    main?.scrollTo({ top: 0 });
  }
  /** Wat er net gekocht is, met nog even de kans om het terug te draaien. */
  let bought: { text: string; purchase: Purchase | null } | null = $state(null);
  let boughtTimer: ReturnType<typeof setTimeout>;
  // Twee keer snel tikken koopt er maar één.
  let restUntil = 0;
  const resting = () => performance.now() < restUntil;
  const rest = () => (restUntil = performance.now() + 700);
  /** het nieuwe dier, om te bekijken en een naam te geven */
  let newcomer: OwnedAnimal | null = $state(null);
  let newName = $state('');
  let choosing: SpeciesDef | null = $state(null);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'dieren', label: 'Dieren' },
    { id: 'binnen', label: 'Binnen' },
    { id: 'buiten', label: 'Buiten' },
    { id: 'kamers', label: 'Bouwen' },
  ];

  const TAB_INFO: Record<Place, string> = {
    floor: 'Om neer te zetten op de vloer, in elke kamer en elk gebouw.',
    wall: 'Om aan de muur te hangen, in elke kamer en elk gebouw.',
    outdoor: 'Voor de buitenverblijven, de speeltuin en de boerderij.',
  };
  const count = (p: Place) => DECOR.filter((d) => !d.exclusive && d.place === p).length;
  /** Spullen voor dit tabblad, per kopje, van goedkoop naar duur. */
  const sections = (p: Place) =>
    DECOR_GROUPS[p]
      .map((g) => ({ ...g, items: DECOR.filter((d) => !d.exclusive && d.place === p && d.group === g.id).sort((a, b) => a.price - b.price) }))
      .filter((g) => g.items.length);

  function say(text: string, purchase: Purchase | null = null) {
    bought = { text, purchase };
    clearTimeout(boughtTimer);
    boughtTimer = setTimeout(() => (bought = null), purchase ? 9000 : 2600);
  }

  function undo() {
    const p = bought?.purchase;
    if (!p) return;
    const r = undoPurchase(p);
    sfx.key();
    say(r.ok ? 'Teruggebracht. Je hebt je muntjes terug.' : r.reason);
  }

  function welcomed() {
    if (!newcomer) return;
    const { id, name, area } = newcomer;
    if (newName.trim()) renameAnimal(id, newName);
    say(`${game.animals.find((a) => a.id === id)?.name ?? name} woont nu in ${theName(area)}!`, { kind: 'animal', id });
    newcomer = null;
  }

  /** Elk dier mag overal thuis wonen: het telt alleen of er nog een plekje vrij is. */
  function animalStatus(s: SpeciesDef): { ok: boolean; text: string } {
    if (freeHomes(game, s.id).length === 0) return { ok: false, text: 'Alles is vol: bouw of maak groter' };
    return { ok: true, text: freeSpots === 1 ? 'Nog 1 plekje vrij' : `Nog ${freeSpots} plekjes vrij` };
  }
  const freeSpots = $derived(
    HOUSE_AREAS.filter((a) => game.areas.includes(a.id)).reduce((n, a) => n + capacity(game, a.id) - game.animals.filter((x) => x.area === a.id).length, 0),
  );

  /** Bouwen: nieuwe kamers en verblijven, uitbouwen, en het dorp. */
  const houseToBuild = $derived(HOUSE_AREAS.filter((a) => a.price > 0).sort((a, b) => a.price - b.price));
  const upgrades = $derived(HOUSE_AREAS.filter((a) => game.areas.includes(a.id)));
  const villageToBuild = VILLAGE_AREAS.filter((a) => a.price > 0);

  function getUpgrade(a: AreaDef) {
    if (!resting() && buyUpgrade(a.id).ok) {
      rest();
      sfx.fanfare();
      say(`${theName(a.id, true)} is groter: nu ${BIG_SPOTS} plekjes!`, { kind: 'upgrade', area: a.id });
    }
  }

  function getAnimal(s: SpeciesDef) {
    if (resting()) return;
    const homes = freeHomes(game, s.id);
    if (homes.length > 1) {
      choosing = s;
      // De tweede tik van een dubbeltik valt anders op een kamer.
      restUntil = performance.now() + 400;
    }
    else if (homes.length === 1) adopt(s, homes[0]);
  }

  function adopt(s: SpeciesDef, area: AreaId) {
    if (!resting() && buyAnimal(s.id, area).ok) {
      rest();
      choosing = null;
      sfx.fanfare();
      newcomer = game.animals[game.animals.length - 1];
      newName = newcomer.name;
    }
  }

  function getDecor(d: DecorDef) {
    if (!resting() && buyDecor(d.id).ok) {
      rest();
      sfx.coin();
      say(`${d.name} gekocht! Zet het neer met Inrichten.`, { kind: 'decor', item: d.id });
    }
  }

  function getArea(id: AreaId) {
    if (!resting() && buyArea(id).ok) {
      rest();
      sfx.fanfare();
      say(`${theName(id, true)} is gebouwd!`, { kind: 'area', area: id });
    }
  }
</script>

{#snippet areaCard(a: AreaDef, sub: string)}
  {@const built = game.areas.includes(a.id)}
  {@const short = a.price - game.coins}
  <article class="card wide">
    <div class="art scene">
      <AreaScene area={a.id} mini preserve="xMidYMid slice" />
    </div>
    <h3>{a.name}</h3>
    <p class="sub">{sub}</p>
    <div class="buy">
      {#if built}
        <span class="done"><UiIcon name="check" size={22} /> Gebouwd</span>
      {:else}
        <span class="price"><Coin size={28} />{a.price}</span>
        {#if short > 0}
          <button class="ui-btn" disabled>Nog {short}</button>
        {:else}
          <button class="ui-btn sage" onclick={() => getArea(a.id)}>Bouwen</button>
        {/if}
      {/if}
    </div>
  </article>
{/snippet}

<div class="shop">
  <header>
    <button class="ui-btn icon" onclick={onback} aria-label="terug"><UiIcon name="back" /></button>
    <h1>Winkel</h1>
    <nav>
      {#each tabs as t (t.id)}
        <button class="tab" class:active={tab === t.id} onclick={() => pick(t.id)}>{t.label}</button>
      {/each}
    </nav>
    <Coins value={game.coins} />
  </header>

  <main bind:this={main}>
    <div class="grid">
      {#if tab === 'dieren'}
        {#each SPECIES.filter((x) => !x.exclusive).sort((a, b) => a.price - b.price) as s (s.id)}
          {@const st = animalStatus(s)}
          {@const short = s.price - game.coins}
          <article class="card">
            <div class="art animal-bg">
              <AnimalSprite species={s.id} width={128} />
            </div>
            <h3>{s.label}</h3>
            <p class="sub" class:warn={!st.ok}>{#if !st.ok}<UiIcon name="lock" size={18} />{/if}{st.text}</p>
            <div class="buy">
              <span class="price"><Coin size={28} />{s.price}</span>
              {#if !st.ok}
                <button class="ui-btn" disabled>Kopen</button>
              {:else if short > 0}
                <button class="ui-btn" disabled>Nog {short}</button>
              {:else}
                <button class="ui-btn coral" onclick={() => getAnimal(s)}>Kopen</button>
              {/if}
            </div>
          </article>
        {/each}
      {:else if place}
        {#if tab === 'binnen'}
          <div class="sub-nav">
            <button class="sub-tab" class:active={inside === 'floor'} onclick={() => pick('binnen', 'floor')}>
              Vloer <small>{count('floor')}</small>
            </button>
            <button class="sub-tab" class:active={inside === 'wall'} onclick={() => pick('binnen', 'wall')}>
              Muur <small>{count('wall')}</small>
            </button>
          </div>
        {/if}
        <p class="intro">{TAB_INFO[place]}</p>
        {#each sections(place) as g (g.id)}
          <h2>{g.label}</h2>
          {#each g.items as d (d.id)}
            {@const short = d.price - game.coins}
            {@const owned = game.decor[d.id] ?? 0}
            <article class="card">
              <div class="art" class:outdoor-bg={d.place === 'outdoor'} class:wall-bg={d.place === 'wall'}>
                <svg viewBox="-20 -20 {d.w + 40} {d.h + 40}" width="100%" height="100%" preserveAspectRatio={d.place === 'wall' ? 'xMidYMid meet' : 'xMidYMax meet'}><DecorArt id={d.id} /></svg>
                {#if owned}<span class="owned">{owned}× in bezit</span>{/if}
              </div>
              <h3>{d.name}</h3>
              <p class="sub">{#if owned}{available(game, d.id) ? `${available(game, d.id)} nog in je rugzak` : 'Staat al in een kamer'}{:else}{d.flat ? 'Ligt plat op de grond' : ' '}{/if}</p>
              <div class="buy">
                <span class="price"><Coin size={28} />{d.price}</span>
                {#if short > 0}
                  <button class="ui-btn" disabled>Nog {short}</button>
                {:else}
                  <button class="ui-btn coral" onclick={() => getDecor(d)}>Kopen</button>
                {/if}
              </div>
            </article>
          {/each}
        {/each}
      {:else}
        <h2>Het huis</h2>
        {#each houseToBuild as a (a.id)}
          {@render areaCard(a, a.kind === 'indoor' ? 'Kamer in het huis' : 'Buitenverblijf')}
        {/each}
        <h2>Groter maken</h2>
        <p class="intro">Met een uitbouw passen er {BIG_SPOTS} dieren in plaats van {BASE_SPOTS}.</p>
        {#each upgrades as a (a.id)}
          {@const big = game.upgraded.includes(a.id)}
          {@const price = upgradePrice(a)}
          {@const short = price - game.coins}
          <article class="card wide">
            <div class="art scene">
              <AreaScene area={a.id} placed={game.placed[a.id] ?? []} animals={game.animals.filter((x) => x.area === a.id)} mini preserve="xMidYMid slice" />
              <span class="owned">{big ? BIG_SPOTS : BASE_SPOTS} plekjes</span>
            </div>
            <h3>{a.name} groter</h3>
            <p class="sub">Van {BASE_SPOTS} naar {BIG_SPOTS} plekjes</p>
            <div class="buy">
              {#if big}
                <span class="done"><UiIcon name="check" size={22} /> Al groot</span>
              {:else}
                <span class="price"><Coin size={28} />{price}</span>
                {#if short > 0}
                  <button class="ui-btn" disabled>Nog {short}</button>
                {:else}
                  <button class="ui-btn sage" onclick={() => getUpgrade(a)}>Uitbouwen</button>
                {/if}
              {/if}
            </div>
          </article>
        {/each}
        <h2>Het dorp</h2>
        {#each villageToBuild as a (a.id)}
          {@render areaCard(a, a.activity ? ACTIVITIES[a.activity].about : 'In het dorp')}
        {/each}
      {/if}
    </div>
  </main>

  <button class="ui-btn coral earn" onclick={onplay}>Muntjes verdienen</button>

  {#if choosing}
    {@const s = choosing}
    <Sheet title="Waar gaat je {s.label.toLowerCase()} wonen?" onclose={() => (choosing = null)}>
      <div class="homes">
        {#each freeHomes(game, s.id) as h (h)}
          <button class="home" onclick={() => adopt(s, h)}>
            <div class="home-art"><AreaScene area={h} placed={game.placed[h]} animals={game.animals.filter((a) => a.area === h)} mini preserve="xMidYMid slice" /></div>
            <span>{areaDef(h).name}</span>
          </button>
        {/each}
      </div>
    </Sheet>
  {/if}

  {#if newcomer}
    {@const a = newcomer}
    <Sheet title="Hoera, een {game.animals.length === 1 ? 'dier' : 'nieuw dier'}!" onclose={welcomed}>
      <div class="newcomer">
        <AnimalSprite species={a.species} width={170} happy />
        <label>
          Hoe heet je {SPECIES.find((s) => s.id === a.species)!.label.toLowerCase()}?
          <input bind:value={newName} maxlength="16" autocomplete="off" spellcheck="false" onkeydown={(e) => e.key === 'Enter' && welcomed()} />
        </label>
        <button class="ui-btn coral" onclick={welcomed}>Welkom!</button>
      </div>
    </Sheet>
  {/if}

  <div class="bought-wrap" role="status">
    {#if bought}
      <div class="bought">
        <span>{bought.text}</span>
        {#if bought.purchase}<button class="ui-btn" onclick={undo}>Ongedaan maken</button>{/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .shop {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: var(--ui-sand);
    font-family: var(--font-body);
    color: var(--ui-ink);
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: max(16px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) 14px max(20px, env(safe-area-inset-left));
    background: var(--ui-paper);
    box-shadow: 0 2px 12px rgba(63, 50, 41, 0.1);
    z-index: 1;
  }
  h1 {
    margin: 0;
    font: 700 1.8rem var(--font);
  }
  nav {
    flex: 1;
    display: flex;
    justify-content: center;
    gap: 6px;
    padding: 5px;
    border-radius: 16px;
    background: var(--ui-sand);
    max-width: 520px;
    margin: 0 auto;
  }
  .tab {
    flex: 1;
    padding: 10px 12px;
    border-radius: 12px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
  }
  .tab.active {
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: 0 2px 6px rgba(63, 50, 41, 0.15);
  }
  main {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 22px max(20px, env(safe-area-inset-right)) 110px max(20px, env(safe-area-inset-left));
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 18px;
  }
  .card {
    display: flex;
    flex-direction: column;
    padding: 12px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: 0 4px 14px rgba(63, 50, 41, 0.1);
  }
  .card.wide {
    grid-column: span 2;
  }
  .art {
    position: relative;
    display: grid;
    place-items: end center;
    height: 170px;
    padding: 10px;
    border-radius: 18px;
    background: linear-gradient(#f3e9da, #eadcc6);
    overflow: hidden;
  }
  .animal-bg {
    background: radial-gradient(circle at 50% 70%, #f7efe2, #e9dcc7);
  }
  .outdoor-bg {
    background: linear-gradient(#dfeccf, #c3d9a8);
  }
  .wall-bg {
    place-items: center;
    background: linear-gradient(#e6ddcc, #ddd1bc);
  }
  h2 {
    grid-column: 1 / -1;
    margin: 14px 4px -4px;
    font: 700 1.5rem var(--font);
  }
  .sub-nav {
    grid-column: 1 / -1;
    position: sticky;
    top: -22px;
    z-index: 1;
    display: flex;
    justify-content: center;
    gap: 10px;
    margin: -22px -4px -6px;
    padding: 14px 4px 10px;
    background: var(--ui-sand);
  }
  .sub-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 150px;
    justify-content: center;
    padding: 10px 22px;
    border-radius: 999px;
    background: var(--ui-paper);
    box-shadow: 0 3px 0 #e2d6c3;
    font: 600 1.15rem var(--font);
    color: var(--ui-soft);
  }
  .sub-tab small {
    padding: 1px 8px;
    border-radius: 10px;
    background: var(--ui-sand);
    font: 700 0.85rem var(--font);
  }
  .sub-tab.active {
    background: var(--ui-navy);
    box-shadow: 0 3px 0 #26394f;
    color: #fff;
  }
  .sub-tab.active small {
    background: rgba(255, 255, 255, 0.2);
  }
  .intro {
    grid-column: 1 / -1;
    margin: 0 4px -8px;
    color: var(--ui-soft);
    font-size: 1.05rem;
    font-weight: 600;
  }
  .art.scene {
    padding: 0;
    height: 200px;
  }
  .art.scene :global(svg) {
    width: 100%;
    height: 100%;
  }
  .owned {
    position: absolute;
    top: 10px;
    left: 10px;
    padding: 3px 10px;
    border-radius: 10px;
    background: var(--ui-sage);
    color: #fff;
    font: 700 0.85rem var(--font);
  }
  h3 {
    margin: 12px 4px 0;
    font: 700 1.3rem var(--font);
  }
  .sub {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 2px 4px 10px;
    color: var(--ui-soft);
    font-size: 0.98rem;
    font-weight: 600;
  }
  .sub.warn {
    color: var(--ui-coral-d);
  }
  .buy {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .price {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font: 700 1.35rem var(--font);
  }
  .done {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--ui-sage-d);
    font: 700 1.15rem var(--font);
    min-height: 3.2rem;
  }
  .earn {
    position: absolute;
    right: max(20px, env(safe-area-inset-right));
    bottom: max(20px, env(safe-area-inset-bottom));
    font-size: 1.3rem;
  }
  .newcomer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 14px 26px;
  }
  .newcomer label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font: 700 1.3rem var(--font);
  }
  .newcomer input {
    width: 260px;
    padding: 10px 16px;
    border: 2px solid #e2d4bf;
    border-radius: 16px;
    background: #fff;
    font: 700 1.5rem var(--font);
    color: var(--ui-ink);
    -webkit-user-select: text;
    user-select: text;
  }
  .bought-wrap {
    position: absolute;
    left: max(20px, env(safe-area-inset-left));
    bottom: max(20px, env(safe-area-inset-bottom));
    max-width: calc(100% - 330px);
  }
  .bought {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 16px;
    min-height: 3.6rem;
    padding: 8px 10px 10px 20px;
    border-radius: 20px;
    background: var(--ui-ink);
    color: #fff;
    font: 600 1.15rem var(--font);
    box-shadow: var(--ui-shadow);
  }
  .bought .ui-btn {
    min-height: 2.9rem;
    font-size: 1.05rem;
    box-shadow: none;
  }
  .homes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
  .home {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: 0 4px 0 #e2d6c3;
    font: 700 1.2rem var(--font);
  }
  .home-art {
    border-radius: 14px;
    overflow: hidden;
    aspect-ratio: 1.6;
  }
  .home-art :global(svg) {
    width: 100%;
    height: 100%;
  }
</style>
