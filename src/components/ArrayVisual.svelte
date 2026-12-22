<script lang="ts">
  // Een keersom als rechthoek: a rijen van b stippen. De rijen kunnen in stukken staan
  // ("5 rijen en nog 1 rij"), met een lijn ertussen, zodat je ziet hoe je hem uitrekent.
  // Met onsplit kies je zelf waar de lijn komt: tik tussen twee rijen.
  let {
    a,
    b,
    parts,
    ghost = 0,
    labels = [],
    onsplit,
    chosen,
    small = false,
  }: {
    /** aantal rijen (groepjes) */
    a: number;
    /** stippen per rij (de tafel) */
    b: number;
    /** rijen per stuk, samen a; leeg = één stuk */
    parts?: number[];
    /** zoveel rijen er nog onder, doorgestreept ("eraf"): 9 × 7 is 10 × 7 min 1 rij */
    ghost?: number;
    /** tekst naast elk stuk (en daarna naast de doorgestreepte rijen) */
    labels?: string[];
    /** zelf splitsen: na hoeveel rijen er getikt is */
    onsplit?: (rows: number) => void;
    /** de gekozen lijn bij zelf splitsen */
    chosen?: number;
    small?: boolean;
  } = $props();

  const colors = ['var(--sky)', 'var(--butter)', 'var(--mint)', 'var(--lavender)'];
  const blocks = $derived.by(() => {
    const sizes = onsplit ? (chosen ? [chosen, a - chosen] : [a]) : parts?.length ? parts : [a];
    const out = sizes.filter((n) => n > 0).map((rows, i) => ({ rows, color: colors[i % colors.length], ghost: false, label: labels[i] }));
    if (ghost > 0) out.push({ rows: ghost, color: 'transparent', ghost: true, label: labels[out.length] });
    return out;
  });
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  // Kleinere stippen bij een grote rechthoek, zodat hij op het scherm past.
  const dot = $derived(small || a + ghost > 6 || b > 8 ? 13 : 17);
</script>

<div class="array" class:ones={b === 1} style="--d:{dot}px" aria-label="{a} rijen van {b}">
  {#if onsplit}
    <!-- Zelf splitsen: tussen elke twee rijen een tikbare lijn. -->
    <div class="block pickable">
      {#each range(a) as r (r)}
        {#if r > 0}
          <button
            class="gap"
            class:on={chosen === r}
            aria-label="splits na {r} {r === 1 ? 'rij' : 'rijen'}"
            onpointerdown={(e) => (e.preventDefault(), onsplit(r))}
            onclick={(e) => e.detail === 0 && onsplit(r)}><span></span></button
          >
        {/if}
        <div class="row" style="--c:{chosen && r >= chosen ? colors[1] : colors[0]}">
          {#each range(b) as d (d)}<span class="dot"></span>{/each}
        </div>
      {/each}
    </div>
    {#if chosen}
      <div class="side">
        <span class="label" style="flex:{chosen}">{chosen} × {b} = {chosen * b}</span>
        <span class="label" style="flex:{a - chosen}">{a - chosen} × {b} = {(a - chosen) * b}</span>
      </div>
    {/if}
  {:else}
    <div class="stack">
      {#each blocks as blk, i (i)}
        {#if i > 0}<div class="cut" class:ghost-cut={blk.ghost}></div>{/if}
        <div class="block-row">
          <div class="block" class:ghost={blk.ghost} style="--c:{blk.color}; --i:{i}">
            {#each range(blk.rows) as r (r)}
              <div class="row">
                {#each range(b) as d (d)}<span class="dot"></span>{/each}
              </div>
            {/each}
          </div>
          {#if blk.label}<span class="label" class:ghost-label={blk.ghost}>{blk.label}</span>{/if}
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .array {
    display: flex;
    align-items: stretch;
    justify-content: center;
    gap: 12px;
  }
  .stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .block-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .block {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
    border-radius: 12px;
    background: var(--c);
    border: 3px solid var(--ink);
    animation: pop 0.35s cubic-bezier(0.3, 1.6, 0.5, 1) backwards;
    animation-delay: calc(var(--i, 0) * 180ms);
  }
  .block.ghost {
    position: relative;
    border-style: dashed;
    opacity: 0.55;
  }
  .block.ghost::after {
    content: '';
    position: absolute;
    left: -6px;
    right: -6px;
    top: 50%;
    border-top: 4px solid var(--peach-deep);
    transform: rotate(-4deg);
  }
  .row {
    display: flex;
    gap: 4px;
  }
  /* Groepjes van 1: elk stipje zijn eigen doosje, naast elkaar. */
  .ones .stack .block {
    flex-direction: row;
    padding: 0;
    background: none;
    border: none;
  }
  .ones .stack .row {
    padding: 6px;
    border-radius: 12px;
    background: var(--c);
    border: 3px solid var(--ink);
  }
  .ones .stack .ghost .row {
    border-style: dashed;
  }
  .pickable .row {
    padding: 0 6px;
    border-radius: 8px;
    background: var(--c);
    transition: background 0.2s;
  }
  .pickable {
    padding: 6px 0;
    border-radius: 12px;
    border: 3px solid var(--ink);
    background: var(--paper);
    display: flex;
    flex-direction: column;
  }
  .dot {
    width: var(--d);
    height: var(--d);
    border-radius: 50%;
    background: var(--paper);
    border: 2.5px solid var(--ink);
    flex: none;
  }
  .cut {
    height: 10px;
  }
  .gap {
    all: unset;
    display: grid;
    align-items: center;
    position: relative;
    /* Goed te raken: het tikvlak loopt door tot halverwege de rijen erboven en eronder. */
    height: 36px;
    margin: calc(var(--d) / -2) 0;
    cursor: pointer;
    touch-action: manipulation;
  }
  .gap span {
    display: block;
    margin: 0 2px;
    border-top: 3px dashed #d9c6b4;
    border-radius: 2px;
  }
  .gap:hover span,
  .gap:focus-visible span {
    border-top-color: var(--pink-deep);
  }
  .gap.on span {
    border-top: 5px solid var(--pink-deep);
  }
  .side {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    padding: 6px 0;
  }
  .side .label {
    display: flex;
    align-items: center;
  }
  .label {
    font-size: 1.25rem;
    font-weight: 650;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .ghost-label {
    color: #a8501c;
  }
  @keyframes pop {
    from {
      transform: scale(0.6);
      opacity: 0;
    }
  }
</style>
