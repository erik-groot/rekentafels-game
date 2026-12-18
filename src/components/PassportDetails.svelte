<script lang="ts">
  // Paspoort, het tweede deel: wat een dier lekker vindt, wat het draagt, wat het kan
  // en wat het in het dorp heeft gehaald. Wat nog niet ontdekt is, zegt waar je het vindt.
  import AccessoryIcon from '../art/animals/AccessoryIcon.svelte';
  import Cookie from '../art/treats/Cookie.svelte';
  import IceCream from '../art/treats/IceCream.svelte';
  import { game, wear } from '../lib/game.svelte';
  import type { OwnedAnimal } from '../lib/save';
  import { sfx } from '../lib/sound';
  import { ACCESSORIES, COOKIES, favorites, FLAVORS, SLOT_NAMES, STICKERS, TRICKS, type AccessoryId, type Slot, type TrickId } from '../lib/village';

  let { animal, ontrick }: { animal: OwnedAnimal; ontrick: (t: TrickId) => void } = $props();

  const fav = $derived(favorites(animal.id));
  const knowsIjs = $derived(animal.found?.includes('ijs') ?? false);
  const knowsKoek = $derived(animal.found?.includes('koek') ?? false);
  const owned = $derived(ACCESSORIES.filter((d) => !d.host && game.accessories.includes(d.id)));
  const slots = $derived((['head', 'face', 'neck'] as Slot[]).filter((s) => owned.some((d) => d.slot === s)));
  const tricks = $derived(TRICKS.filter((t) => animal.tricks?.includes(t.id)));
  const stickers = $derived(STICKERS.filter((s) => animal.stickers?.includes(s.id)));
  const medals = $derived(animal.medals ?? { goud: 0, zilver: 0 });

  function toggle(slot: Slot, id: AccessoryId) {
    const on = animal.wear?.[slot] === id;
    if (wear(animal.id, slot, on ? null : id).ok) sfx.pop();
  }
</script>

