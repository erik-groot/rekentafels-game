<script lang="ts">
  // Bibliotheek: kies een boekje, dan leest Meester Uil het voor. Jouw maatjes spelen erin
  // mee met hun eigen naam. Een uitgelezen boekje krijgt een sterretje op de kaft.
  import { onDestroy } from 'svelte';
  import AreaScene from '../../art/scenes/AreaScene.svelte';
  import Star from '../../components/icons/Star.svelte';
  import { BOOKS, pageText, type Book } from '../../lib/books';
  import type { AreaId } from '../../lib/catalog';
  import type { OwnedAnimal } from '../../lib/save';
  import { game, readBook } from '../../lib/game.svelte';
  import { canSpeak, sfx, speak, stopSpeaking } from '../../lib/sound';
  import { companionsOf } from '../../lib/village';
  import ActivityShell from './ActivityShell.svelte';

  let { area, onback }: { area: AreaId; onback: () => void } = $props();

  const mates = $derived(companionsOf(game));
  const names = $derived(mates.map((a) => a.name));
  let book = $state<Book | null>(null);
  let page = $state(0);
  let mood = $state(0);
  let say = $state('Kies maar een boekje. Ik lees het voor, en jouw dieren spelen erin mee!');
  let finished = $state(false);

  // Een telbladzijde: eerst de vraag, het antwoord na een tik.
  let answered = $state(false);
  const now = $derived(book?.pages[page]);
  const text = $derived(now ? pageText(now.text, names) + (answered && now.answer ? ` ${now.answer}` : '') : '');
  const cast = $derived<OwnedAnimal[]>(
    now?.show
      ? Array.from({ length: now.show.n }, (_, i) => ({ id: `boek${i}`, species: now.show!.species, name: '', area: now.scene, love: 0, lovedDay: '', lovedToday: 0 }))
      : mates,
  );

  function open(b: Book) {
    sfx.pop();
    book = b;
    page = 0;
    answered = false;
    finished = false;
    say = `${b.title}. Tik op de pijl om verder te lezen.`;
    read();
  }

  function read() {
    if (canSpeak && book) speak(text);
  }

  function turn(d: number) {
    if (!book) return;
    if (d > 0 && now?.answer && !answered) return showAnswer();
    const next = page + d;
    if (next < 0) return;
    sfx.key();
    if (next >= book.pages.length) {
      done();
      return;
    }
    page = next;
    answered = false;
    read();
  }

  function showAnswer() {
    sfx.pop();
    answered = true;
    if (canSpeak) speak(now!.answer!);
  }

  function done() {
    const fresh = !game.books.includes(book!.id);
    readBook(book!.id, BOOKS.length);
    sfx.fanfare();
    mood++;
    finished = true;
    const left = BOOKS.length - game.books.length;
    say = fresh
      ? left
        ? `Uit! Er komt een sterretje op de kaft. Nog ${left} ${left === 1 ? 'boekje' : 'boekjes'} te lezen.`
        : 'Uit! Nu heb je alle boekjes gelezen. Wat een boekenwurm!'
      : 'Uit! Dat was een mooi verhaal. Nog eentje?';
  }

  function shelf() {
    stopSpeaking();
    book = null;
    say = 'Welk boekje lezen we nu?';
  }
  onDestroy(stopSpeaking);
</script>

<ActivityShell {area} {say} {onback} hostMood={mood}>
  {#if !book}
    <div class="shelf">
      {#each BOOKS as b (b.id)}
        <button class="cover" style="--c:{b.color}" onclick={() => open(b)}>
          <span class="title">{b.title}</span>
          {#if game.books.includes(b.id)}<span class="read"><Star size={34} /></span>{/if}
        </button>
      {/each}
    </div>
  {:else}
    <div class="book" style="--c:{book.color}">
      <div class="pic">
        <AreaScene area={book.pages[page].scene} placed={game.placed[book.pages[page].scene] ?? []} animals={cast} range={[260, 1340]} preserve="xMidYMax slice" />
      </div>
      <div class="words">
        {#if finished}
          <p class="end">Einde</p>
        {:else}
          <p>{text}</p>
        {/if}
        <div class="nav">
          <button class="ui-btn icon" onclick={() => turn(-1)} disabled={page === 0 || finished} aria-label="vorige bladzijde">‹</button>
          <span class="num">{page + 1} / {book.pages.length}</span>
          {#if canSpeak && !finished}<button class="ui-btn" onclick={read}>Nog eens</button>{/if}
          {#if now?.answer && !answered}
            <button class="ui-btn coral" onclick={showAnswer}>Weet je het? Kijk maar!</button>
          {:else if finished}
            <button class="ui-btn coral" onclick={shelf}>Ander boekje</button>
          {:else}
            <button class="ui-btn coral icon" onclick={() => turn(1)} aria-label="volgende bladzijde">›</button>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</ActivityShell>

<style>
  .shelf {
    display: grid;
    grid-template-columns: repeat(3, 170px);
    gap: 20px;
  }
  .cover {
    position: relative;
    height: 210px;
    padding: 18px 14px;
    border-radius: 8px 20px 20px 8px;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.18) 0 14px, transparent 14px),
      var(--c);
    border: 4px solid #5b4636;
    box-shadow:
      6px 6px 0 #e2d6c3,
      var(--ui-shadow);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover:active {
    transform: translateY(3px);
  }
  .title {
    padding: 10px 8px;
    border-radius: 12px;
    background: rgba(255, 252, 246, 0.92);
    font: 700 1.1rem var(--font);
    color: var(--ui-ink);
    line-height: 1.15;
  }
  .read {
    position: absolute;
    top: -14px;
    right: -14px;
  }
  .book {
    width: min(100%, 860px);
    display: flex;
    flex-direction: column;
    border-radius: 26px;
    overflow: hidden;
    background: var(--ui-paper);
    border: 5px solid var(--c);
    box-shadow: var(--ui-shadow);
  }
  .pic {
    aspect-ratio: 1000 / 470;
    max-height: 44vh;
    pointer-events: none;
  }
  .pic :global(svg) {
    width: 100%;
    height: 100%;
  }
  .words {
    padding: 16px 22px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .words p {
    margin: 0;
    font: 600 1.55rem/1.35 var(--font-body);
    min-height: 4.2rem;
  }
  .words .end {
    font: 700 2rem var(--font);
    text-align: center;
  }
  .nav {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .nav .icon {
    font: 700 2rem var(--font);
    line-height: 1;
  }
  .num {
    margin-right: auto;
    font: 700 1rem var(--font);
    color: var(--ui-soft);
  }
  @media (orientation: portrait) {
    .shelf {
      grid-template-columns: repeat(2, 170px);
    }
  }
</style>
