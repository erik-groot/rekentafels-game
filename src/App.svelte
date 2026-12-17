<script lang="ts">
  import { onMount } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import TablePicker from './components/TablePicker.svelte';
  import { syncFromServer } from './lib/game.svelte';
  import { sfx, unlockAudio } from './lib/sound';
  import PlayScreen from './screens/PlayScreen.svelte';
  import ShelterScreen from './screens/ShelterScreen.svelte';
  import StyleGuide from './screens/StyleGuide.svelte';

  type Screen = { name: 'shelter' } | { name: 'play'; table: number } | { name: 'style' };

  let screen: Screen = $state(location.hash === '#stijl' ? { name: 'style' } : { name: 'shelter' });
  let picking = $state(false);
  let updateReady = $state(false);
  let applyUpdate: (() => void) | undefined;

  onMount(() => {
    void syncFromServer();
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      const update = registerSW({ onNeedRefresh: () => (updateReady = true) });
      applyUpdate = () => void update(true);
    }
    const onHash = () => (screen = location.hash === '#stijl' ? { name: 'style' } : { name: 'shelter' });
    window.addEventListener('hashchange', onHash);
    // iOS: knijp-zoomen uitzetten
    const noGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', noGesture);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('gesturestart', noGesture);
    };
  });

  function pick(table: number) {
    sfx.pop();
    picking = false;
    screen = { name: 'play', table };
  }

  function home() {
    if (location.hash) history.replaceState(null, '', location.pathname);
    screen = { name: 'shelter' };
  }
</script>

<svelte:window onpointerdown={unlockAudio} />

{#if screen.name === 'shelter'}
  <ShelterScreen
    onplay={() => {
      sfx.pop();
      picking = true;
    }}
    {updateReady}
    onupdate={() => applyUpdate?.()}
  />
{:else if screen.name === 'play'}
  {#key screen.table}
    <PlayScreen table={screen.table} onhome={home} />
  {/key}
{:else}
  <StyleGuide onclose={home} />
{/if}

{#if picking}
  <TablePicker onpick={pick} onclose={() => (picking = false)} />
{/if}
