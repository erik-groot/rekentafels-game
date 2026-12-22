<script lang="ts">
  // Plakboek: je eigen dieren (met paspoort) en alle dieren die je kunt verzamelen.
  import AnimalSprite, { type Reaction } from '../art/AnimalSprite.svelte';
  import Coins from '../components/Coins.svelte';
  import PassportDetails from '../components/PassportDetails.svelte';
  import Heart from '../components/icons/Heart.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import Sheet from '../components/Sheet.svelte';
  import { areaDef, DIPLOMA_ANIMAL, homesFor, MIX_ANIMAL, SPECIES, speciesDef, theName, type SpeciesDef } from '../lib/catalog';
  import { game, moveAnimal, renameAnimal } from '../lib/game.svelte';
  import { friendship, nextFriendship } from '../lib/goals';
  import { mixDef } from '../lib/learn';
  import { count } from '../lib/text';
  import { sfx } from '../lib/sound';
  import { royalToday, trickDef, type TrickId } from '../lib/village';
  import { hasRoomFor } from '../lib/world';
  import type { OwnedAnimal } from '../lib/save';

  let { onback }: { onback: () => void } = $props();

  let tab: 'mijn' | 'alle' = $state('mijn');
  let openId: string | null = $state(null);
  let draft = $state('');
  let message = $state('');
  let react: Reaction | null = $state(null);
  const royal = $derived(royalToday(game, new Date()));

  const open = $derived(game.animals.find((a) => a.id === openId) ?? null);
  const ownedCount = (sp: SpeciesDef['id']) => game.animals.filter((a) => a.species === sp).length;
  const collected = $derived(SPECIES.filter((s) => ownedCount(s.id) > 0).length);

  function show(a: OwnedAnimal) {
    sfx.pop();
    openId = a.id;
    react = null;
    draft = a.name;
    message = '';
  }

  function save() {
    if (!open) return;
    const r = renameAnimal(open.id, draft);
    message = r.ok ? 'Opgeslagen!' : r.reason;
    if (r.ok) sfx.coin();
  }

  function move(area: (typeof game.areas)[number]) {
    if (!open) return;
    const r = moveAnimal(open.id, area);
    message = r.ok ? `${open.name} woont nu in ${theName(area)}.` : r.reason;
    if (r.ok) sfx.pop();
  }

  function showTrick(t: TrickId) {
    sfx.pop();
    react = { n: (react?.n ?? 0) + 1, kind: 'trick', trick: t, text: trickDef(t).name + '!' };
  }

  function howToGet(s: SpeciesDef): string {
    if (s.exclusive === 'diploma') {
      const t = Object.entries(DIPLOMA_ANIMAL).find(([, sp]) => sp === s.id)?.[0];
      return `Diploma tafel van ${t}`;
    }
    if (s.exclusive === 'mix') {
      const id = Object.entries(MIX_ANIMAL).find(([, sp]) => sp === s.id)?.[0] ?? '';
      return `Een ster bij ${mixDef(id)?.name ?? 'een mix'}`;
    }
    return `In de winkel · ${s.price} muntjes`;
  }
</script>

