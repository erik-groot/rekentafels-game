<script lang="ts">
  // Paneel dat van onderen omhoog schuift.
  import type { Snippet } from 'svelte';
  import { modal } from '../lib/modal';
  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props();
  // De tweede tik van een dubbeltik op de knop die dit opent, mag het niet meteen weer sluiten.
  const openedAt = performance.now();
</script>

<div class="backdrop" role="presentation" onclick={(e) => e.target === e.currentTarget && performance.now() - openedAt > 400 && onclose()}>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={title} use:modal={onclose}>
    <header>
      <h2>{title}</h2>
      <button class="ui-btn icon" onclick={onclose} aria-label="sluiten">
        <svg viewBox="0 0 48 48" width="22" height="22"><path d="M12 12 L36 36 M36 12 L12 36" stroke="currentColor" stroke-width="6" stroke-linecap="round" /></svg>
      </button>
    </header>
    {@render children()}
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgba(40, 30, 24, 0.35);
    animation: fade 0.2s ease;
  }
  .sheet {
    width: min(100%, 900px);
    max-height: 80vh;
    overflow-y: auto;
    background: var(--ui-sand);
    border-radius: 30px 30px 0 0;
    padding: 22px 26px max(26px, env(safe-area-inset-bottom));
    box-shadow: 0 -10px 30px rgba(40, 30, 24, 0.25);
    font-family: var(--font-body);
    color: var(--ui-ink);
    animation: up 0.28s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  h2 {
    margin: 0;
    font-family: var(--font);
    font-weight: 700;
    font-size: 1.6rem;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes up {
    from {
      transform: translateY(100%);
    }
  }
</style>
