<script lang="ts">
  // Ouderscherm, achter een "volwassenensom": voortgang, instellingen en back-ups.
  import Bolt from '../components/icons/Bolt.svelte';
  import UiIcon from '../components/icons/UiIcon.svelte';
  import { game, PROFILE, restoreSave, SERVER_SYNC, toggleSound, updateSettings } from '../lib/game.svelte';
  import {
    factKey,
    factLevel,
    hasSmartStep,
    LESSON_STEP,
    MIXES,
    SCHOOL_ORDER,
    SMART_STEP,
    STEPS,
    stepPassed,
    stepsFor,
    stepStars,
    TABLES,
    tableStars,
  } from '../lib/learn';
  import { strategyFor } from '../lib/lesson';
  import { hardestPairs, LEVEL_LABEL, recentDays, tableLevels, weekSentence } from '../lib/parent';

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
  // De tafels in de volgorde van de ouder, zonder de tafels die uit staan.
  const visible = $derived(game.settings.order.filter((t) => !game.settings.hidden.includes(t)));
  const overview = $derived(
    visible.map((t) => ({
      t,
      counts: tableLevels(game.facts, t),
      // Slim rekenen: null bij de tafels van 1 en 10 (daar hoort die stap niet bij).
      smart: hasSmartStep(t) ? stepPassed(game, t, SMART_STEP) : null,
      diploma: game.diplomas.includes(t),
      bolt: game.bolts.includes(t),
    })),
  );
  const stepCell = (t: number, i: number) => {
    if (!stepsFor(t).includes(i)) return '—';
    const stars = stepStars(game, t, i);
    if (i === LESSON_STEP) return stars ? '✓' : '·';
    return '★'.repeat(stars) || '·';
  };
  const hardest = $derived(hardestPairs(game.facts, now));
  const TIPS = [
    'Vraag: hoe heb je het uitgerekend? Zeg niet: sneller!',
    'Leg 6 rijen van 7 knopen. Hoeveel, zonder te tellen?',
    'Zoek keersommen om je heen, zoals een eierdoos met 2 rijen van 6.',
    'Een paar minuten samen, één keer per week, hielp in onderzoek al.',
  ];

  // Rondes per dag, de laatste 14 dagen.
  const hasLog = $derived(Object.keys(game.log).length > 0);
  const days = $derived(recentDays(game.log, now));
  const dayScale = $derived(Math.max(3, ...days.map((d) => d.n)));
  const barHeight = (n: number) => (n ? Math.max(6, Math.round((n / dayScale) * 72)) : 3);
  // Alle sommen: groen = uit het hoofd, oranje = rekent het uit, rood = nog niet goed, grijs = geen info.
  const cellLevel = (a: number, b: number) => factLevel(game.facts[factKey(a, b)]);
  /** "bakje 2, gemiddeld 4,2 s, op 2 dagen goed" */
  function factInfo(a: number, b: number): string {
    const f = game.facts[factKey(a, b)];
    if (!f) return 'nog niet geoefend';
    const secs = f.ms ? `, gemiddeld ${(f.ms / 1000).toFixed(1).replace('.', ',')} s` : '';
    const d = f.days ?? 0;
    return `${LEVEL_LABEL[factLevel(f)]}: bakje ${f.box}${secs}, op ${d} ${d === 1 ? 'dag' : 'dagen'} in één keer goed`;
  }
  // De aangetikte som (op de iPad is er geen muis om overheen te gaan).
  let picked: { a: number; b: number } | null = $state(null);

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

      <section class="panel">
        <h2>Per tafel</h2>
        <p class="goal">
          Het doel volgens SLO: aan het eind van groep 4 de tafels van 1 t/m 5 en 10 uit het hoofd, aan het eind van groep 5 alle
          tafels. Methodes als Pluspunt en De wereld in getallen vragen alle tafels al vlot aan het eind van groep 4.
        </p>
        <div class="scroll">
          <table class="overview">
            <thead>
              <tr>
                <th scope="col">Tafel</th>
                <th scope="col"><i class="dot weet"></i>Uit het hoofd</th>
                <th scope="col"><i class="dot rekent"></i>Rekent het uit</th>
                <th scope="col"><i class="dot nog-niet"></i>Nog niet goed</th>
                <th scope="col"><i class="dot nieuw"></i>Nog niet geoefend</th>
                <th scope="col">Slim rekenen</th>
                <th scope="col">Diploma</th>
                <th scope="col">Bliksem&shy;diploma</th>
              </tr>
            </thead>
            <tbody>
              {#each overview as r (r.t)}
                <tr>
                  <th scope="row">{r.t}</th>
                  <td class="num" class:zero={!r.counts.weet}>{r.counts.weet}</td>
                  <td class="num" class:zero={!r.counts.rekent}>{r.counts.rekent}</td>
                  <td class="num" class:zero={!r.counts['nog-niet']}>{r.counts['nog-niet']}</td>
                  <td class="num" class:zero={!r.counts.nieuw}>{r.counts.nieuw}</td>
                  {#if r.smart === null}
                    <td class="no">—</td>
                  {:else}
                    <td class:yes={r.smart} class:no={!r.smart}>{r.smart ? '✓ gehaald' : 'nog niet'}</td>
                  {/if}
                  <td class:yes={r.diploma} class:no={!r.diploma}>{r.diploma ? '✓ gehaald' : 'nog niet'}</td>
                  <td class:yes={r.bolt} class:no={!r.bolt}>
                    {#if r.bolt}<span class="bolt"><Bolt size={18} /> gehaald</span>{:else}nog niet{/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <ul class="levels">
          <li><i class="dot weet"></i><strong>Uit het hoofd:</strong> goed in bakje 3 of hoger, en gemiddeld binnen 4 seconden.</li>
          <li><i class="dot rekent"></i><strong>Rekent het uit:</strong> gaat goed, maar nog niet vlot of nog niet vaak genoeg.</li>
          <li><i class="dot nog-niet"></i><strong>Nog niet goed:</strong> onlangs fout, of pas één keer goed.</li>
        </ul>
        <p class="hint small">Elke som zit in een bakje van 0 tot 4. Goed: een bakje hoger. Fout: terug naar bakje 0.</p>
      </section>

      <section class="panel">
        <h2>Alle sommen</h2>
        <p class="hint">Elke kolom is een tafel. Tik op een som voor meer uitleg.</p>
        <div class="scroll">
          <table class="sums">
            <thead>
              <tr>
                <th scope="col" class="corner">tafel</th>
                {#each TABLES as b (b)}<th scope="col">{b}</th>{/each}
              </tr>
            </thead>
            <tbody>
              {#each TABLES as a (a)}
                <tr>
                  <th scope="row">{a} ×</th>
                  {#each TABLES as b (b)}
                    {@const lv = cellLevel(a, b)}
                    <td>
                      <button
                        class="sum {lv}"
                        class:on={picked?.a === a && picked?.b === b}
                        title="{a} × {b}: {factInfo(a, b)}"
                        aria-label="{a} × {b}: {factInfo(a, b)}"
                        onclick={() => (picked = picked?.a === a && picked?.b === b ? null : { a, b })}>{a} × {b}</button
                      >
                    </td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <div class="legend">
          <span><i class="dot weet"></i>uit het hoofd</span>
          <span><i class="dot rekent"></i>rekent het uit</span>
          <span><i class="dot nog-niet"></i>nog niet goed</span>
          <span><i class="dot nieuw"></i>nog geen info</span>
        </div>
        {#if picked}
          {@const p = picked}
          <div class="picked">
            <strong>{p.a} × {p.b} = {p.a * p.b}</strong>
            <span><i class="dot {cellLevel(p.a, p.b)}"></i>{factInfo(p.a, p.b)}</span>
            <small>Slim uitrekenen: {strategyFor(p.a, p.b).text}</small>
          </div>
        {/if}
      </section>

      <div class="duo">
        <section class="panel">
          <h2>Lastigste sommen</h2>
          {#if hardest.length}
            <p class="hint">Met onder elke som een slimme manier om hem uit te rekenen.</p>
            <ul class="hard">
              {#each hardest as h (h.key)}
                <li>
                  <span class="pair"><strong>{h.label}</strong><em><i class="dot {h.level}"></i>{LEVEL_LABEL[h.level]}</em></span>
                  <small>{h.strategy}</small>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="hint">Nog niets lastigs gevonden. Goed bezig!</p>
          {/if}
        </section>
        <section class="panel">
          <h2>Zo help je thuis</h2>
          <ol class="tips">
            {#each TIPS as tip (tip)}<li>{tip}</li>{/each}
          </ol>
        </section>
      </div>

      <section class="panel">
          <h2>Rondes per dag</h2>
          {#if hasLog}
            <p class="hint">De laatste 14 dagen.</p>
            <div class="days" role="img" aria-label={days.map((d) => d.title).join(', ')}>
              {#each days as d (d.day)}
                <div class="day" class:today={d.today} class:monday={d.monday} title={d.title}>
                  <span class="col">
                    <span class="n">{d.n || ''}</span>
                    <span class="bar" class:empty={!d.n} style="height: {barHeight(d.n)}px"></span>
                  </span>
                  <span class="wd">{d.short}</span>
                  <small>{d.date}</small>
                </div>
              {/each}
            </div>
            <p class="week">{weekSentence(game.log, now)} {weekSentence(game.log, now, 1)}</p>
          {:else if game.rounds}
            <p class="hint">Hier zie je vanaf de volgende ronde per dag hoeveel rondes er gespeeld zijn.</p>
          {:else}
            <p class="hint">Nog geen rondes gespeeld.</p>
          {/if}
      </section>

      <section class="panel">
        <h2>Stappen in het spel</h2>
        <p class="hint">Sterren per stap, hoogstens 3. Een streepje: die stap hoort niet bij deze tafel.</p>
        <div class="scroll">
          <table class="steps">
            <thead>
              <tr><th scope="col">Tafel</th>{#each STEPS as s (s.name)}<th scope="col">{s.name}</th>{/each}</tr>
            </thead>
            <tbody>
              {#each visible as t (t)}
                <tr>
                  <th scope="row">{t}</th>
                  {#each STEPS as _, i (i)}
                    {@const cell = stepCell(t, i)}
                    <td class:muted={cell === '—' || cell === '·'}>{cell}</td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p class="hint">Mixen: {MIXES.map((m) => `${m.name}: ${'★'.repeat(game.mixStars[m.id] ?? 0) || '–'}`).join(' · ')}</p>
      </section>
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
  .duo {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: start;
  }
  .duo > * {
    min-width: 0;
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
  table.sums {
    width: 100%;
    min-width: 600px;
    border-collapse: separate;
    border-spacing: 4px;
    table-layout: fixed;
  }
  .sums th {
    font: 700 1rem var(--font);
    color: var(--ui-soft);
    text-align: center;
    padding: 2px;
  }
  .sums thead th:not(.corner) {
    color: var(--ui-ink, inherit);
  }
  .sums .corner,
  .sums tbody th {
    width: 46px;
    font-size: 0.85rem;
  }
  .sums td {
    padding: 0;
  }
  .sum {
    all: unset;
    box-sizing: border-box;
    display: block;
    width: 100%;
    padding: 8px 2px;
    border-radius: 8px;
    text-align: center;
    font: 700 0.9rem var(--font);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    cursor: pointer;
    color: var(--fg);
    background: var(--bg, var(--lv));
    border: 2px dashed var(--edge, transparent);
    text-shadow: var(--shade, none);
  }
  .sum.on,
  .sum:focus-visible {
    outline: 3px solid var(--ui-ink, #3f3229);
    outline-offset: 2px;
  }
  /* De vier niveaus verschillen niet alleen in kleur, maar ook in licht/donker en patroon,
     zodat je ze ook uit elkaar houdt als rood en groen moeilijk te onderscheiden zijn:
     donkergroen, licht oranje, rood met strepen, en bijna wit met een gestippelde rand. */
  .weet {
    --lv: #11643a;
    --fg: #fff;
    --shade: 0 1px 1px rgba(0, 0, 0, 0.35);
  }
  .rekent {
    --lv: #ffa21f;
    --fg: #3f3229;
  }
  .nog-niet {
    --lv: #e5383b;
    --bg: repeating-linear-gradient(135deg, #e5383b 0 6px, #f47a76 6px 10px);
    --fg: #fff;
    --shade: 0 1px 2px rgba(80, 0, 0, 0.7);
  }
  .nieuw {
    --lv: #f5f2ee;
    --fg: #a89a8a;
    --edge: #bfb2a4;
  }
  .picked {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: 12px;
    padding: 10px 14px;
    border-radius: 14px;
    background: var(--ui-sand);
  }
  .picked strong {
    font: 700 1.15rem var(--font);
  }
  .picked span {
    display: flex;
    align-items: center;
    font-weight: 600;
  }
  .picked small {
    color: var(--ui-soft);
    font-weight: 600;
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
    width: 18px;
    height: 18px;
    margin-right: 5px;
    border-radius: 4px;
    vertical-align: -2px;
  }
  .hint.small {
    margin: 6px 0 0;
    font-size: 0.9rem;
  }
  .scroll + .hint {
    margin: 10px 0 0;
  }
  .goal {
    margin: 4px 0 14px;
    padding: 10px 14px;
    border-radius: 14px;
    background: var(--ui-sand);
    font-weight: 600;
    line-height: 1.4;
  }
  /* brede tabellen: op een smal scherm opzij te schuiven */
  .scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .dot {
    display: inline-block;
    flex-shrink: 0;
    box-sizing: border-box;
    width: 16px;
    height: 16px;
    margin-right: 6px;
    border-radius: 4px;
    vertical-align: -2px;
    background: var(--bg, var(--lv));
    border: 1.5px dashed var(--edge, transparent);
  }
  table.overview,
  table.steps {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.95rem;
  }
  .overview th,
  .overview td,
  .steps th,
  .steps td {
    padding: 6px 8px;
    text-align: center;
    border-bottom: 1px solid #eee3d4;
  }
  .overview thead th,
  .steps thead th {
    vertical-align: bottom;
    font-size: 0.85rem;
    line-height: 1.2;
    color: var(--ui-soft);
    -webkit-hyphens: manual;
    hyphens: manual;
  }
  .overview thead .dot {
    display: block;
    margin: 0 auto 4px;
  }
  .overview tbody th,
  .steps tbody th {
    font: 700 1.05rem var(--font);
  }
  .overview td {
    font-weight: 700;
    white-space: nowrap;
  }
  .overview td.num {
    font: 700 1.1rem var(--font);
  }
  .overview td.zero,
  .overview td.no {
    color: var(--ui-soft);
    font-weight: 600;
  }
  .overview td.zero {
    opacity: 0.6;
  }
  .overview td.yes {
    color: var(--ui-sage-d);
  }
  .bolt {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .levels {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    line-height: 1.35;
  }
  .levels li {
    display: flex;
    align-items: baseline;
    gap: 0 4px;
    flex-wrap: wrap;
  }
  .levels .dot {
    align-self: center;
  }
  .hard {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 8px;
  }
  .hard li {
    padding: 8px 12px;
    border-radius: 14px;
    background: var(--ui-sand);
  }
  .pair {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 10px;
  }
  .pair strong {
    font: 700 1.1rem var(--font);
  }
  .pair em {
    font-style: normal;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ui-soft);
    white-space: nowrap;
  }
  .hard small {
    display: block;
    margin-top: 3px;
    font-size: 0.88rem;
    font-weight: 600;
    line-height: 1.35;
  }
  .tips {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    counter-reset: tip;
  }
  .tips li {
    position: relative;
    padding: 10px 14px 10px 48px;
    border-radius: 14px;
    background: var(--ui-sand);
    font-weight: 600;
    line-height: 1.35;
  }
  .tips li::before {
    counter-increment: tip;
    content: counter(tip);
    position: absolute;
    left: 12px;
    top: 9px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--ui-sage);
    color: #fff;
    font: 700 0.95rem/26px var(--font);
    text-align: center;
  }
  .days {
    display: flex;
    align-items: flex-end;
    gap: 4px;
  }
  .day {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  /* een beetje lucht tussen de weken */
  .day.monday:not(:first-child) {
    margin-left: 10px;
  }
  .col {
    width: 100%;
    height: 96px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
  }
  .n {
    min-height: 1.2em;
    font: 700 0.85rem var(--font);
  }
  .bar {
    width: 100%;
    max-width: 26px;
    border-radius: 6px 6px 2px 2px;
    background: var(--ui-sage);
  }
  .bar.empty {
    border-radius: 2px;
    background: #e2d4bf;
  }
  .wd {
    margin-top: 5px;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ui-soft);
  }
  .day small {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--ui-soft);
  }
  .day.today .wd,
  .day.today small {
    color: var(--ui-ink);
  }
  .week {
    margin: 12px 0 0;
    font-weight: 700;
  }
  .steps td {
    color: #d99a1e;
    white-space: nowrap;
  }
  .steps td.muted {
    color: #c9b8a4;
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
    .duo {
      grid-template-columns: 1fr;
    }
    .stats {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
