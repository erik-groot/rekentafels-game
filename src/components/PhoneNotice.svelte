<script lang="ts">
  // Op een telefoon: het spel past daar niet goed op. Verder spelen mag wel.
  import AnimalSprite from '../art/AnimalSprite.svelte';
  let { onclose }: { onclose: () => void } = $props();
</script>

<main class="notice">
  <div class="art"><AnimalSprite species="kitten" width={130} happy /></div>
  <h1>Leuk dat je er bent!</h1>
  <p>Dit spel werkt beter op een <strong>iPad</strong> of op een <strong>computer</strong>. Op een telefoon is het scherm te klein: knoppen kunnen buiten beeld vallen.</p>
  <button class="ui-btn coral" onclick={onclose}>Toch verder spelen</button>
</main>

<style>
  .notice {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: safe center;
    gap: 12px;
    padding: max(20px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom))
      max(24px, env(safe-area-inset-left));
    background: var(--ui-sand);
    color: var(--ui-ink);
    font-family: var(--font-body);
    text-align: center;
  }
  h1 {
    margin: 0;
    font: 700 1.8rem var(--font);
  }
  p {
    margin: 0 0 8px;
    max-width: 24em;
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.45;
  }
  .ui-btn {
    flex-shrink: 0;
  }
  @media (max-height: 450px) {
    .art {
      display: none;
    }
  }
</style>
