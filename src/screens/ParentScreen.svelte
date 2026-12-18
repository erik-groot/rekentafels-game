<script lang="ts">
  // Ouderscherm, achter een "volwassenensom": voortgang, instellingen en back-ups.
  import UiIcon from '../components/icons/UiIcon.svelte';
  import { DIPLOMA_ANIMAL, speciesDef } from '../lib/catalog';
  import { game, PROFILE, restoreSave, SERVER_SYNC, toggleSound, updateSettings } from '../lib/game.svelte';
  import { factKey, LESSON_STEP, MIXES, needScore, SCHOOL_ORDER, STEPS, stepStars, TABLES, tableStars } from '../lib/learn';

  let { onback }: { onback: () => void } = $props();

  // --- poortje ---
  const ga = 12 + Math.floor(Math.random() * 8);
  const gb = 6 + Math.floor(Math.random() * 4);
  let gate = $state('');
  let unlocked = $state(false);
  let gateWrong = $state(false);
  function tryGate() {
    if (Number(gate) === ga * gb) unlocked = true;
    else {
      gateWrong = true;
      gate = '';
    }
  }

  let tab: 'voortgang' | 'instellingen' | 'backup' = $state('voortgang');

  // --- voortgang ---
  const now = Date.now();
  const totalStars = $derived(TABLES.reduce((s, t) => s + tableStars(game, t), 0) + Object.values(game.mixStars).reduce((a, b) => a + b, 0));
  const seen = $derived(Object.keys(game.facts).length);
  const mastered = $derived(Object.values(game.facts).filter((f) => f.box >= 3).length);
  const hardest = $derived(
    Object.entries(game.facts)
      .filter(([, f]) => f.box <= 2)
      .sort((x, y) => needScore(y[1], now) - needScore(x[1], now) || y[1].ms - x[1].ms)
      .slice(0, 8)
      .map(([k, f]) => ({ k, f, a: k.split('x')[0], b: k.split('x')[1] })),
  );
  const cellColor = (a: number, b: number) => {
    const f = game.facts[factKey(a, b)];
    if (!f) return '#ece3d6';
    return ['#e9896f', '#f1ad7c', '#f4d27a', '#b8d79a', '#7fbf8e'][f.box];
  };
  const cellTitle = (a: number, b: number) => {
    const f = game.facts[factKey(a, b)];
    return f ? `${a} × ${b}: bakje ${f.box}, gemiddeld ${(f.ms / 1000).toFixed(1)} s` : `${a} × ${b}: nog niet geoefend`;
  };

  // --- instellingen ---
  const isSchool = $derived(game.settings.order.join() === SCHOOL_ORDER.join());
  let houseName = $state(game.settings.houseName);
  function toggleTable(t: number) {
    const hidden = game.settings.hidden.includes(t) ? game.settings.hidden.filter((x) => x !== t) : [...game.settings.hidden, t];
    if (hidden.length < 10) updateSettings({ hidden });
  }
  function move(t: number, dir: -1 | 1) {
    const order = [...game.settings.order];
    const i = order.indexOf(t);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    updateSettings({ order });
  }

  // --- back-up ---
  let note = $state('');
  let backups: { date: string; size: number }[] | null = $state(null);
  let fileInput: HTMLInputElement | undefined = $state();

  function download() {
    const blob = new Blob([JSON.stringify($state.snapshot(game), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tafelspel-${PROFILE}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note = 'Back-up gedownload.';
  }

  async function upload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!confirm('Deze back-up terugzetten? De huidige voortgang wordt vervangen.')) return;
      note = restoreSave(data) ? 'Back-up teruggezet.' : 'Dit bestand is geen geldige back-up.';
    } catch {
      note = 'Dit bestand is geen geldige back-up.';
    }
    if (fileInput) fileInput.value = '';
  }

  async function loadBackups() {
    try {
      const res = await fetch(`/api/backups/${PROFILE}`, { cache: 'no-store' });
      backups = res.ok ? await res.json() : [];
    } catch {
      backups = [];
      note = 'De server is niet bereikbaar.';
    }
  }

  async function restoreFrom(date: string) {
    if (!confirm(`De back-up van ${date} terugzetten? De huidige voortgang wordt vervangen.`)) return;
    try {
      const res = await fetch(`/api/backups/${PROFILE}/${date}`, { cache: 'no-store' });
      note = res.ok && restoreSave(await res.json()) ? `Back-up van ${date} teruggezet.` : 'Terugzetten is niet gelukt.';
    } catch {
      note = 'De server is niet bereikbaar.';
    }
  }

  $effect(() => {
    if (SERVER_SYNC && unlocked && tab === 'backup' && backups === null) void loadBackups();
  });
