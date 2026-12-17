<script lang="ts">
  let { size = 40, on = true }: { size?: number; on?: boolean } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
  <path
    d="M24 4 L29.6 16 L42.6 17.4 L32.8 26.2 L35.6 39.2 L24 32.6 L12.4 39.2 L15.2 26.2 L5.4 17.4 L18.4 16 Z"
    fill={on ? 'var(--butter-deep)' : '#efe3d3'}
    stroke={on ? 'var(--ink)' : '#d8c6b2'}
    stroke-width="3.5"
    stroke-linejoin="round"
  />
  {#if on}
    <ellipse cx="19" cy="17" rx="3.5" ry="2" fill="#fff" opacity=".7" transform="rotate(-30 19 17)" />
  {/if}
</svg>