<div class="details">
  <section>
    <h3>Lekker</h3>
    <div class="favs">
      <div class="fav">
        {#if knowsIjs}
          <svg viewBox="0 0 120 200" class="treat"><IceCream scoops={[fav.ijs]} /></svg>
        {:else}
          <span class="secret">?</span>
        {/if}
        <span>
          <small>Lievelingsijs</small>
          <b>{knowsIjs ? FLAVORS.find((f) => f.id === fav.ijs)?.name : 'Nog geheim'}</b>
        </span>
      </div>
      <div class="fav">
        {#if knowsKoek}
          <svg viewBox="0 0 100 100" class="treat"><Cookie shape={fav.koek} icing="roze" /></svg>
        {:else}
          <span class="secret">?</span>
        {/if}
        <span>
          <small>Lievelingskoekje</small>
          <b>{knowsKoek ? COOKIES.find((c) => c.id === fav.koek)?.name : 'Nog geheim'}</b>
        </span>
      </div>
    </div>
    {#if !knowsIjs || !knowsKoek}<p class="hint">Geef {animal.name} ijsjes en koekjes uit het dorp. Bij het lievelingsding krijgt het sterretjesogen!</p>{/if}
  </section>

  <section>
    <h3>Mooi</h3>
    {#if slots.length}
      {#each slots as slot (slot)}
        <div class="slot">
          <small>{SLOT_NAMES[slot]}</small>
          <div class="wear">
            {#each owned.filter((d) => d.slot === slot) as d (d.id)}
              {@const on = animal.wear?.[slot] === d.id}
              <button class="acc" class:on aria-pressed={on} aria-label={d.name} onclick={() => toggle(slot, d.id)}>
                <AccessoryIcon id={d.id} size={44} />
              </button>
            {/each}
          </div>
        </div>
      {/each}
      <p class="hint">Tik om op te zetten of af te doen.</p>
    {:else}
      <p class="hint">Bij de kapper koop je strikjes, hoedjes en meer. Die kan {animal.name} dan hier op.</p>
    {/if}
  </section>

  <section>
    <h3>Kunstjes</h3>
    {#if tricks.length}
      <div class="chips">
        {#each tricks as t (t.id)}
          <button class="ui-btn" onclick={() => ontrick(t.id)}>{t.name}</button>
        {/each}
      </div>
      <p class="hint">Tik op een kunstje, dan doet {animal.name} het voor.</p>
    {:else}
      <p class="hint">Op school leert {animal.name} kunstjes, zoals zwaaien en een rondje draaien.</p>
    {/if}
  </section>

  <section>
    <h3>Bij de dierenarts</h3>
    {#if animal.weight}
      <p class="measure">Weegt <b>{animal.weight} kilo</b> en is <b>{animal.height} cm</b> lang.</p>
    {/if}
    {#if stickers.length}
      <div class="stickers">
        {#each stickers as st, i (st.id)}
          <span class="sticker" style="--c:{st.color}; --r:{(i % 2 ? 8 : -8) + i}deg">{st.label}</span>
        {/each}
      </div>
    {:else}
      <p class="hint">Bij een check-up krijgt {animal.name} een sticker voor in het paspoort.</p>
    {/if}
  </section>

  <section>
    <h3>Medailles</h3>
    {#if medals.goud || medals.zilver}
      <div class="medals">
        {#if medals.goud}<span class="won"><span class="medal goud"><b>{medals.goud}×</b></span><small>goud</small></span>{/if}
        {#if medals.zilver}<span class="won"><span class="medal zilver"><b>{medals.zilver}×</b></span><small>zilver</small></span>{/if}
      </div>
    {:else}
      <p class="hint">In de gymzaal springt {animal.name} voor een medaille.</p>
    {/if}
  </section>
</div>

<style>
  .details {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 12px;
    margin-top: 18px;
  }
  section {
    padding: 12px 16px 14px;
    border-radius: 18px;
    background: #fbf5ea;
    border: 2px solid #efe3cf;
  }
  h3 {
    margin: 0 0 8px;
    font: 700 1.15rem var(--font);
  }
  small {
    display: block;
    font: 700 0.85rem var(--font);
    color: var(--ui-soft);
  }
  .hint {
    margin: 6px 0 0;
    color: var(--ui-soft);
    font-weight: 600;
    font-size: 0.95rem;
  }
  .favs {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .fav {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .fav b {
    font: 700 1.1rem var(--font);
  }
  .treat,
  .secret {
    width: 50px;
    height: 60px;
    flex-shrink: 0;
  }
  .secret {
    display: grid;
    place-items: center;
    border-radius: 14px;
    background: #ece1cf;
    font: 700 1.6rem var(--font);
    color: #b3a38c;
  }
  .slot + .slot {
    margin-top: 6px;
  }
  .wear {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }
  .acc {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: var(--ui-paper);
    border: 3px solid transparent;
    box-shadow: 0 2px 6px rgba(63, 50, 41, 0.12);
  }
  .acc.on {
    border-color: var(--ui-sage);
    background: #eef6f0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chips .ui-btn {
    min-height: 2.6rem;
    font-size: 1rem;
  }
  .measure {
    margin: 0 0 8px;
    font-size: 1.05rem;
  }
  .stickers {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 0;
  }
  .sticker {
    display: grid;
    place-items: center;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: var(--c);
    border: 3px dashed #fffcf6;
    outline: 2px solid var(--c);
    transform: rotate(var(--r));
    font: 700 0.85rem var(--font);
    color: #fff;
    text-align: center;
    text-shadow: 0 1px 0 rgba(0, 0, 0, 0.25);
    line-height: 1.1;
    padding: 4px;
  }
  .medals {
    display: flex;
    gap: 12px;
  }
  .won {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .medal {
    display: grid;
    place-items: center;
    width: 70px;
    height: 70px;
    border-radius: 50%;
    border: 4px solid #5b4636;
    box-shadow: inset 0 0 0 6px rgba(255, 255, 255, 0.35);
  }
  .medal.goud {
    background: #f2c14e;
  }
  .medal.zilver {
    background: #c9d3da;
  }
  .medal b {
    font: 700 1.2rem var(--font);
  }
</style>
