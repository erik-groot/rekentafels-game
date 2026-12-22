<script lang="ts">
  import { onMount } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import { areaDef, type AreaId } from './lib/catalog';
  import { game, startSync, sync } from './lib/game.svelte';
  import PhoneNotice from './components/PhoneNotice.svelte';
  import { levelUnlocked, type Level } from './lib/learn';
  import { isPhone } from './lib/phone';
  import { sfx, startMusic, stopMusic, unlockAudio } from './lib/sound';
  import AlbumScreen from './screens/AlbumScreen.svelte';
  import HouseScreen from './screens/HouseScreen.svelte';
  import LearnScreen from './screens/LearnScreen.svelte';
  import DragScreen from './screens/DragScreen.svelte';
  import LessonScreen from './screens/LessonScreen.svelte';
  import PlayScreen from './screens/PlayScreen.svelte';
  import RoomScreen from './screens/RoomScreen.svelte';
  import ShopScreen from './screens/ShopScreen.svelte';
  import VillageScreen from './screens/VillageScreen.svelte';
  import ActivityScreen from './screens/village/ActivityScreen.svelte';

  type Screen =
    | { name: 'house' }
    | { name: 'village' }
    | { name: 'room'; area: AreaId }
    | { name: 'activity'; area: AreaId }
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
    const stopSync = startSync();
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      const update = registerSW({ onNeedRefresh: () => (updateReady = true) });
      applyUpdate = () => void update(true);
    }
    const onHash = () => (screen = fromHash());
    window.addEventListener('popstate', onBack);
    window.addEventListener('hashchange', onHash);
    const noGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', noGesture);
    return () => {
      stopSync();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onBack);
      document.removeEventListener('gesturestart', noGesture);
    };
  });

  // Op een telefoon eerst zeggen dat het spel beter werkt op een iPad of computer.
  let phoneNotice = $state(isPhone());

  // De terugknop van de browser (of terugvegen) gaat naar het huis in plaats van het spel uit.
  // Buiten het huis staat er daarvoor altijd één extra stap in de geschiedenis.
  $effect(() => {
    if (screen.name !== 'house' && screen.name !== 'style' && !history.state?.inGame) history.pushState({ inGame: true }, '');
  });
  function onBack() {
    if (screen.name === 'house' || screen.name === 'style') return;
    // Midden in een ronde vraagt het sommenscherm eerst of je wilt stoppen.
    if (!window.dispatchEvent(new Event('tafelsterug', { cancelable: true }))) return history.pushState({ inGame: true }, '');
    screen = { name: 'house' };
  }

  // Muziekje: alleen als het aan staat, en pas na de eerste aanraking (iOS).
  let touched = $state(false);
  $effect(() => {
    const on = touched && game.settings.music && game.sound;
    if (on) startMusic();
    else stopMusic();
    // Op de achtergrond: stil.
    const onVis = () => (document.visibilityState === 'hidden' ? stopMusic() : on && startMusic());
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  });

  // Een ander apparaat of tabblad was verder: een kamer of dier op dit scherm kan dan weg zijn.
  let taken = sync.taken;
  $effect(() => {
    if (sync.taken === taken) return;
    taken = sync.taken;
    if (screen.name === 'room' || screen.name === 'activity' || screen.name === 'album') screen = { name: 'house' };
  });

  const house = () => (screen = { name: 'house' });
  const village = () => (screen = { name: 'village' });
  const shop = () => (screen = { name: 'shop', from: screen.name === 'shop' ? screen.from : screen });
  const learn = () => {
    sfx.pop();
    screen = { name: 'learn' };
  };
  const back = (to: Screen) => (screen = to.name === 'shop' ? { name: 'house' } : to);
  // Een level dat nog op slot zit begint nooit, waar het voorstel ook vandaan komt.
  const play = (level: Level) => (screen = levelUnlocked(game, level) ? { name: 'play', level } : { name: 'learn' });
</script>

<svelte:window
  onpointerdown={() => {
    unlockAudio();
    touched = true;
  }}
/>

{#if phoneNotice}
  <PhoneNotice onclose={() => (phoneNotice = false)} />
{:else if screen.name === 'house'}
  <HouseScreen onopen={(area) => (screen = { name: 'room', area })} onshop={shop} onplay={learn} onalbum={() => (screen = { name: 'album' })} onparent={() => (screen = { name: 'parent' })} onvillage={village} {updateReady} onupdate={() => applyUpdate?.()} />
{:else if screen.name === 'room'}
  {#key screen.area}
    {@const area = screen.area}
    <RoomScreen {area} onback={areaDef(area).village ? village : house} onshop={shop} onactivity={() => (screen = { name: 'activity', area })} />
  {/key}
{:else if screen.name === 'activity'}
  {@const area = screen.area}
  <ActivityScreen {area} onback={() => (screen = { name: 'room', area })} />
{:else if screen.name === 'village'}
  <VillageScreen onopen={(area) => (screen = { name: 'room', area })} onhome={house} onshop={shop} onplay={learn} />
{:else if screen.name === 'shop'}
  {@const from = screen.from}
  <ShopScreen onback={() => back(from)} onplay={learn} />
{:else if screen.name === 'parent'}
  {#await import('./screens/ParentScreen.svelte') then m}
    <m.default onback={house} />
  {/await}
{:else if screen.name === 'album'}
  <AlbumScreen onback={house} />
{:else if screen.name === 'learn'}
  <LearnScreen onback={house} onplay={play} />
{:else if screen.name === 'play'}
  {@const level = screen.level}
  {#key JSON.stringify(level)}
    {#if level.type === 'step' && level.step === 0}
      <LessonScreen table={level.table} onhome={house} onnext={play} />
    {:else if level.type === 'practice' && level.mode === 'drag'}
      <DragScreen {level} onhome={house} onnext={play} />
    {:else}
      <PlayScreen {level} onhome={house} onnext={play} />
    {/if}
  {/key}
{:else}
  {#await import('./screens/StyleGuide.svelte') then m}
    <m.default
      onclose={() => {
        history.replaceState(null, '', location.pathname);
        house();
      }}
    />
  {/await}
{/if}
