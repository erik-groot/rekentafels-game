<script lang="ts">
  // De Dorpspas: per buurtje een rij stempels. Een volle rij geeft een cadeau voor je huis.
  import { onMount } from 'svelte';
  import DecorArt from '../art/decor/DecorArt.svelte';
  import { decorDef } from '../lib/catalog';
  import { game, seePassGifts } from '../lib/game.svelte';
  import { sfx } from '../lib/sound';
  import { PASS_ROWS, passGiftsWaiting, stampDef, streetName } from '../lib/village';
  import Sheet from './Sheet.svelte';
  import UiIcon from './icons/UiIcon.svelte';

  let { onclose }: { onclose: () => void } = $props();

  /** cadeaus die je net gekregen hebt: eenmalig met een feestje */
  const fresh = passGiftsWaiting(game);
  onMount(() => {
    if (fresh.length) {
      sfx.fanfare();
      seePassGifts();
    }
  });
  const count = $derived(game.stamps.length);
  const total = PASS_ROWS.reduce((n, r) => n + r.stamps.length, 0);
</script>

<Sheet title="Dorpspas" {onclose}>
  <p class="intro">
    {count} van {total} stempels. Een volle rij geeft een cadeau voor je huis dat je nergens kunt kopen!
  </p>
  {#if fresh.length}
    <div class="fresh">
      <UiIcon name="check" />
      Nieuw cadeau: {fresh.map((g) => decorDef(g).name).join(' en ')}! Het zit in je rugzak bij Inrichten.
    </div>
  {/if}
  {#each PASS_ROWS as row (row.street)}
    {@const done = row.stamps.filter((s) => game.stamps.includes(s)).length}
    {@const got = game.passGifts.includes(row.gift)}
    {@const gift = decorDef(row.gift)}
    <section class="row" class:full={got}>
      <h3>{streetName(row.street)}</h3>
      <div class="stamps">
        {#each row.stamps as id (id)}
          {@const st = stampDef(id)}
          {@const on = game.stamps.includes(id)}
          <div class="stamp" class:on>
            <div class="seal">
              {#if on}
                <svg viewBox="0 0 60 60" width="54" height="54"
                  ><circle cx="30" cy="30" r="25" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="5 4" /><path
                    d="M18 31 L26 39 L43 21"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  /></svg
                >
              {:else}
                <span>?</span>
              {/if}
            </div>
            <strong>{st.label}</strong>
            {#if !on}<small>{st.how}</small>{/if}
          </div>
        {/each}
      </div>
      <div class="gift" class:got>
        <svg viewBox="-10 -10 {gift.w + 20} {gift.h + 20}" width="96" height="74" preserveAspectRatio="xMidYMid meet"><DecorArt id={row.gift} /></svg>
        <strong>{gift.name}</strong>
        <small>{got ? 'Gekregen!' : `Nog ${row.stamps.length - done}`}</small>
      </div>
    </section>
  {/each}
</Sheet>

<style>
  .intro {
    margin: 0 0 12px;
    font-size: 1.1rem;
    font-weight: 600;
  }
  .fresh {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    padding: 12px 16px;
    border-radius: 16px;
    background: var(--ui-sage);
    color: #fff;
    font: 700 1.15rem var(--font);
  }
  .row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 6px 14px;
    margin-bottom: 12px;
    padding: 12px 14px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: 0 3px 10px rgba(63, 50, 41, 0.08);
  }
  .row.full {
    background: #f3f8ef;
  }
  h3 {
    grid-column: 1 / -1;
    margin: 0;
    font: 700 1.25rem var(--font);
  }
  .stamps {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .stamp {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 2px;
  }
  .seal {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    border: 3px dashed #cbbfae;
    color: #cbbfae;
    font: 700 1.6rem var(--font);
  }
  .stamp.on .seal {
    border: none;
    color: var(--ui-coral);
    background: #fbe3da;
    transform: rotate(-8deg);
  }
  .stamp strong {
    font: 700 0.95rem var(--font);
  }
  .stamp small {
    font-size: 0.8rem;
    line-height: 1.2;
    color: var(--ui-soft);
  }
  .gift {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 120px;
    padding: 6px 8px;
    border-radius: 16px;
    border: 3px dashed #d9cdb9;
    text-align: center;
  }
  .gift:not(.got) svg {
    filter: grayscale(1) opacity(0.5);
  }
  .gift.got {
    border: 3px solid var(--ui-gold);
    background: #fff7de;
  }
  .gift strong {
    font: 700 0.95rem var(--font);
  }
  .gift small {
    font-weight: 700;
    color: var(--ui-soft);
  }
</style>
