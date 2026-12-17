<script lang="ts">
  let { text }: { text: string } = $props();
</script>

{#key text}
  <div class="toast">{text}</div>
{/key}

<style>
  .toast {
    position: fixed;
    left: 50%;
    top: max(90px, calc(env(safe-area-inset-top) + 80px));
    transform: translateX(-50%);
    z-index: 60;
    padding: 14px 26px;
    border-radius: 18px;
    background: var(--ui-ink);
    color: #fff;
    font-family: var(--font);
    font-weight: 600;
    font-size: 1.25rem;
    box-shadow: var(--ui-shadow);
    animation: toast 2.6s ease forwards;
    pointer-events: none;
    white-space: nowrap;
  }
  @keyframes toast {
    0% {
      opacity: 0;
      transform: translate(-50%, -16px);
    }
    10%,
    85% {
      opacity: 1;
      transform: translate(-50%, 0);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -8px);
    }
  }
</style>
