<script lang="ts">
  // Tekstwolkje van de winkelier, met een luidsprekertje om het voor te laten lezen.
  import { canSpeak, speak, stopSpeaking } from '../lib/sound';
  import { onDestroy } from 'svelte';
  import Speaker from './icons/Speaker.svelte';

  let { name, text, onclose }: { name: string; text: string; onclose: () => void } = $props();
  onDestroy(stopSpeaking);
</script>

<div class="bubble" role="dialog" aria-label={name}>
  <div class="who">{name}</div>
  <p>{text}</p>
  <div class="row">
    {#if canSpeak}
      <button class="ui-btn icon" onclick={() => speak(text)} aria-label="voorlezen"><Speaker on size={26} /></button>
    {/if}
    <button class="ui-btn sage ok" onclick={onclose}>Oké!</button>
  </div>
</div>

<style>
  .bubble {
    position: absolute;
    top: calc(max(16px, env(safe-area-inset-top)) + 70px);
    left: 50%;
    transform: translateX(-50%);
    width: min(560px, calc(100% - 40px));
    padding: 16px 20px 14px;
    border-radius: 24px;
    background: var(--ui-paper);
    border: 3px solid #5b4636;
    box-shadow: var(--ui-shadow);
    font-family: var(--font-body);
    color: var(--ui-ink);
    animation: pop-in 0.3s cubic-bezier(0.34, 1.4, 0.64, 1);
    z-index: 4;
  }
  .bubble::after {
    content: '';
    position: absolute;
    bottom: -16px;
    left: 62%;
    border: 14px solid transparent;
    border-top-color: #5b4636;
    border-bottom: 0;
  }
  .who {
    font: 700 1.1rem var(--font);
    color: var(--ui-coral-d);
  }
  p {
    margin: 4px 0 10px;
    font-size: 1.2rem;
    font-weight: 600;
    line-height: 1.35;
  }
  .row {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  .ok {
    min-height: 3rem;
  }
  @keyframes pop-in {
    from {
      transform: translateX(-50%) scale(0.85);
      opacity: 0;
    }
  }
</style>
