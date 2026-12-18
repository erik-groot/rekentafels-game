<svelte:options namespace="svg" />

<script lang="ts">
  // Een ijsje, 120 × 200: hoorntje of bakje, 1 tot 3 bolletjes, met of zonder topping.
  import { FLAVORS, type Cone, type Flavor, type Topping } from '../../lib/village';

  let { cone = 'hoorntje', scoops = [], topping = 'geen', wobble = false }: { cone?: Cone; scoops?: Flavor[]; topping?: Topping; wobble?: boolean } = $props();

  const flavor = (f: Flavor) => FLAVORS.find((x) => x.id === f)!;
  /** midden van bolletje i (van onder naar boven) */
  const cy = (i: number) => 112 - i * 30;
  const topY = $derived(scoops.length ? cy(scoops.length - 1) - 28 : 118);
  const SPRINKLES = [
    [-16, 6, '#E07A5F', 20],
    [-4, -4, '#7FA6B8', -30],
    [10, 4, '#81B29A', 60],
    [18, -6, '#F2C14E', 10],
    [2, 10, '#B5A0D4', -70],
    [-12, -10, '#F4F1EA', 40],
  ] as const;
</script>

<g class:wobble>
  {#if cone === 'hoorntje'}
    <path d="M30 118 L60 196 L90 118 Z" fill="#E2B57E" stroke="#5B4636" stroke-width="4" stroke-linejoin="round" />
    <path d="M38 134 L82 134 M45 152 L75 152 M52 170 L68 170 M40 122 L67 188 M80 122 L53 188" fill="none" stroke="#A0703A" stroke-width="2.5" />
  {:else}
    <path d="M20 124 L30 180 Q60 192 90 180 L100 124 Z" fill="#FFFCF6" stroke="#5B4636" stroke-width="4" stroke-linejoin="round" />
    <path d="M25 146 Q60 156 95 146" fill="none" stroke="#F4A6B8" stroke-width="7" />
    <path d="M28 164 Q60 174 92 164" fill="none" stroke="#9CC9E6" stroke-width="5" />
  {/if}
  {#each scoops as f, i (i)}
    {@const c = flavor(f)}
    <g class="scoop" style="--i:{i}">
      <circle cx="60" cy={cy(i)} r="30" fill={c.color} stroke="#5B4636" stroke-width="4" />
      <path
        d="M31 {cy(i) + 8} q7 12 14 2 q8 12 15 2 q8 12 15 2 q7 10 14 -4"
        fill={c.color}
        stroke="#5B4636"
        stroke-width="4"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      <path d="M33 {cy(i) + 2} L87 {cy(i) + 2}" stroke={c.color} stroke-width="9" />
      <circle cx="48" cy={cy(i) - 10} r="7" fill="#fff" opacity=".55" />
      <path d="M66 {cy(i) + 12} q8 -2 12 -8" fill="none" stroke={c.dark} stroke-width="3" stroke-linecap="round" opacity=".5" />
    </g>
  {/each}
  <g class="scoop" style="--i:{scoops.length - 1}">
  {#if scoops.length && topping === 'slagroom'}
    <g stroke="#5B4636" stroke-width="3.5" fill="#FFFCF6">
      <ellipse cx="60" cy={topY + 10} rx="26" ry="11" />
      <ellipse cx="60" cy={topY} rx="17" ry="9" />
      <path d="M52 {topY - 6} Q60 {topY - 22} 66 {topY - 6} Z" stroke-linejoin="round" />
    </g>
  {:else if scoops.length && topping === 'kersje'}
    <path d="M60 {topY + 2} q6 -18 18 -22" fill="none" stroke="#4F7A48" stroke-width="4" stroke-linecap="round" />
    <circle cx="60" cy={topY + 8} r="11" fill="#E0475A" stroke="#5B4636" stroke-width="3.5" />
    <circle cx="56" cy={topY + 4} r="3.5" fill="#fff" opacity=".8" />
  {:else if scoops.length && topping === 'spikkels'}
    {#each SPRINKLES as s, i (i)}
      <rect x={60 + s[0]} y={cy(scoops.length - 1) - 14 + s[1]} width="10" height="4" rx="2" fill={s[2]} stroke="#5B4636" stroke-width="1" transform="rotate({s[3]} {65 + s[0]} {cy(scoops.length - 1) - 12 + s[1]})" />
    {/each}
  {/if}
  </g>
</g>

<style>
  .wobble .scoop {
    transform-box: view-box;
    transform-origin: 60px 196px;
    animation: wobble 2.4s ease-in-out infinite;
    animation-delay: calc(var(--i) * -0.25s);
  }
  @keyframes wobble {
    0%,
    100% {
      transform: rotate(-1.2deg);
    }
    50% {
      transform: rotate(1.2deg);
    }
  }
</style>