<div class="album">
  <header>
    <button class="ui-btn icon" onclick={onback} aria-label="terug naar het huis"><UiIcon name="home" /></button>
    <h1>Plakboek</h1>
    <nav>
      <button class="tab" class:active={tab === 'mijn'} onclick={() => (tab = 'mijn')}>Mijn dieren</button>
      <button class="tab" class:active={tab === 'alle'} onclick={() => (tab = 'alle')}>Verzamelen {collected}/{SPECIES.length}</button>
    </nav>
    <Coins value={game.hearts} icon="heart" />
  </header>

  <main>
    {#if tab === 'mijn'}
      <div class="grid">
        {#each game.animals as a (a.id)}
          {@const lvl = friendship(a.love)}
          <button class="card" onclick={() => show(a)}>
            <span class="art"><AnimalSprite species={a.species} width={120} wear={a.wear} crown={royal === a.id} still /></span>
            <strong>{a.name}</strong>
            <small>{speciesDef(a.species).label} · {areaDef(a.area).name}</small>
            <span class="hearts" aria-label="vriendschap {lvl} van 5">
              {#each [1, 2, 3, 4, 5] as h (h)}<span class:off={lvl < h}><Heart size={20} /></span>{/each}
            </span>
          </button>
        {/each}
      </div>
    {:else}
      <div class="grid">
        {#each SPECIES as s (s.id)}
          {@const n = ownedCount(s.id)}
          <article class="card" class:missing={!n}>
            <span class="art" class:secret={!n}><AnimalSprite species={s.id} width={120} still /></span>
            <strong>{n ? s.label : '???'}</strong>
            <small class:special={!!s.exclusive}>{n ? `${n}× in je huis` : howToGet(s)}</small>
            {#if s.exclusive}<span class="badge">{s.exclusive === 'diploma' ? 'diploma' : 'mix'}</span>{/if}
          </article>
        {/each}
      </div>
    {/if}
  </main>

  {#if open}
    {@const lvl = friendship(open.love)}
    {@const next = nextFriendship(open.love)}
    {@const homes = homesFor(open.species).filter((h) => h !== open.area && game.areas.includes(h))}
    <Sheet title="Paspoort" onclose={() => (openId = null)}>
      <div class="passport">
        <div class="photo"><AnimalSprite species={open.species} width={170} wear={open.wear} crown={royal === open.id} tricks={open.tricks} {react} /></div>
        <div class="info">
          <label>
            <span>Naam</span>
            <span class="row">
              <input bind:value={draft} maxlength="16" autocomplete="off" spellcheck="false" onkeydown={(e) => e.key === 'Enter' && save()} />
              <button class="ui-btn sage" onclick={save}><UiIcon name="check" size={22} /></button>
            </span>
          </label>
          <p class="facts">{speciesDef(open.species).label} · woont in {theName(open.area)}</p>
          <div class="friend">
            <span class="hearts big">
              {#each [1, 2, 3, 4, 5] as h (h)}<span class:off={lvl < h}><Heart size={30} /></span>{/each}
            </span>
            <small>
              {#if next === null}Allerbeste vrienden!
              {:else}Nog {count(next - open.love, 'hartje', 'hartjes')} tot het volgende niveau. Aaien, voeren, verzorgen en spelen geeft hartjes.{/if}
            </small>
          </div>
          {#if homes.length}
            <div class="move">
              <span>Verhuizen naar:</span>
              <div class="chips">
                {#each homes as h (h)}
                  <button class="ui-btn" disabled={!hasRoomFor(game, h)} onclick={() => move(h)}><UiIcon name="move" size={20} /> {areaDef(h).name}</button>
                {/each}
              </div>
            </div>
          {/if}
          {#if message}<p class="msg">{message}</p>{/if}
        </div>
      </div>
      <PassportDetails animal={open} ontrick={showTrick} />
    </Sheet>
  {/if}
</div>

<style>
  .album {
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
    gap: 6px;
    padding: 5px;
    border-radius: 16px;
    background: var(--ui-sand);
    max-width: 460px;
    margin: 0 auto;
  }
  .tab {
    flex: 1;
    padding: 10px 12px;
    border-radius: 12px;
    font: 600 1.1rem var(--font);
    color: var(--ui-soft);
    white-space: nowrap;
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
    padding: 20px max(20px, env(safe-area-inset-right)) 40px max(20px, env(safe-area-inset-left));
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 14px;
  }
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 12px 10px 14px;
    border-radius: 22px;
    background: var(--ui-paper);
    box-shadow: 0 4px 14px rgba(63, 50, 41, 0.1);
    text-align: center;
  }
  .card.missing {
    background: #f8f1e6;
  }
  .art {
    display: grid;
    place-items: end center;
    width: 100%;
    height: 150px;
    border-radius: 16px;
    background: radial-gradient(circle at 50% 70%, #f7efe2, #e9dcc7);
  }
  .art.secret :global(svg) {
    filter: brightness(0);
    opacity: 0.2;
  }
  .card strong {
    margin-top: 8px;
    font: 700 1.2rem var(--font);
  }
  .card small {
    color: var(--ui-soft);
    font-weight: 700;
    font-size: 0.92rem;
  }
  small.special {
    color: var(--ui-coral-d);
  }
  .badge {
    position: absolute;
    top: 18px;
    right: 18px;
    padding: 2px 8px;
    border-radius: 8px;
    background: var(--ui-gold);
    color: #5e420c;
    font: 700 0.8rem var(--font);
  }
  .hearts {
    display: flex;
    gap: 2px;
    margin-top: 6px;
  }
  .hearts .off {
    filter: grayscale(1);
    opacity: 0.3;
  }
  .passport {
    display: flex;
    gap: 22px;
    align-items: flex-start;
  }
  .photo {
    flex-shrink: 0;
    display: grid;
    place-items: end center;
    width: 210px;
    height: 230px;
    border-radius: 22px;
    background: radial-gradient(circle at 50% 70%, #fff7ea, #ead9bf);
  }
  .info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  label > span:first-child {
    display: block;
    font: 700 0.95rem var(--font);
    color: var(--ui-soft);
    margin-bottom: 4px;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  input {
    flex: 1;
    min-width: 0;
    padding: 10px 14px;
    border: 2px solid #e2d4bf;
    border-radius: 14px;
    background: var(--ui-paper);
    font: 700 1.4rem var(--font);
    color: var(--ui-ink);
    -webkit-user-select: text;
    user-select: text;
  }
  .facts {
    margin: 0;
    color: var(--ui-soft);
    font-weight: 700;
  }
  .friend {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .friend small {
    color: var(--ui-soft);
    font-weight: 600;
    font-size: 0.98rem;
  }
  .move span {
    font: 700 0.95rem var(--font);
    color: var(--ui-soft);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 6px;
  }
  .chips .ui-btn {
    min-height: 2.6rem;
    font-size: 1rem;
  }
  .msg {
    margin: 0;
    font-weight: 700;
    color: var(--ui-sage-d);
  }
  @media (max-width: 760px) {
    .passport {
      flex-direction: column;
      align-items: center;
    }
    h1 {
      display: none;
    }
  }
</style>
