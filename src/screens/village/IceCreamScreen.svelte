<script lang="ts">
  // IJssalon: kies een hoorntje of bakje, tik tot 3 bolletjes en een topping,
  // reken af (licht rekenen: groepjes muntjes) en geef het ijsje weg of bewaar het.
  import { onDestroy, untrack } from 'svelte';
  import type { Reaction } from '../../art/AnimalSprite.svelte';
  import IceCream from '../../art/treats/IceCream.svelte';
  import Coin from '../../components/icons/Coin.svelte';
  import MatesRow from '../../components/MatesRow.svelte';
  import type { AreaId } from '../../lib/catalog';
  import { buyIceCream, feed, game } from '../../lib/game.svelte';
  import { countAlong } from '../../lib/countAlong';
  import type { OwnedAnimal } from '../../lib/save';
  import { sfx } from '../../lib/sound';
  import { basketRoom, choices, companionsOf, FLAVORS, MAX_SCOOPS, SCOOP_PRICE, TOPPINGS, type Cone, type Flavor, type Topping } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  type Step = 'cone' | 'scoops' | 'pay' | 'give' | 'done';
  let step: Step = $state('cone');
  let cone: Cone = $state('hoorntje');
  let scoops: Flavor[] = $state([]);
  let topping: Topping = $state('geen');
  let say = $state(untrack(() => (basketRoom(game) < 1 ? 'Je mandje is vol! Geef eerst wat lekkers weg aan je dieren.' : 'Hoorntje of bakje?')));
  let mood = $state(0);
  const mates = $derived(companionsOf(game));

  // afrekenen
  const price = $derived(scoops.length * SCOOP_PRICE);
  let options: number[] = $state([]);
  let wrong: number[] = $state([]);
  /** samen tellen: zoveel groepjes zijn al geteld */
  let counted = $state(0);
  const along = countAlong();
  onDestroy(along.stop);
  let index = -1;
  let eaten = $state(false);
  let reacts: Record<string, Reaction> = $state({});
  let rn = 0;

  function pickCone(c: Cone) {
    if (basketRoom(game) < 1) return sfx.wrong();
    sfx.pop();
    cone = c;
    step = 'scoops';
    say = 'Tik op een smaak. Wel drie bolletjes!';
  }

  function addScoop(f: Flavor) {
    if (scoops.length >= MAX_SCOOPS) {
      sfx.wrong();
      say = 'Meer dan drie past er niet op. Anders valt het om!';
      return;
    }
    sfx.plop();
    scoops = [...scoops, f];
    say = scoops.length === MAX_SCOOPS ? 'Drie bolletjes! Nog een lekker toppinkje erop?' : 'Mmm! Nog eentje?';
  }

  function undo() {
    sfx.key();
    scoops = scoops.slice(0, -1);
    if (!scoops.length) topping = 'geen';
  }

  function ready() {
    if (!scoops.length) return;
    if (game.coins < price) {
      sfx.wrong();
      say = `Dit ijsje kost ${price} muntjes, en je hebt er ${game.coins}. Verdien eerst wat muntjes met rekenen!`;
      return;
    }
    sfx.pop();
    options = choices(price, SCOOP_PRICE);
    wrong = [];
    counted = 0;
    step = 'pay';
    say = scoops.length === 1 ? `Eén bolletje kost ${SCOOP_PRICE} muntjes. Hoeveel muntjes is dat?` : `${scoops.length} bolletjes van ${SCOOP_PRICE} muntjes. Hoeveel muntjes is dat samen?`;
  }

  function pay(n: number) {
    along.stop();
    if (n !== price) {
      sfx.wrong();
      wrong = [...wrong, n];
      say = 'Bijna! Tel maar met me mee.';
      countTogether();
      return;
    }
    const r = buyIceCream(cone, scoops, topping);
    if (!r.ok) {
      sfx.wrong();
      say = r.reason;
      return;
    }
    sfx.coin();
    mood++;
    index = r.index;
    eaten = false;
    step = 'give';
    say = 'Alsjeblieft! Wie krijgt het ijsje?';
  }

  function countTogether() {
    counted = 0;
    along.start(() => {
      counted++;
      sfx.key();
      if (counted < scoops.length) return true;
      say = `${Array.from({ length: scoops.length }, (_, i) => (i + 1) * SCOOP_PRICE).join(', ')}. Probeer het nog eens!`;
      return false;
    }, 650);
  }

  function give(a: OwnedAnimal) {
    const r = feed(a.id, index);
    if (!r.ok) return;
    if (r.full) {
      reacts[a.id] = { kind: 'full', n: ++rn };
      say = `${a.name} zit vol. Bewaar het ijsje maar in je mandje, voor morgen!`;
      return;
    }
    sfx.munch();
    eaten = true;
    reacts[a.id] = { kind: r.favorite ? 'fav' : 'eat', hearts: r.hearts, n: ++rn };
    say = r.discovered ? `Wauw! Dat is het lievelingsijs van ${a.name}!` : r.favorite ? `${a.name} smult ervan: lievelingsijs!` : `${a.name} vindt het heerlijk!`;
    step = 'done';
  }

  function keep() {
    sfx.pop();
    say = 'Het ijsje zit in je mandje. Thuis kun je het geven!';
    step = 'done';
  }

  function again() {
    sfx.pop();
    scoops = [];
    topping = 'geen';
    step = 'cone';
    say = basketRoom(game) < 1 ? 'Je mandje is vol! Geef eerst wat lekkers weg aan je dieren.' : 'Nog een? Hoorntje of bakje?';
  }
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if step === 'cone'}
    <div class="choices">
      {#each ['hoorntje', 'bakje'] as const as c (c)}
        <button class="big-choice" onclick={() => pickCone(c)}>
          <svg viewBox="0 0 120 200" width="110" height="180"><IceCream cone={c} scoops={['aardbei']} /></svg>
          <strong>{c === 'hoorntje' ? 'Hoorntje' : 'Bakje'}</strong>
        </button>
      {/each}
    </div>
  {:else if step === 'scoops'}
    <div class="make">
      <div class="preview">
        <svg viewBox="0 -10 120 210" width="200" height="350"><IceCream {cone} {scoops} {topping} wobble /></svg>
      </div>
      <div class="controls">
        <div class="tubs">
          {#each FLAVORS as f (f.id)}
            <button class="tub" onclick={() => addScoop(f.id)} disabled={scoops.length >= MAX_SCOOPS}>
              <span class="ball" style="background:{f.color}; border-color:{f.dark}"></span>
              {f.name}
            </button>
          {/each}
        </div>
        {#if scoops.length}
          <div class="toppings">
            {#each TOPPINGS as t (t.id)}
              <button class="chip" class:on={topping === t.id} onclick={() => (sfx.key(), (topping = t.id))}>{t.name}</button>
            {/each}
          </div>
        {/if}
        <div class="row">
          <button class="ui-btn" disabled={!scoops.length} onclick={undo}>Haal eraf</button>
          <button class="ui-btn coral" disabled={!scoops.length} onclick={ready}>Klaar!</button>
        </div>
      </div>
    </div>
  {:else if step === 'pay'}
    <div class="counter">
      {#each scoops as f, i (i)}
        <div class="group" class:lit={i < counted}>
          <span class="scoop-dot" style="background:{FLAVORS.find((x) => x.id === f)!.color}"></span>
          <div class="coins">
            {#each Array.from({ length: SCOOP_PRICE }, (_, k) => k) as k (k)}<Coin size={42} />{/each}
          </div>
          {#if i < counted}<b class="sum">{(i + 1) * SCOOP_PRICE}</b>{/if}
        </div>
      {/each}
    </div>
    <div class="answers">
      {#each options as n (n)}
        <button class="answer" disabled={wrong.includes(n)} onclick={() => pay(n)}>{n}</button>
      {/each}
    </div>
  {:else}
    <div class="give">
      {#if !eaten}<svg viewBox="0 -10 120 210" width="120" height="210"><IceCream {cone} {scoops} {topping} /></svg>{/if}
      <MatesRow animals={mates} {reacts} onpick={step === 'give' ? give : undefined} />
    </div>
    <div class="row">
      {#if step === 'give'}
        <button class="ui-btn navy" onclick={keep}>Bewaar in je mandje</button>
      {:else}
        <button class="ui-btn" onclick={onback}>Terug</button>
        <button class="ui-btn coral" onclick={again}>Nog een ijsje</button>
      {/if}
    </div>
  {/if}
</ActivityShell>

<style>
  .choices {
    display: flex;
    gap: 24px;
  }
  .big-choice {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 18px 28px;
    border-radius: 28px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
  }
  .big-choice strong {
    font: 700 1.4rem var(--font);
  }
  .make {
    display: flex;
    align-items: center;
    gap: 24px;
    max-width: 100%;
  }
  .preview {
    flex-shrink: 0;
    padding: 10px 20px;
    border-radius: 30px;
    background: rgba(255, 252, 246, 0.8);
  }
  .controls {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .tubs {
    display: grid;
    grid-template-columns: repeat(3, minmax(100px, 1fr));
    gap: 10px;
  }
  .tub {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 10px 8px;
    border-radius: 20px;
    background: var(--ui-paper);
    box-shadow: 0 3px 0 #e2d6c3;
    font: 700 1.05rem var(--font);
  }
  .tub:disabled {
    opacity: 0.5;
  }
  .ball {
    width: 54px;
    height: 54px;
    border-radius: 50%;
    border: 4px solid;
  }
  .toppings {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    padding: 10px 16px;
    border-radius: 16px;
    background: var(--ui-paper);
    border: 3px solid transparent;
    font: 700 1.05rem var(--font);
  }
  .chip.on {
    border-color: var(--ui-coral);
    background: #fbe3da;
  }
  .row {
    display: flex;
    gap: 12px;
    justify-content: center;
  }
  .counter {
    display: flex;
    gap: 18px;
    padding: 18px 22px;
    border-radius: 28px;
    background: #c79a6b;
    border: 5px solid #8a5a2e;
  }
  .group {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 12px 14px;
    border-radius: 20px;
    background: rgba(255, 252, 246, 0.85);
    transition: transform 0.2s;
  }
  .group.lit {
    transform: translateY(-6px);
    box-shadow: 0 0 0 4px var(--ui-gold);
  }
  .scoop-dot {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 3px solid #5b4636;
  }
  .coins {
    display: flex;
    gap: 2px;
  }
  .sum {
    position: absolute;
    top: -20px;
    right: -10px;
    min-width: 40px;
    padding: 2px 8px;
    border-radius: 14px;
    background: var(--ui-gold);
    font: 700 1.3rem var(--font);
    text-align: center;
  }
  .answers {
    display: flex;
    gap: 16px;
  }
  .answer {
    width: 104px;
    height: 104px;
    border-radius: 26px;
    background: var(--ui-paper);
    box-shadow: 0 5px 0 #e2d6c3;
    font: 700 2.6rem var(--font);
    color: var(--ui-ink);
  }
  .answer:disabled {
    opacity: 0.35;
  }
  .give {
    display: flex;
    align-items: flex-end;
    gap: 20px;
  }
  @media (orientation: portrait) {
    .make {
      flex-direction: column;
      gap: 10px;
    }
    .preview svg {
      width: 140px;
      height: 245px;
    }
    .give {
      flex-direction: column;
      align-items: center;
    }
  }
</style>
