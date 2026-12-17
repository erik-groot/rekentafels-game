<script lang="ts">
  import { onMount } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import type { AreaId } from './lib/catalog';
  import { syncFromServer } from './lib/game.svelte';
  import type { Level } from './lib/learn';
  import { sfx, unlockAudio } from './lib/sound';
  import AlbumScreen from './screens/AlbumScreen.svelte';
  import HouseScreen from './screens/HouseScreen.svelte';
  import ParentScreen from './screens/ParentScreen.svelte';
  import LearnScreen from './screens/LearnScreen.svelte';
  import PlayScreen from './screens/PlayScreen.svelte';
  import RoomScreen from './screens/RoomScreen.svelte';
  import ShopScreen from './screens/ShopScreen.svelte';
  import StyleGuide from './screens/StyleGuide.svelte';

  type Screen =
    | { name: 'house' }
    | { name: 'room'; area: AreaId }
    | { name: 'shop'; from: Screen }
    | { name: 'learn' }
    | { name: 'album' }
    | { name: 'parent' }
    | { name: 'play'; level: Level }
    | { name: 'style' };

  const fromHash = (): Screen => (location.hash.includes('stijl') ? { name: 'style' } : { name: 'house' });

  let screen: Screen = $state(fromHash());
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
  const learn = () => {
    sfx.pop();
    screen = { name: 'learn' };
  };
  const back = (to: Screen) => (screen = to.name === 'shop' ? { name: 'house' } : to);
  const play = (level: Level) => (screen = { name: 'play', level });
</script>

<svelte:window onpointerdown={unlockAudio} />

{#if screen.name === 'house'}
  <HouseScreen onopen={(area) => (screen = { name: 'room', area })} onshop={shop} onplay={learn} onalbum={() => (screen = { name: 'album' })} onparent={() => (screen = { name: 'parent' })} {updateReady} onupdate={() => applyUpdate?.()} />
{:else if screen.name === 'room'}
  {#key screen.area}
    <RoomScreen area={screen.area} onback={house} onshop={shop} />
  {/key}
{:else if screen.name === 'shop'}
  {@const from = screen.from}
  <ShopScreen onback={() => back(from)} onplay={learn} />
{:else if screen.name === 'parent'}
  <ParentScreen onback={house} />
{:else if screen.name === 'album'}
  <AlbumScreen onback={house} />
{:else if screen.name === 'learn'}
  <LearnScreen onback={house} onplay={play} />
{:else if screen.name === 'play'}
  {#key JSON.stringify(screen.level)}
    <PlayScreen level={screen.level} onhome={house} onnext={play} />
  {/key}
{:else}
  <StyleGuide
    onclose={() => {
      history.replaceState(null, '', location.pathname);
      house();
    }}
  />
{/if}