</script>

<div class="parent">
  <header>
    <button class="ui-btn icon" onclick={onback} aria-label="terug naar het huis"><UiIcon name="home" /></button>
    <h1>Voor ouders</h1>
    {#if unlocked}
      <nav>
        <button class="tab" class:active={tab === 'voortgang'} onclick={() => (tab = 'voortgang')}>Voortgang</button>
        <button class="tab" class:active={tab === 'instellingen'} onclick={() => (tab = 'instellingen')}>Instellingen</button>
        <button class="tab" class:active={tab === 'backup'} onclick={() => (tab = 'backup')}>Back-up</button>
      </nav>
    {/if}
  </header>

  <main>
    {#if !unlocked}
      <form class="gate" onsubmit={(e) => (e.preventDefault(), tryGate())}>
        <p>Even checken of je een volwassene bent:</p>
        <label>
          <span class="q">{ga} × {gb} =</span>
          <input bind:value={gate} inputmode="numeric" pattern="[0-9]*" autocomplete="off" />
        </label>
        <button class="ui-btn navy" type="submit">Verder</button>
        {#if gateWrong}<p class="err">Dat klopt niet, probeer het nog eens.</p>{/if}
      </form>
    {:else if tab === 'voortgang'}
      <section class="stats">
        <div><strong>{game.rounds}</strong><span>rondes gespeeld</span></div>
        <div><strong>{totalStars}</strong><span>sterren</span></div>
        <div><strong>{game.diplomas.length}/10</strong><span>diploma's</span></div>
        <div><strong>{mastered}/{seen}</strong><span>sommen zitten goed</span></div>
      </section>

      <div class="two">
        <section class="panel">
          <h2>Alle sommen</h2>
          <p class="hint">Rij = aantal groepjes, kolom = de tafel. Kleur = hoe goed de som zit.</p>
          <div class="heat" role="table">
            <span></span>
            {#each TABLES as b (b)}<span class="head">{b}</span>{/each}
            {#each TABLES as a (a)}
              <span class="head">{a}×</span>
              {#each TABLES as b (b)}
                <span class="cell" style="background:{cellColor(a, b)}" title={cellTitle(a, b)}></span>
              {/each}
            {/each}
          </div>
          <div class="legend">
            <span><i style="background:#ece3d6"></i>niet geoefend</span>
            <span><i style="background:#e9896f"></i>lastig</span>
            <span><i style="background:#f4d27a"></i>gaat beter</span>
            <span><i style="background:#7fbf8e"></i>zit goed</span>
          </div>
        </section>

        <section class="panel">
          <h2>Lastigste sommen</h2>
          {#if hardest.length}
            <ol class="hard">
              {#each hardest as h (h.k)}
                <li><strong>{h.a} × {h.b} = {Number(h.a) * Number(h.b)}</strong><span>{h.f.ms ? `${(h.f.ms / 1000).toFixed(1)} s` : 'nog niet goed'}</span></li>
              {/each}
            </ol>
          {:else}
            <p class="hint">Nog niets lastigs gevonden. Goed bezig!</p>
          {/if}
          <h2>Per tafel</h2>
          <table class="steps">
            <thead><tr><th></th>{#each STEPS as s (s.name)}<th>{s.short}</th>{/each}<th>Diploma</th></tr></thead>
            <tbody>
              {#each game.settings.order as t (t)}
                <tr>
                  <th>{t}</th>
                  {#each STEPS as _, i (i)}<td>{i === LESSON_STEP ? (stepStars(game, t, i) ? '✓' : '·') : '★'.repeat(stepStars(game, t, i)) || '·'}</td>{/each}
                  <td>{game.diplomas.includes(t) ? speciesDef(DIPLOMA_ANIMAL[t]).label : '·'}</td>
                </tr>
              {/each}
            </tbody>
          </table>
          <p class="hint">Mixen: {MIXES.map((m) => `${m.name}: ${'★'.repeat(game.mixStars[m.id] ?? 0) || '–'}`).join(' · ')}</p>
        </section>
      </div>
    {:else if tab === 'instellingen'}
      <section class="panel">
        <h2>Volgorde van de tafels</h2>
        <p class="hint">Het spel stelt de tafels in deze volgorde voor. Zet tafels die ze op school nog niet heeft even uit.</p>
        <div class="presets">
          <button class="ui-btn" class:on={isSchool} onclick={() => updateSettings({ order: [...SCHOOL_ORDER] })}>Zoals op school: 1, 2, 10, 5, 3, 4, 6–9</button>
          <button class="ui-btn" class:on={game.settings.order.join() === TABLES.join()} onclick={() => updateSettings({ order: [...TABLES] })}>Gewoon 1 t/m 10</button>
        </div>
        <ol class="order">
          {#each game.settings.order as t, i (t)}
            <li class:off={game.settings.hidden.includes(t)}>
              <strong>Tafel van {t}</strong>
              <span class="arrows">
                <button class="ui-btn icon" disabled={i === 0} onclick={() => move(t, -1)} aria-label="eerder">↑</button>
                <button class="ui-btn icon" disabled={i === 9} onclick={() => move(t, 1)} aria-label="later">↓</button>
                <button class="ui-btn" onclick={() => toggleTable(t)}>{game.settings.hidden.includes(t) ? 'Uit' : 'Aan'}</button>
              </span>
            </li>
          {/each}
        </ol>
      </section>
      <section class="panel">
        <h2>Overig</h2>
        <label class="field">
          <span>Naam van het huis</span>
          <span class="row">
            <input bind:value={houseName} maxlength="24" />
            <button class="ui-btn sage" onclick={() => updateSettings({ houseName: houseName.trim() || 'Het Dierenhuis' })}>Opslaan</button>
          </span>
        </label>
        <div class="toggles">
          <button class="ui-btn" class:on={game.sound} onclick={toggleSound}>Geluidjes {game.sound ? 'aan' : 'uit'}</button>
          <button class="ui-btn" class:on={game.settings.music} onclick={() => updateSettings({ music: !game.settings.music })}>Muziekje {game.settings.music ? 'aan' : 'uit'}</button>
        </div>
      </section>
    {:else}
      <section class="panel">
        {#if SERVER_SYNC}
          <h2>Back-up op deze iPad</h2>
          <p class="hint">De voortgang staat op de iPad én wordt automatisch op de Mac Mini bewaard. Hier kun je ook zelf een bestand bewaren of terugzetten.</p>
        {:else}
          <h2>Back-up op dit apparaat</h2>
          <p class="hint">
            De voortgang staat alleen op dit apparaat, in deze browser. Download af en toe een back-up: raakt het apparaat zoek of
            worden de websitegegevens gewist, dan zet je hem hier weer terug. Open het spel vanaf het beginscherm, dan blijft de
            voortgang ook bewaard als je een tijdje niet speelt.
          </p>
        {/if}
        <div class="toggles">
          <button class="ui-btn navy" onclick={download}><UiIcon name="download" size={22} /> Back-up downloaden</button>
          <button class="ui-btn" onclick={() => fileInput?.click()}><UiIcon name="upload" size={22} /> Bestand terugzetten</button>
          <input bind:this={fileInput} type="file" accept="application/json,.json" hidden onchange={upload} />
        </div>
      </section>
      {#if SERVER_SYNC}
        <section class="panel">
          <h2>Dagkopieën op de server</h2>
          {#if backups === null}
            <p class="hint">Laden…</p>
          {:else if backups.length === 0}
            <p class="hint">Nog geen dagkopieën gevonden.</p>
          {:else}
            <ul class="backups">
              {#each backups as b (b.date)}
                <li><span>{b.date}</span><small>{Math.round(b.size / 1024)} kB</small><button class="ui-btn" onclick={() => restoreFrom(b.date)}>Terugzetten</button></li>
              {/each}
            </ul>
          {/if}
        </section>
      {/if}
      {#if note}<p class="note">{note}</p>{/if}
    {/if}
  </main>
</div>

<style>
  .parent {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: #efe9df;
    font-family: var(--font-body);
    color: var(--ui-ink);
    -webkit-user-select: text;
    user-select: text;
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: max(16px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) 14px max(20px, env(safe-area-inset-left));
    background: var(--ui-paper);
    box-shadow: 0 2px 12px rgba(63, 50, 41, 0.1);
  }
  h1 {
    margin: 0;
    font: 700 1.6rem var(--font);
  }
  nav {
    display: flex;
    gap: 6px;
    padding: 5px;
    margin-left: auto;
    border-radius: 16px;
    background: var(--ui-sand);
  }
  .tab {
    padding: 10px 16px;
    border-radius: 12px;
    font: 600 1.05rem var(--font);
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
    padding: 20px max(20px, env(safe-area-inset-right)) 40px max(20px, env(safe-area-inset-left));
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .gate {
    align-self: center;
    margin-top: 8vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 30px 40px;
    border-radius: 24px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    font-size: 1.15rem;
    font-weight: 600;
  }
  .gate label {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .q {
    font: 700 2rem var(--font);
  }
  input {
    padding: 10px 14px;
    border: 2px solid #e2d4bf;
    border-radius: 14px;
    background: #fff;
    font: 700 1.4rem var(--font);
    color: var(--ui-ink);
    -webkit-user-select: text;
    user-select: text;
  }
  .gate input {
    width: 140px;
  }
  .err {
    margin: 0;
    color: var(--ui-coral-d);
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
  .stats div {
    display: flex;
    flex-direction: column;
    padding: 14px 18px;
    border-radius: 18px;
    background: var(--ui-paper);
  }
  .stats strong {
    font: 700 1.8rem var(--font);
  }
  .stats span {
    color: var(--ui-soft);
    font-weight: 700;
  }
  .two {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 16px;
    align-items: start;
  }
  .panel {
    padding: 16px 20px;
    border-radius: 20px;
    background: var(--ui-paper);
  }
  h2 {
    margin: 0 0 6px;
    font: 700 1.25rem var(--font);
  }
  h2:not(:first-child) {
    margin-top: 16px;
  }
  .hint {
    margin: 0 0 10px;
    color: var(--ui-soft);
    font-weight: 600;
  }
  .heat {
    display: grid;
    grid-template-columns: 34px repeat(10, 30px);
    gap: 3px;
    font: 700 0.85rem var(--font);
  }
  .head {
    display: grid;
    place-items: center;
    color: var(--ui-soft);
  }
  .cell {
    width: 30px;
    height: 30px;
    border-radius: 6px;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    margin-top: 10px;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--ui-soft);
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 14px;
    margin-right: 5px;
    border-radius: 4px;
    vertical-align: -2px;
  }
  .hard {
    margin: 0;
    padding-left: 1.4em;
    columns: 2;
  }
  .hard li {
    margin: 2px 0;
  }
  .hard span {
    margin-left: 8px;
    color: var(--ui-soft);
    font-weight: 600;
  }
  table.steps {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.95rem;
  }
  .steps th,
  .steps td {
    padding: 4px 6px;
    text-align: center;
    border-bottom: 1px solid #eee3d4;
    white-space: nowrap;
  }
  .steps td {
    color: #d99a1e;
  }
  .steps td:last-child {
    color: var(--ui-ink);
    font-weight: 700;
  }
  .presets,
  .toggles {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 12px;
  }
  .order {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  .order li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 8px 6px 14px;
    border-radius: 14px;
    background: var(--ui-sand);
  }
  .order li.off strong {
    color: var(--ui-soft);
    text-decoration: line-through;
  }
  .arrows {
    display: flex;
    gap: 6px;
  }
  .arrows .ui-btn {
    min-height: 2.6rem;
  }
  .arrows .ui-btn.icon {
    width: 2.6rem;
  }
  .field span:first-child {
    display: block;
    margin-bottom: 6px;
    font-weight: 700;
    color: var(--ui-soft);
  }
  .row {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
  .backups {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .backups li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 8px 6px 14px;
    border-radius: 14px;
    background: var(--ui-sand);
  }
  .backups span {
    font-weight: 700;
  }
  .backups small {
    flex: 1;
    color: var(--ui-soft);
  }
  .note {
    font-weight: 700;
    color: var(--ui-sage-d);
  }
  @media (max-width: 1000px) {
    .two {
      grid-template-columns: 1fr;
    }
    .stats {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
