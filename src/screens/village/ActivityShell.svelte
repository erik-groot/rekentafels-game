<script lang="ts">
  // Opbouw van elke activiteit in het dorp: kop met terug en muntjes, de binnenkant
  // van het gebouw vaag op de achtergrond, en de winkelier rechtsonder met een tekstwolkje.
  import type { Snippet } from 'svelte';
  import { onDestroy } from 'svelte';
  import AnimalSprite from '../../art/AnimalSprite.svelte';
  import AreaScene from '../../art/scenes/AreaScene.svelte';
  import Coins from '../../components/Coins.svelte';
  import Speaker from '../../components/icons/Speaker.svelte';
  import UiIcon from '../../components/icons/UiIcon.svelte';
  import { areaDef, type AreaId } from '../../lib/catalog';
  import { game } from '../../lib/game.svelte';
  import { canSpeak, speak, stopSpeaking } from '../../lib/sound';
  import { ACTIVITIES } from '../../lib/village';

  let {
    area,
    say,
    onback,
    children,
    hostMood = 0,
  }: {
    area: AreaId;
    /** wat de winkelier nu zegt */
    say: string;
    onback: () => void;
    children: Snippet;
    /** verhoog om de winkelier een hupje te laten doen */
    hostMood?: number;
  } = $props();

  const def = $derived(areaDef(area));
  const act = $derived(ACTIVITIES[def.activity!]);
  onDestroy(stopSpeaking);
</script>

<div class="activity">
  <div class="bg">
    <AreaScene {area} placed={game.placed[area] ?? []} mini preserve="xMidYMax slice" />
  </div>

  <header>
    <div class="left">
      <button class="ui-btn icon" onclick={onback} aria-label="terug"><UiIcon name="back" /></button>
      <div class="ui-title">{act.button}</div>
    </div>
    <Coins value={game.coins} />
  </header>

  <main>
    {@render children()}
  </main>

  <aside class="host">
    {#key say}
      <div class="bubble">
        <span class="who">{act.host.name}</span>
        <p>{say}</p>
        {#if canSpeak}
          <button class="speak" onclick={() => speak(say)} aria-label="voorlezen"><Speaker on size={22} /></button>
        {/if}
      </div>
    {/key}
    <svg viewBox="0 0 200 240" class="host-art" overflow="visible">
      <AnimalSprite species={act.host.species} cx={100} feet={232} width={200} wear={act.host.wear} name={act.host.name} flip bounce={hostMood} />
    </svg>
  </aside>
</div>

<style>
  .activity {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: var(--ui-sand);
    font-family: var(--font-body);
    color: var(--ui-ink);
  }
  .bg {
    position: absolute;
    inset: 0;
    opacity: 0.45;
    filter: blur(3px) saturate(0.9);
  }
  .bg :global(svg) {
    width: 100%;
    height: 100%;
  }
  header {
    position: absolute;
    top: max(16px, env(safe-area-inset-top));
    left: max(18px, env(safe-area-inset-left));
    right: max(18px, env(safe-area-inset-right));
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 2;
  }
  .left {
    display: flex;
    gap: 10px;
  }
  main {
    position: absolute;
    top: calc(max(16px, env(safe-area-inset-top)) + 76px);
    left: max(18px, env(safe-area-inset-left));
    right: calc(max(18px, env(safe-area-inset-right)) + min(24vw, 250px));
    bottom: max(18px, env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .host {
    position: absolute;
    right: max(10px, env(safe-area-inset-right));
    bottom: max(10px, env(safe-area-inset-bottom));
    width: min(24vw, 250px);
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    pointer-events: none;
    z-index: 1;
  }
  .host-art {
    width: min(20vw, 200px);
    height: min(24vw, 240px);
    pointer-events: auto;
  }
  .bubble {
    position: relative;
    width: 100%;
    margin-bottom: 8px;
    padding: 12px 14px 12px;
    border-radius: 20px;
    background: var(--ui-paper);
    border: 3px solid #5b4636;
    box-shadow: var(--ui-shadow);
    pointer-events: auto;
    animation: pop-in 0.3s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  .bubble::after {
    content: '';
    position: absolute;
    bottom: -15px;
    right: 34%;
    border: 13px solid transparent;
    border-top-color: #5b4636;
    border-bottom: 0;
  }
  .who {
    font: 700 0.95rem var(--font);
    color: var(--ui-coral-d);
  }
  .bubble p {
    margin: 2px 0 0;
    font-size: 1.1rem;
    font-weight: 600;
    line-height: 1.3;
  }
  .speak {
    position: absolute;
    top: -16px;
    right: -10px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--ui-paper);
    border: 3px solid #5b4636;
    color: var(--ui-ink);
  }
  @keyframes pop-in {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }
  @media (orientation: portrait) {
    main {
      right: max(18px, env(safe-area-inset-right));
      bottom: calc(max(18px, env(safe-area-inset-bottom)) + min(30vw, 250px));
    }
    .host {
      width: min(60vw, 420px);
      flex-direction: row-reverse;
      align-items: flex-end;
      gap: 8px;
    }
    .host-art {
      flex-shrink: 0;
      width: 160px;
      height: 192px;
    }
    .bubble::after {
      bottom: 30px;
      right: auto;
      left: -15px;
      border: 13px solid transparent;
      border-right-color: #5b4636;
      border-left: 0;
    }
  }
</style>
