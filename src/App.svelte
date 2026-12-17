<script lang="ts">
  import { onMount } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import TablePicker from './components/TablePicker.svelte';
  import type { AreaId } from './lib/catalog';
  import { syncFromServer } from './lib/game.svelte';
  import { sfx, unlockAudio } from './lib/sound';
  import HouseScreen from './screens/HouseScreen.svelte';
  import PlayScreen from './screens/PlayScreen.svelte';
  import RoomScreen from './screens/RoomScreen.svelte';
  import ShopScreen from './screens/ShopScreen.svelte';
  import StyleGuide from './screens/StyleGuide.svelte';

  type Screen =
    | { name: 'house' }
    | { name: 'room'; area: AreaId }
    | { name: 'shop'; from: Screen }
    | { name: 'play'; table: number; from: Screen }
    | { name: 'style' };

  const fromHash = (): Screen => (location.hash.includes('stijl') ? { name: 'style' } : { name: 'house' });

  let screen: Screen = $state(fromHash());
  let picking: Screen | null = $state(null);
  let updateReady = $state(false);
  let applyUpdate: (() => void) | undefined;

  onMount(() => {
    void syncFromServer();
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      const update = registerSW({ onNeedRefresh: () => (updateReady = true) });
      applyUpdate = () => void update(true);
    }
    const onHash = () => (screen = fromHash());
    window.addEventListener('hashchange', onHash);
    const noGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', noGesture);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('gesturestart', noGesture);
    };
  });

  const house = () => (screen = { name: 'house' });
  const shop = () => (screen = { name: 'shop', from: screen.name === 'shop' ? screen.from : screen });
  const play = () => {
    sfx.pop();
    picking = screen;
  };
  const back = (to: Screen) => (screen = to.name === 'play' || to.name === 'shop' ? { name: 'house' } : to);

  function pick(table: number) {
    sfx.pop();
    const from = picking ?? { name: 'house' };
    picking = null;
    screen = { name: 'play', table, from };
  }
</script>

<svelte:window onpointerdown={unlockAudio} />

{#if screen.name === 'house'}
  <HouseScreen onopen={(area) => (screen = { name: 'room', area })} onshop={shop} onplay={play} {updateReady} onupdate={() => applyUpdate?.()} />
{:else if screen.name === 'room'}
  {#key screen.area}
    <RoomScreen area={screen.area} onback={house} onshop={shop} />
  {/key}
{:else if screen.name === 'shop'}
  {@const from = screen.from}
  <ShopScreen onback={() => back(from)} onplay={play} />
{:else if screen.name === 'play'}
  {@const from = screen.from}
  {#key screen.table}
    <PlayScreen table={screen.table} onhome={() => back(from)} />
  {/key}
{:else}
  <StyleGuide
    onclose={() => {
      history.replaceState(null, '', location.pathname);
      house();
    }}
  />
{/if}

{#if picking}
  <TablePicker onpick={pick} onclose={() => (picking = null)} />
{/if}
